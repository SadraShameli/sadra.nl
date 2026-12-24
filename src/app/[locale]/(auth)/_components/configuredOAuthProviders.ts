import 'server-only';

import { environment } from '~/environment';

import { OAuthProvider } from './OAuthProvider';

export function configuredOAuthProviders(): readonly OAuthProvider[] {
    return [
        {
            isConfigured:
                environment.AUTH_GOOGLE_ID && environment.AUTH_GOOGLE_SECRET,
            provider: OAuthProvider.Google,
        },
        {
            isConfigured:
                environment.AUTH_GITHUB_ID && environment.AUTH_GITHUB_SECRET,
            provider: OAuthProvider.Github,
        },
    ].flatMap(({ isConfigured, provider }) => (isConfigured ? [provider] : []));
}
