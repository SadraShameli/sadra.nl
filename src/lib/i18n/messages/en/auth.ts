export const authMessages = {
    authError: {
        accessDenied: 'Access denied.',
        back: 'Back to sign in',
        callbackFailed: 'Sign-in failed during the provider callback.',
        configuration:
            'Authentication is misconfigured. Please contact support.',
        emailNotSent: 'Could not send the sign-in email.',
        emailNotSentRetry:
            'Could not send the sign-in email. Please try again.',
        expiredLink:
            'This sign-in link has expired or already been used. Request a new one.',
        fallback: 'Something went wrong. Try again.',
        invalidCredentials: 'Invalid email or password.',
        notLinked:
            'This email is already used with a different sign-in method.',
        providerNotStarted:
            'Could not start the sign-in flow with that provider.',
        rateLimited: 'Too many requests. Please wait a few minutes and retry.',
        signInFailed: 'We could not sign you in. Please try again.',
        signInRequired: 'Please sign in to continue.',
        title: 'Sign-in problem',
    },
    errorSection: 'This page',
    fields: {
        confirmPassword: 'Confirm password',
        email: 'Email',
        emailPlaceholder: 'you@example.com',
        name: 'Name',
        namePlaceholder: 'Your name',
        newPassword: 'New password',
        password: 'Password',
    },
    forgotPassword: {
        back: 'Back to sign in',
        intro: "Enter your email and we'll send you a reset link.",
        sent: 'If an account exists for that email, a reset link has been sent.',
        submit: 'Send reset link',
        submitting: 'Sending…',
        title: 'Forgot password',
    },
    login: {
        created: 'Account created. Sign in to continue.',
        emailLink: 'Email link',
        failed: 'Invalid email or password.',
        forgotPassword: 'Forgot password?',
        noAccount: 'No account? <link>Sign up</link>',
        password: 'Password',
        passwordReset: 'Password reset. Sign in with your new password.',
        submit: 'Sign in',
        submitting: 'Signing in…',
        title: 'Sign in',
    },
    magicLink: {
        failed: 'Could not send link.',
        submit: 'Email me a sign-in link',
        submitting: 'Sending link…',
    },
    oauth: {
        failed: 'Could not start sign-in. Please try again.',
        github: 'Continue with GitHub',
        google: 'Continue with Google',
        or: 'or',
        redirecting: 'Redirecting…',
    },
    resetPassword: {
        expired:
            'This reset link has expired or already been used. Request a new one.',
        failed: 'Token expired or invalid.',
        requestNew: 'Request a new link',
        submit: 'Reset password',
        submitting: 'Resetting…',
        title: 'Set new password',
    },
    signup: {
        failed: 'Could not create account.',
        fallback: 'Something went wrong.',
        haveAccount: 'Already have an account? <link>Sign in</link>',
        submit: 'Create account',
        submitting: 'Creating account…',
        taken: 'An account with that email already exists.',
        title: 'Create account',
    },
    verifyRequest: {
        retry: "Didn't get the email? Check spam, then <link>try again</link>.",
        sent: "We've sent you a link. Click it to continue.",
        title: 'Check your email',
    },
} as const;
