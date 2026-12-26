import { withSentryConfig } from '@sentry/nextjs/config';
import createNextIntlPlugin from 'next-intl/plugin';

import { developmentHosts } from './src/developmentHosts.js';
import './src/environment.js';

const isAotBuild = process.env.SITE_AOT === '1';
const isProduction = process.env.NODE_ENV === 'production';
const IMAGE_CACHE_BYTES = 256 * 1024 * 1024;

const ContentSecurityPolicy = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://open.spotify.com https://embed-cdn.spotifycdn.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://avatars.githubusercontent.com https://lh3.googleusercontent.com",
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'self' https://open.spotify.com https://www.youtube.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
    {
        key: isProduction
            ? 'Content-Security-Policy'
            : 'Content-Security-Policy-Report-Only',
        value: ContentSecurityPolicy,
    },
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
    },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin' },
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), payment=()',
    },
];

/**
@type {import("next").NextConfig}
*/
const config = {
    allowedDevOrigins: isProduction ? undefined : developmentHosts(),
    cacheComponents: true,
    experimental: {
        exposeTestingApiInProductionBuild:
            process.env.EXPOSE_TESTING_API === '1',
        ...(isAotBuild && { isrFlushToDisk: false }),
        optimizePackageImports: ['framer-motion'],
        turbopackPluginRuntimeStrategy: 'childProcesses',
    },
    async headers() {
        return [{ headers: securityHeaders, source: '/:path*' }];
    },
    images: { maximumDiskCacheSize: isAotBuild ? 0 : IMAGE_CACHE_BYTES },
    logging: isProduction ? undefined : { browserToTerminal: true },
    output: 'standalone',
    partialPrefetching: true,
    poweredByHeader: false,
    reactCompiler: true,
    serverExternalPackages: ['zod'],
    typedRoutes: true,
};

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts');

const sentryConfig = withSentryConfig(withNextIntl(config), {
    authToken: process.env.SENTRY_AUTH_TOKEN,
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    silent: !process.env.CI,
});

export default sentryConfig;
