import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseEnv } from 'node:util';
import axios from 'axios';
import { Agent, ProxyAgent } from 'undici';

const services = {
  context7: {
    apiKeyName: 'CONTEXT7_API_KEY',
    hosts: ['context7.com', 'mcp.context7.com'],
    entry: '@upstash/context7-mcp/dist/index.js',
  },
  tavily: {
    apiKeyName: 'TAVILY_API_KEY',
    hosts: ['api.tavily.com'],
    entry: 'tavily-mcp/build/index.js',
  },
};

const serviceName = process.argv[2];
const service = services[serviceName];

if (!service) {
  throw new Error('Choose a supported MCP server: context7 or tavily.');
}

const envPath = join(homedir(), '.codex', '.env');
const fileEnvironment = existsSync(envPath)
  ? parseEnv(readFileSync(envPath, 'utf8'))
  : {};
const apiKey = fileEnvironment[service.apiKeyName] || process.env[service.apiKeyName];

if (!apiKey) {
  throw new Error(`${service.apiKeyName} is required in ${envPath} or the process environment.`);
}

process.env[service.apiKeyName] = apiKey;

const proxyUrl = process.env.MCP_PROXY_URL ? new URL(process.env.MCP_PROXY_URL) : null;
const preferredRoute = process.env.MCP_NETWORK_FIRST_ROUTE || 'direct';

if (!['direct', 'proxy'].includes(preferredRoute)) {
  throw new Error('MCP_NETWORK_FIRST_ROUTE must be direct or proxy.');
}

if (preferredRoute === 'proxy' && !proxyUrl) {
  throw new Error('MCP_PROXY_URL is required when MCP_NETWORK_FIRST_ROUTE is proxy.');
}

const dispatchers = {
  direct: new Agent({ connect: { timeout: 8000 } }),
  proxy: proxyUrl && new ProxyAgent({
    uri: proxyUrl.href,
    requestTls: { timeout: 8000 },
    proxyTls: { timeout: 8000 },
    connectTimeout: 8000,
  }),
};
const proxyOptions = proxyUrl && {
  protocol: proxyUrl.protocol.slice(0, -1),
  host: proxyUrl.hostname,
  port: Number(proxyUrl.port) || (proxyUrl.protocol === 'https:' ? 443 : 80),
};
let activeRoute = preferredRoute;
let preferredRetryAt = 0;

function canRetry(error, requestUrl, signal) {
  if (signal?.aborted || axios.isCancel(error)) {
    return false;
  }

  const status = error.response?.status;
  if (status && ![502, 503, 504].includes(status)) {
    return false;
  }

  if (serviceName === 'tavily' && new URL(requestUrl).pathname === '/research') {
    return ['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN'].includes(error.code);
  }

  return true;
}

async function withFallback(operation, requestUrl, signal) {
  const firstRoute = Date.now() >= preferredRetryAt ? preferredRoute : activeRoute;
  const routes = proxyUrl ? [firstRoute, firstRoute === 'direct' ? 'proxy' : 'direct'] : ['direct'];

  for (const [index, route] of routes.entries()) {
    try {
      const result = await operation(route);
      activeRoute = route;
      if (route === preferredRoute) {
        preferredRetryAt = 0;
      } else if (index > 0) {
        preferredRetryAt = Date.now() + 60000;
      }
      return result;
    } catch (error) {
      if (index === routes.length - 1 || !canRetry(error, requestUrl, signal)) {
        throw error;
      }
      const errorCode = error.cause?.code || error.code || error.name;
      console.error(`[mcp ${serviceName}] ${route} failed (${errorCode}), retrying ${routes[index + 1]}.`);
    }
  }
}

const originalFetch = globalThis.fetch;

globalThis.fetch = function fetchWithFallback(input, options = {}) {
  const requestUrl = input instanceof Request ? input.url : String(input);

  if (!service.hosts.includes(new URL(requestUrl).hostname)) {
    return originalFetch(input, options);
  }

  const signal = options.signal || (input instanceof Request ? input.signal : undefined);
  return withFallback(
    route => originalFetch(input instanceof Request ? input.clone() : input, {
      ...options,
      dispatcher: dispatchers[route],
    }),
    requestUrl,
    signal,
  );
};

if (serviceName === 'tavily') {
  const originalAdapter = axios.getAdapter('http');

  axios.defaults.adapter = function adapterWithFallback(configuration) {
    const requestUrl = new URL(configuration.url, configuration.baseURL).href;

    if (!service.hosts.includes(new URL(requestUrl).hostname)) {
      return originalAdapter(configuration);
    }

    const isResearch = new URL(requestUrl).pathname.startsWith('/research');
    const timeout = isResearch ? configuration.timeout : configuration.timeout || 30000;

    return withFallback(
      route => originalAdapter({
        ...configuration,
        timeout,
        proxy: route === 'proxy' ? proxyOptions : false,
      }),
      requestUrl,
      configuration.signal,
    );
  };
}

const require = createRequire(import.meta.url);
const entryPath = require.resolve(service.entry);
process.argv = [process.execPath, entryPath, ...process.argv.slice(3)];
console.error(`[mcp ${serviceName}] credentials loaded, preferred network route ${preferredRoute}.`);
await import(pathToFileURL(entryPath).href);
