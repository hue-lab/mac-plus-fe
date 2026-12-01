import { useEffect } from 'react';

const GTM_ID = 'GTM-KZX7JHJG';
const YM_ID = 96220740;
const META_PIXEL_ID = '1184434382543279';
const CLICKFRAUD_SRC = 'https://stat1.clickfraud.ru/js/container_v5tvjjul.js';
const FALLBACK_DELAY_MS = 3500;
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll'];

let stubsInitialized = false;
let scriptsInjected = false;

function initTrackingStubs() {
  if (stubsInitialized || typeof window === 'undefined') return;
  stubsInitialized = true;

  // Google Tag Manager queue
  window.dataLayer = window.dataLayer || [];

  // Yandex.Metrika queue — init goes first so any early reachGoal/hit calls replay in order
  if (!window.ym) {
    window.ym = function ymStub() {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
  }
  window.ym(YM_ID, 'init', {
    webvisor: true,
    clickmap: true,
    accurateTrackBounce: true,
    trackLinks: true,
  });

  // Meta Pixel queue — init + PageView queued before fbevents.js loads
  if (!window.fbq) {
    const fbqStub = function fbq() {
      if (fbqStub.callMethod) {
        fbqStub.callMethod.apply(fbqStub, arguments);
      } else {
        fbqStub.queue.push(arguments);
      }
    };
    if (!window._fbq) window._fbq = fbqStub;
    fbqStub.push = fbqStub;
    fbqStub.loaded = true;
    fbqStub.version = '2.0';
    fbqStub.queue = [];
    window.fbq = fbqStub;
  }
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');

  // ClickFraud / Matomo queue
  window._mtm = window._mtm || [];
}

function appendExternalScript(src, id) {
  if (typeof document === 'undefined') return;
  if (id && document.getElementById(id)) return;
  for (let i = 0; i < document.scripts.length; i += 1) {
    if (document.scripts[i].src === src) return;
  }
  const script = document.createElement('script');
  if (id) script.id = id;
  script.async = true;
  script.src = src;
  const firstScript = document.getElementsByTagName('script')[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }
}

function injectMarketingScripts() {
  if (scriptsInjected || typeof window === 'undefined') return;
  scriptsInjected = true;

  initTrackingStubs();

  // 1. Google Tag Manager
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  appendExternalScript(
    `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
    'google-tag-manager',
  );

  // 2. Yandex.Metrika
  appendExternalScript('https://mc.yandex.ru/metrika/tag.js', 'yandex-analytics');

  // 3. Meta Pixel
  appendExternalScript('https://connect.facebook.net/en_US/fbevents.js', 'meta-pixel');

  // 4. ClickFraud / Matomo
  window._mtm.push({ 'mtm.startTime': Date.now(), event: 'mtm.Start' });
  appendExternalScript(CLICKFRAUD_SRC, 'clickfraud-analytics');
}

export default function MarketingScripts() {
  useEffect(() => {
    initTrackingStubs();
    if (scriptsInjected) return undefined;

    let fallbackTimer = null;
    let idleHandle = null;

    const cleanup = () => {
      INTERACTION_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, onInteraction);
      });
      window.removeEventListener('load', scheduleFallback);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (idleHandle !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
        idleHandle = null;
      }
    };

    const loadNow = () => {
      cleanup();
      injectMarketingScripts();
    };

    function onInteraction() {
      loadNow();
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        loadNow();
      }
    }

    function scheduleFallback() {
      if (scriptsInjected || fallbackTimer !== null) return;
      fallbackTimer = window.setTimeout(() => {
        if (scriptsInjected) return;
        if (typeof window.requestIdleCallback === 'function') {
          idleHandle = window.requestIdleCallback(loadNow, { timeout: 1000 });
        } else {
          loadNow();
        }
      }, FALLBACK_DELAY_MS);
    }

    INTERACTION_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, onInteraction, { passive: true, once: true });
    });
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (document.readyState === 'complete') {
      scheduleFallback();
    } else {
      window.addEventListener('load', scheduleFallback, { once: true });
    }

    return cleanup;
  }, []);

  return null;
}
