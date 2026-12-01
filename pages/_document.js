import {Head, Html, Main, NextScript} from 'next/document';

export default function Document() {
  return (
    <Html lang="ru">
      <Head>
        <link rel="preconnect" href={process.env.API_HOST} crossOrigin="anonymous" />
        <base href="/"></base>
        <link rel="icon" href="/favicon.ico" sizes="any"/>
        <link rel="icon" type="image/png" sizes="32x32" href="/images/icons/favicon-32x32.png"/>
        <link rel="icon" type="image/png" sizes="120x120" href="/images/icons/favicon-120x120.png"/>
        <link rel="icon" type="image/png" sizes="192x192" href="/images/icons/icon-192.png"/>
        <link rel="apple-touch-icon" sizes="180x180" href="/images/icons/apple-touch-icon.png"/>
        <link rel="manifest" href="/site.webmanifest"/>
        {/* Сайт только светлый: без этого браузеры с авто-тёмным режимом
            (Chrome Auto Dark Mode) сами инвертируют страницу */}
        <meta name="color-scheme" content="light"/>
        <meta name="google-site-verification" content="zkGKtNXlNUPH0rhw2sORnyS0J9USz7B6xXI0Gey3NwE"/>
      </Head>

      <body className="loaded">
      <noscript>
        <div><img src="https://mc.yandex.ru/watch/96220740" style={{position: 'absolute', left: '-9999px'}} alt=""/>
        </div>
      </noscript>
      <noscript>
        <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KZX7JHJG" height="0" width="0"
                style={{display: 'none', visibility: 'hidden'}}></iframe>
      </noscript>
      <noscript>
        <img src="https://www.facebook.com/tr?id=1184434382543279&ev=PageView&noscript=1" height="1" width="1"
             style={{display: 'none'}}/>
      </noscript>
      <Main/>
      <NextScript/>
      <script type="module" src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js"></script>
      <script noModule src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.js"></script>
      </body>
    </Html>
  )
}
