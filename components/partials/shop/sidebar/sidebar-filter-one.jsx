import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import ALink from '~/components/features/custom-link';
import Card from '~/components/features/accordion/card';
import CustomPriceInput from '~/components/partials/shop/sidebar/custom-number-input';
import { pagePath } from '~/utils';
import { buildFilterNavigation, toggleFilterOption } from '~/utils/catalogue-filters';

export default function SidebarFilterOne({ type = 'left', isFeatured = false, filters = [], filterObject = {}, basePath = '', allowedSeoUrls = [] }) {
  const router = useRouter();
  const { catalogue, ...query } = router.query;
  const catalogueUrl = Array.isArray(catalogue) ? catalogue.join('/') : catalogue || '';
  const loading = false;
  let timerId;
  const allowedSeoUrlsSet = useMemo(() => new Set(allowedSeoUrls || []), [allowedSeoUrls]);

  useEffect(() => {
    window.addEventListener('resize', hideSidebar);
    return () => {
      window.removeEventListener('resize', hideSidebar);
    };
  }, []);

  const getPathname = () => {
    return (typeof catalogueUrl === 'string' ? router.pathname.replace('[...catalogue]', catalogueUrl) : router.pathname)?.split('/page-is-')[0];
  };

  const resolvedBasePath = basePath || getPathname().split('/filter')[0];

  const getFilterNav = (key, value) => {
    const nextFilters = toggleFilterOption(filterObject, key, value);
    return buildFilterNavigation(resolvedBasePath, nextFilters, query, allowedSeoUrlsSet);
  };

  const pushFilterNav = (nav) => {
    router.push({ pathname: nav.pathname, query: nav.query }, undefined, { scroll: false });
  };

  const filterByPrice = (filterPrice) => {
    const nextQuery = { ...query };
    delete nextQuery.min_price;
    delete nextQuery.max_price;
    if (filterPrice?.min) {
      nextQuery.min_price = filterPrice.min;
    }
    if (filterPrice?.max) {
      nextQuery.max_price = filterPrice.max;
    }
    router.push({ pathname: getPathname(), query: nextQuery }, undefined, { scroll: false });
  };

  const containsAttrInUrl = (attrKey, value) => {
    const currentQueries = query[attrKey] ? String(query[attrKey]).split(',') : [];
    return currentQueries && currentQueries.includes(String(value));
  };

  const getUrlForAttrs = (attrKey, value) => {
    const strVal = String(value);
    let currentQueries = query[attrKey] ? String(query[attrKey]).split(',') : [];
    currentQueries = containsAttrInUrl(attrKey, strVal) ? currentQueries.filter((item) => item !== strVal) : [...currentQueries, strVal];
    return currentQueries.join(',');
  };

  const toggleSidebar = (e) => {
    e.preventDefault();
    document.querySelector('body').classList.remove(`${type === 'left' || type === 'off-canvas' ? 'sidebar-active' : 'right-sidebar-active'}`);

    let stickyWraper = e.currentTarget.closest('.sticky-sidebar-wrapper');

    let mainContent = e.currentTarget.closest('.main-content-wrap');
    if (mainContent && type !== 'off-canvas' && query.grid !== '4cols') mainContent.querySelector('.row.product-wrapper') && mainContent.querySelector('.row.product-wrapper').classList.toggle('cols-md-4');

    if (mainContent && stickyWraper) {
      stickyWraper.classList.toggle('closed');

      if (stickyWraper.classList.contains('closed')) {
        mainContent.classList.add('overflow-hidden');
        clearTimeout(timerId);
      } else {
        timerId = setTimeout(() => {
          mainContent.classList.remove('overflow-hidden');
        }, 500);
      }
    }
  };

  const showSidebar = (e) => {
    e.preventDefault();
    document.querySelector('body').classList.add('sidebar-active');
  };

  const hideSidebar = () => {
    document.querySelector('body').classList.remove(`${type === 'left' || type === 'off-canvas' || type === 'boxed' || type === 'banner' ? 'sidebar-active' : 'right-sidebar-active'}`);
  };

  const renderFilterOption = (filterKey, optionKey, label, className = '') => {
    const nav = getFilterNav(filterKey, optionKey);
    if (nav.shouldRenderLink) {
      return (
        <ALink className={className || undefined} scroll={false} href={{ pathname: nav.pathname, query: nav.query }}>
          {label}
        </ALink>
      );
    }
    return (
      <button
        type="button"
        className={`filter-option-btn${className ? ` ${className}` : ''}`}
        onClick={() => pushFilterNav(nav)}
      >
        {label}
      </button>
    );
  };

  const cleanQuery = {};
  if (query.grid) cleanQuery.grid = query.grid;
  if (query.type) cleanQuery.type = query.type;

  return (
    <>
      <aside className={`col-lg-3 shop-sidebar skeleton-body ${type === 'off-canvas' ? '' : 'sidebar-fixed sticky-sidebar-wrapper'} ${type === 'off-canvas' || type === 'boxed' ? '' : 'sidebar-toggle-remain'} ${type === 'left' || type === 'off-canvas' || type === 'boxed' || type === 'banner' ? 'sidebar' : 'right-sidebar'}`}>
        <div className="sidebar-overlay" onClick={hideSidebar}></div>
        {type === 'boxed' || type === 'banner' ? (
          <a href="#" className="sidebar-toggle" onClick={showSidebar}>
            <svg width={24} height={24} xmlns="http://www.w3.org/2000/svg" className="ionicon" viewBox="0 0 512 512">
              <path d="M35.4 87.12l168.65 196.44A16.07 16.07 0 01208 294v119.32a7.93 7.93 0 005.39 7.59l80.15 26.67A7.94 7.94 0 00304 440V294a16.07 16.07 0 014-10.44L476.6 87.12A14 14 0 00466 64H46.05A14 14 0 0035.4 87.12z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="32" />
            </svg>
          </a>
        ) : (
          ''
        )}
        <ALink className="sidebar-close" href="#" onClick={hideSidebar}>
          <i className="d-icon-times"></i>
        </ALink>
        <div className="sidebar-content">
          {!loading && filters ? (
            <div className="sticky-sidebar">
              {type === 'boxed' || type === 'banner' ? (
                ''
              ) : (
                <div className="filter-actions mb-4">
                  <a href="#" className="sidebar-toggle-btn toggle-remain btn btn-outline btn-primary btn-icon-right btn-rounded" onClick={toggleSidebar}>
                    Filter
                    {type === 'left' || type === 'off-canvas' ? <i className="d-icon-arrow-left"></i> : <i className="d-icon-arrow-right"></i>}
                  </a>
                  <ALink href={{ pathname: pagePath(resolvedBasePath), query: cleanQuery }} scroll={false} className="filter-clean">
                    Очистить
                  </ALink>
                </div>
              )}

              <div className="widget widget-collapsible">
                <Card title={`<div style="color: #222;" class='widget-title'>Цена<span class='toggle-btn p-0 parse-content'></span></div>`} type="parse" expanded={true}>
                  <div className="widget-body">
                    <form>
                      <div className="widget-body filter-items">
                        <CustomPriceInput postfix="BYN" min={query.min_price} max={query.max_price} onChange={filterByPrice}></CustomPriceInput>
                      </div>
                    </form>
                  </div>
                </Card>
              </div>

              {filters &&
                Array.isArray(filters) &&
                filters.map((item, index) =>
                  ['CHECKBOX'].includes(item.type) ? (
                    <div key={index} className="widget widget-box-checkbox widget-collapsible">
                      <Card type="parse" expanded={true}>
                        <ul className="filter-items">
                          <li className={filterObject[item.code || item._id]?.includes('true') ? 'active' : ''} key={index}>
                            {renderFilterOption(item.code || item._id, 'true', item.name, 'font-weight-bold')}
                          </li>
                        </ul>
                      </Card>
                    </div>
                  ) : (
                    <div key={index} className="widget widget-collapsible">
                      <Card title={`<div style="color: #222;" class='widget-title'>${item.name}<span class='toggle-btn p-0 parse-content'></span></div>`} type="parse" expanded={false}>
                        {item.type === 'NUMBER_SELECT' && (
                          <ul className="widget-body filter-items">
                            {(item.options || []).map((option, optIdx) => {
                              const attrKey = item.code || item._id;
                              return (
                                <li className={containsAttrInUrl(attrKey, option) ? 'active' : ''} key={optIdx}>
                                  <button
                                    type="button"
                                    className="filter-option-btn"
                                    onClick={() => {
                                      const nextVal = getUrlForAttrs(attrKey, option);
                                      const nextQuery = { ...query };
                                      if (nextVal) {
                                        nextQuery[attrKey] = nextVal;
                                      } else {
                                        delete nextQuery[attrKey];
                                      }
                                      router.push({ pathname: getPathname(), query: nextQuery }, undefined, { scroll: false });
                                    }}
                                  >
                                    {option} {item.units}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        {['STRING_SELECT', 'STRING_MULTI_SELECT'].includes(item.type) && (
                          <ul className="widget-body filter-items">
                            {(item.options || []).map((option, optIdx) => (
                              <li className={filterObject[item.code || item._id]?.includes(option.key) ? 'active' : ''} key={optIdx}>
                                {renderFilterOption(item.code || item._id, option.key, option.value)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </Card>
                    </div>
                  )
                )}
            </div>
          ) : (
            <div className="widget-2 mt-10 pt-5"></div>
          )}
        </div>
      </aside>
    </>
  );
}
