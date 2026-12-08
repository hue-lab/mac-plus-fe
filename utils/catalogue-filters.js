import { pagePath } from './page-url';

export const FILTER_QUERY_PREFIX = 'f_';

export function normalizeFilterPath(path) {
  const trimmed = String(path || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  return trimmed ? `/${trimmed}` : '/';
}

export function normalizeFilterObject(filterObject) {
  const normalized = Object.create(null);
  if (!filterObject || typeof filterObject !== 'object') return normalized;
  for (const [key, rawValues] of Object.entries(filterObject)) {
    if (!key) continue;
    const list = Array.isArray(rawValues) ? rawValues : [rawValues];
    const values = [...new Set(list.map((v) => String(v ?? '').trim()).filter(Boolean))].sort();
    if (values.length) {
      normalized[key] = values;
    }
  }
  return normalized;
}

export function isSingleFilterObject(filterObject) {
  const entries = Object.entries(filterObject || {}).filter(([, vals]) => Array.isArray(vals) && vals.length > 0);
  return entries.length === 1 && entries[0][1].length === 1;
}

export function buildChpuFilterSuffix(filterObject) {
  const normalized = normalizeFilterObject(filterObject);
  const entries = Object.entries(normalized).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  if (!entries.length) return '';
  const segments = entries.map(([key, values]) => `${key}-is-${values.join('-or-')}`);
  return `/filter/${segments.join('/')}`;
}

export function isAllowedChpuPath(seoUrlsSet, candidatePaths) {
  if (!seoUrlsSet || seoUrlsSet.size === 0) return false;
  for (const candidate of candidatePaths) {
    if (!candidate) continue;
    if (seoUrlsSet.has(normalizeFilterPath(candidate))) {
      return true;
    }
  }
  return false;
}

export function getCategoryAllowedSeoUrls(seoUrlsSet, basePath, sourceBasePath = null) {
  if (!seoUrlsSet || seoUrlsSet.size === 0) return [];
  const normBase = normalizeFilterPath(basePath);
  const basePrefix = `${normBase}/filter/`;
  const normSource = sourceBasePath ? normalizeFilterPath(sourceBasePath) : null;
  const sourcePrefix = normSource && normSource !== normBase ? `${normSource}/filter/` : null;
  const result = new Set();

  for (const url of seoUrlsSet) {
    if (url.startsWith(basePrefix)) {
      result.add(url);
    } else if (sourcePrefix && url.startsWith(sourcePrefix)) {
      result.add(`${basePrefix}${url.slice(sourcePrefix.length)}`);
    }
  }
  return [...result];
}

export function parseQueryFilters(query) {
  const result = Object.create(null);
  if (!query || typeof query !== 'object') return result;
  for (const [param, rawValue] of Object.entries(query)) {
    if (!param.startsWith(FILTER_QUERY_PREFIX)) continue;
    const key = param.slice(FILTER_QUERY_PREFIX.length);
    if (!key) continue;
    const rawList = Array.isArray(rawValue) ? rawValue : [rawValue];
    const values = [
      ...new Set(
        rawList
          .flatMap((entry) => String(entry ?? '').split(','))
          .map((v) => v.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];
    if (values.length) {
      result[key] = values;
    }
  }
  return result;
}

export function toQueryFilters(filterObject) {
  const normalized = normalizeFilterObject(filterObject);
  const query = {};
  const entries = Object.entries(normalized).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  for (const [key, values] of entries) {
    query[`${FILTER_QUERY_PREFIX}${key}`] = values.join(',');
  }
  return query;
}

export function stripFilterQueryParams(query) {
  const cleaned = {};
  if (!query || typeof query !== 'object') return cleaned;
  for (const [key, value] of Object.entries(query)) {
    if (key === 'catalogue' || key.startsWith(FILTER_QUERY_PREFIX)) continue;
    if (value === undefined || value === null || value === '') continue;
    cleaned[key] = value;
  }
  return cleaned;
}

export function toggleFilterOption(filterObject, key, value) {
  const next = {};
  for (const [k, vals] of Object.entries(filterObject || {})) {
    if (Array.isArray(vals) && vals.length) {
      next[k] = [...vals];
    }
  }
  const strVal = String(value);
  if (Object.prototype.hasOwnProperty.call(next, key)) {
    const set = new Set(next[key]);
    if (set.has(strVal)) {
      set.delete(strVal);
    } else {
      set.add(strVal);
    }
    if (set.size) {
      next[key] = [...set].sort();
    } else {
      delete next[key];
    }
  } else {
    next[key] = [strVal];
  }
  return next;
}

export function buildFilterNavigation(basePath, nextFilterObject, currentQuery, allowedSeoUrlsSet) {
  const normalized = normalizeFilterObject(nextFilterObject);
  const otherQuery = stripFilterQueryParams(currentQuery);
  const hasNonIndexableQuery = Boolean(
    otherQuery.min_price ||
      otherQuery.max_price ||
      otherQuery.sortby ||
      otherQuery.search ||
      otherQuery.per_page ||
      otherQuery.type,
  );

  const keys = Object.keys(normalized);
  if (!keys.length) {
    return {
      isChpu: true,
      shouldRenderLink: !hasNonIndexableQuery,
      pathname: pagePath(basePath),
      query: otherQuery,
    };
  }

  const chpuSuffix = buildChpuFilterSuffix(normalized);
  const candidatePath = normalizeFilterPath(`${basePath}${chpuSuffix}`);
  const isAllowed = isSingleFilterObject(normalized) || Boolean(allowedSeoUrlsSet && allowedSeoUrlsSet.has(candidatePath));

  if (isAllowed) {
    return {
      isChpu: true,
      shouldRenderLink: !hasNonIndexableQuery,
      pathname: pagePath(`${basePath}${chpuSuffix}`),
      query: otherQuery,
    };
  }

  return {
    isChpu: false,
    shouldRenderLink: false,
    pathname: pagePath(basePath),
    query: {
      ...otherQuery,
      ...toQueryFilters(normalized),
    },
  };
}
