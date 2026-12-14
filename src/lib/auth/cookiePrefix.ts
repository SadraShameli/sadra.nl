import { getPublicSiteOrigin } from '~/lib/site/url';

const origin = new URL(getPublicSiteOrigin());

export const authCookiePrefix = ['127.0.0.1', '[::1]', 'localhost'].includes(
    origin.hostname,
)
    ? `sadranl-${origin.port || origin.protocol.slice(0, -1)}`
    : 'better-auth';
