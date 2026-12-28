const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const productionApiUrl = 'https://crm-server-i0nz.onrender.com/api/v1';

if (!configuredApiUrl) {
  throw new Error('VITE_API_URL is required. Configure the API base URL before building or running the client.');
}

let parsedApiUrl;
try {
  parsedApiUrl = new URL(configuredApiUrl);
} catch {
  throw new Error('VITE_API_URL must be an absolute URL ending in /api/v1.');
}

const normalizedPath = parsedApiUrl.pathname.replace(/\/+$/, '');
if (
  !['http:', 'https:'].includes(parsedApiUrl.protocol)
  || normalizedPath !== '/api/v1'
  || parsedApiUrl.search
  || parsedApiUrl.hash
) {
  throw new Error('VITE_API_URL must be an absolute URL ending in /api/v1.');
}

if (
  import.meta.env.PROD
  && configuredApiUrl.replace(/\/+$/, '') !== productionApiUrl
) {
  throw new Error(`Production VITE_API_URL must be ${productionApiUrl}.`);
}

export const API_BASE_URL = `${parsedApiUrl.origin}${normalizedPath}`;

export function apiUrl(path) {
  const endpoint = String(path).replace(/^\/+/, '');
  if (/(^|\/)api\/v1(?:\/|$)/i.test(endpoint)) {
    throw new Error('API endpoint paths must not include the /api/v1 prefix.');
  }
  return `${API_BASE_URL}/${endpoint}`;
}
