interface AuthErrorText {
    readonly codes: readonly string[];
    readonly message: string;
}

const FALLBACK_MESSAGE = 'Something went wrong. Try again.';

const AUTH_ERROR_TEXTS: readonly AuthErrorText[] = [
    { codes: ['AccessDenied'], message: 'Access denied.' },
    {
        codes: ['Configuration', 'state_generation_error'],
        message: 'Authentication is misconfigured. Please contact support.',
    },
    {
        codes: ['CredentialsSignin'],
        message: 'Invalid email or password.',
    },
    {
        codes: ['email_send'],
        message: 'Could not send the sign-in email. Please try again.',
    },
    {
        codes: ['EmailSignInError'],
        message: 'Could not send the sign-in email.',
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
        message: 'This email is already used with a different sign-in method.',
    },
    {
        codes: [
            'OAuthCallbackError',
            'issuer_mismatch',
            'issuer_missing',
            'nonce_binding_missing',
            'unable_to_get_user_info',
        ],
        message: 'Sign-in failed during the provider callback.',
    },
    {
        codes: ['OAuthSignInError', 'oauth_provider_not_found'],
        message: 'Could not start the sign-in flow with that provider.',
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
        message:
            'The sign-in took too long or was interrupted. Please start again.',
    },
    {
        codes: ['access_denied'],
        message: 'You cancelled the sign-in with that provider.',
    },
    {
        codes: ['email_not_found'],
        message:
            'That provider did not share an email address. Use another way to sign in.',
    },
    {
        codes: ['email_not_verified', 'EMAIL_NOT_VERIFIED'],
        message:
            'That email address is not verified yet. Verify it first, then sign in.',
    },
    {
        codes: ['new_user_signup_disabled', 'signup_disabled'],
        message: 'New accounts cannot be created this way.',
    },
    {
        codes: ['FAILED_TO_GET_USER_INFO'],
        message: 'Sign in first, then open the link in the email again.',
    },
    {
        codes: ['INVALID_USER'],
        message:
            'This link belongs to another account. Sign in with that account, then open the link again.',
    },
    {
        codes: ['USER_NOT_FOUND', 'user_not_found'],
        message: 'This account no longer exists.',
    },
    {
        codes: ['rate_limited'],
        message: 'Too many requests. Please wait a few minutes and retry.',
    },
    {
        codes: ['SessionRequired'],
        message: 'Please sign in to continue.',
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
        message: 'We could not sign you in. Please try again.',
    },
];

const MESSAGE_BY_CODE: ReadonlyMap<string | undefined, string> = new Map(
    AUTH_ERROR_TEXTS.flatMap(({ codes, message }) =>
        codes.map((code) => [code, message] as const),
    ),
);

export function authErrorMessage(code: string | undefined): string {
    return MESSAGE_BY_CODE.get(code) ?? FALLBACK_MESSAGE;
}
