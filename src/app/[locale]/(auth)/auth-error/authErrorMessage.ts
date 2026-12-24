import { type MessageKey, type TextContext } from '~/lib/i18n/Translator';

type AuthErrorKey = MessageKey<'auth.authError'>;

interface AuthErrorText {
    readonly codes: readonly string[];
    readonly message: AuthErrorKey;
}

const AUTH_ERROR_TEXTS: readonly AuthErrorText[] = [
    { codes: ['AccessDenied'], message: 'accessDenied' },
    {
        codes: ['Configuration', 'state_generation_error'],
        message: 'configuration',
    },
    {
        codes: ['CredentialsSignin'],
        message: 'invalidCredentials',
    },
    {
        codes: ['email_send'],
        message: 'emailNotSentRetry',
    },
    {
        codes: ['EmailSignInError'],
        message: 'emailNotSent',
    },
    {
        codes: [
            'OAuthAccountNotLinked',
            'account_already_linked_to_different_user',
            'account_not_linked',
            'account_ownership_conflict',
            'email_does_not_match',
            'unable_to_link_account',
        ],
        message: 'notLinked',
    },
    {
        codes: [
            'OAuthCallbackError',
            'issuer_mismatch',
            'issuer_missing',
            'nonce_binding_missing',
            'unable_to_get_user_info',
        ],
        message: 'callbackFailed',
    },
    {
        codes: ['OAuthSignInError', 'oauth_provider_not_found'],
        message: 'providerNotStarted',
    },
    {
        codes: [
            'invalid_callback_request',
            'invalid_code',
            'no_code',
            'please_restart_the_process',
            'state_invalid',
            'state_mismatch',
            'state_not_found',
        ],
        message: 'interrupted',
    },
    {
        codes: ['access_denied'],
        message: 'cancelled',
    },
    {
        codes: ['email_not_found'],
        message: 'emailNotShared',
    },
    {
        codes: ['email_not_verified', 'EMAIL_NOT_VERIFIED'],
        message: 'emailNotVerified',
    },
    {
        codes: ['new_user_signup_disabled', 'signup_disabled'],
        message: 'signupDisabled',
    },
    {
        codes: ['FAILED_TO_GET_USER_INFO'],
        message: 'signInFirst',
    },
    {
        codes: ['INVALID_USER'],
        message: 'otherAccount',
    },
    {
        codes: ['USER_NOT_FOUND', 'user_not_found'],
        message: 'accountGone',
    },
    {
        codes: ['rate_limited'],
        message: 'rateLimited',
    },
    {
        codes: ['SessionRequired'],
        message: 'signInRequired',
    },
    {
        codes: [
            'account_hook_binding_conflict',
            'failed_to_create_session',
            'failed_to_create_user',
            'internal_server_error',
            'no_callback_url',
            'session_hook_user_conflict',
            'sign_in',
            'unable_to_create_session',
            'unable_to_create_user',
            'unable_to_update_account',
            'user_hook_selection_conflict',
        ],
        message: 'signInFailed',
    },
];

const MESSAGE_BY_CODE: ReadonlyMap<string | undefined, AuthErrorKey> = new Map(
    AUTH_ERROR_TEXTS.flatMap(({ codes, message }) =>
        codes.map((code) => [code, message] as const),
    ),
);

export function authErrorMessage(
    { t }: Pick<TextContext<'auth.authError'>, 't'>,
    code: string | undefined,
): string {
    return t(MESSAGE_BY_CODE.get(code) ?? 'fallback');
}
