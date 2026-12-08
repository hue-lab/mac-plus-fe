import { fetchJson } from './fetch-json';
import { normalizeFilterPath } from '../catalogue-filters';

const SEO_URLS_TTL_MS = 5 * 60 * 1000;
let seoUrlsCache = null;
let seoUrlsExpires = 0;
let seoUrlsInFlight = null;

export async function getSeoByUrl(url) {
  try {
    return (await fetchJson(process.env.API_HOST + `/seo/item?${new URLSearchParams({url})}`)) || null;
  } catch (e) {
    return null;
  }
}

export async function getSeoUrls() {
  if (seoUrlsCache && Date.now() < seoUrlsExpires) {
    return seoUrlsCache;
  }
  if (!seoUrlsInFlight) {
    seoUrlsInFlight = fetchJson(process.env.API_HOST + '/seo/urls', { retries: 0 })
      .then((urls) => {
        const set = new Set(
          (Array.isArray(urls) ? urls : [])
            .map((url) => normalizeFilterPath(url))
            .filter((url) => url && url !== '/'),
        );
        seoUrlsCache = set;
        seoUrlsExpires = Date.now() + SEO_URLS_TTL_MS;
        return set;
      })
      .catch(() => seoUrlsCache || new Set())
      .finally(() => {
        seoUrlsInFlight = null;
      });
  }
  return seoUrlsInFlight;
}
