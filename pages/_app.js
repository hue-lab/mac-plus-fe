import {useStore, Provider} from "react-redux";
import {wrapper} from "~/store";
import Layout from "~/components/layout";
import "~/public/sass/style.scss";
import {getCategoryTree} from "~/utils/endpoints/categoryTree";
import {getFieldsObject} from "~/utils/endpoints/fields";
import {getMenuByCode} from "~/utils/endpoints/menu";
import NextNProgress from 'nextjs-progressbar';
import React from "react";
import Head from 'next/head'
import {useRouter} from 'next/router';
import ServiceUnavailable from '~/components/features/service-unavailable';
import MarketingScripts from '~/components/common/marketing-scripts';
import {resolveLayoutData} from '~/utils/layout-data-cache';
import {isTemporaryApiError} from '~/utils/endpoints/fetch-json';
import {pageUrl} from '~/utils';

function navigationCategories(categories) {
  return (categories || []).map(({_id, name, handle, icon, order, hot, children}) => ({
    _id, name, handle, icon, order, hot, children: navigationCategories(children),
  }));
}

const App = ({Component, pageProps}) => {
  const store = useStore();
  const layoutFields = pageProps?.layoutFields || {};
  const categoryTree = pageProps?.categoryTree || [];
  const footerNav = pageProps?.footerNav || {children: []};
  const router = useRouter();
  const isErrorPage = pageProps?.serviceUnavailable || ['/404', '/_error'].includes(router.pathname);
  const canonicalUrl = pageUrl(pageProps?.canonicalPath || router.asPath.split(/[?#]/)[0]);

  const jsonLd = [
    {
      "@context": "http://schema.org",
      "@type": "WebSite",
      "url": "https://macplus.by/",
      "potentialAction":
        {
          "@type": "SearchAction",
          "target": "https://macplus.by/shop/?search={search_term_string}",
          "query-input": "required name=search_term_string"
        }
    },
    {
      "@context": "http://schema.org",
      "@type": "Organization",
      "url": "https://macplus.by/",
      "logo": "https://macplus.by/images/home/logo.png",
      "name": "Интернет - магазин техники Apple",
      "email": `${layoutFields?.email}`,
      "address":
        {
          "addressLocality": `${layoutFields?.address}`
        },
      "contactPoint": [{
        "@type": "ContactPoint",
        "telephone": `${layoutFields?.phone}`,
        "contactType": "customer service"
      },
      {
        "@type": "ContactPoint",
        "telephone": `${layoutFields?.phone}`,
        "contactType": "customer service"
      }],
      "sameAs" : [
        `${layoutFields?.instagram}`
      ]
    },
    {
      "@context": "http://schema.org",
      "@type": "Store",
      "name": "Интернет - магазин техники Apple",
      "image": "https://macplus.by/images/home/logo.png",
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": [
            "Понедельник",
            "Вторник",
            "Среда",
            "Четверг",
            "Пятница",
            "Суббота",
          ],
          "opens": "09:00",
          "closes": "20:00"
        }
      ],
      "telephone": `${layoutFields?.phone}`,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Минск",
        "addressCountry": "Беларусь"
      }
    }
  ];

  return (
    <Provider store={store}>
      <MarketingScripts />
      <NextNProgress color="#007945" />
      <Head>
        <meta charSet="UTF-8"/>
        <meta httpEquiv="X-UA-Compatible" content="IE=edge"/>
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no"/>

        <title>{layoutFields["main-seo-title"] || "Mac Plus"}</title>
        <meta
          property="og:title"
          key="og:title"
          content={layoutFields["main-seo-title"] || "Mac Plus"}
        />
        <meta name="keywords" key="keywords" content="React Template"/>
        <meta
          name="description"
          key="description"
          content={
            layoutFields["main-seo-description"] ||
            "Интернет-магазин электроники в Беларуси"
          }
        />
        <meta
          property="og:description"
          key="og:description"
          content={
            layoutFields["main-seo-description"] ||
            "Интернет-магазин электроники в Беларуси"
          }
        />
        <meta name="author" content="Macplus"/>
        {!isErrorPage && <link rel="canonical" href={canonicalUrl} key="canonical"/>}
        {!isErrorPage && <meta property="og:url" content={canonicalUrl} key="og:url"/>}
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}/>
      </Head>
      <Layout
        categoryTree={categoryTree}
        layoutFields={layoutFields}
        footerNav={footerNav}
      >
        {pageProps?.serviceUnavailable ? (
          <ServiceUnavailable retryUrl={pageProps.retryUrl} />
        ) : (
          <Component {...pageProps} />
        )}
      </Layout>
    </Provider>
  )
};

App.getInitialProps = async ({Component, ctx}) => {
  const [
    categoryTreeResult,
    footerNavResult,
    layoutFieldsResult,
  ] = await Promise.allSettled([
    getCategoryTree(),
    getMenuByCode("footer_nav"),
    getFieldsObject(
      "telegram",
      "viber",
      "instagram",
      "whatsapp",
      "phone",
      "email",
      "address",
      "work_time",
      "copyright",
      "legal",
      "nav-sale-title",
      "nav-sale-link",
      "nav-sale-image",
      "main-seo-title",
      "main-seo-description",
      "nav-limit"
    )
  ]);
  const categoryTree = resolveLayoutData(
    'categoryTree',
    categoryTreeResult,
    {children: []},
  );
  const footerNav = resolveLayoutData(
    'footerNav',
    footerNavResult,
    {children: []},
  );
  const layoutFields = resolveLayoutData(
    'layoutFields',
    layoutFieldsResult,
    {},
  );
  let pageProps = {};
  if (Component.getInitialProps) {
    try {
      const pagePropsRes = await Component.getInitialProps(ctx);
      if (pagePropsRes) {
        pageProps = pagePropsRes;
      }
    } catch (error) {
      console.error(`[Page data unavailable: ${ctx.asPath || ctx.pathname}]`, error);
      if (!isTemporaryApiError(error)) {
        throw error;
      }

      if (ctx.res) {
        ctx.res.statusCode = 503;
      }
      pageProps = {
        serviceUnavailable: true,
        retryUrl: ctx.asPath || ctx.pathname || '/',
      };
    }
  }
  return {
    pageProps: Object.assign(pageProps, {
      categoryTree: navigationCategories(categoryTree?.children),
      footerNav,
      layoutFields,
    }),
  };
};

const maintenanceMode = true;

function Maintenance() {
  return (
    <>
      <Head>
        <title>Скоро вернёмся — Mac Plus</title>
      </Head>
      <main>
        <img src="/images/home/logo.png" width="154" height="38" alt="Mac Plus" />
        <h1>Скоро вернёмся</h1>
        <p>Мы обновляем сайт. Приём заказов временно приостановлен.</p>
      </main>
      <style jsx>{`
        main {
          min-height: 100vh;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 32px 20px;
          text-align: center;
          background: radial-gradient(ellipse at top, #e8f7ef, #fff 70%);
          font-family: system-ui, sans-serif;
        }
        h1 {
          margin: 40px 0 16px;
          font-size: clamp(32px, 7vw, 72px);
          letter-spacing: -0.045em;
          line-height: 1.1;
          color: #10291f;
        }
        p {
          max-width: 400px;
          margin: 0;
          font-size: clamp(17px, 3vw, 20px);
          line-height: 1.5;
          color: #485e55;
          text-wrap: balance;
        }
      `}</style>
    </>
  );
}

// Skip storefront data loaders, including checkout, during maintenance.
Maintenance.getInitialProps = async () => ({pageProps: {}});

export default maintenanceMode ? Maintenance : wrapper.withRedux(App);
