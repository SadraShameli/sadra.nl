export const authMessages = {
    authError: {
        accessDenied: 'Access denied.',
        accountGone: 'This account no longer exists.',
        callbackFailed: 'Sign-in failed during the provider callback.',
        cancelled: 'You cancelled the sign-in with that provider.',
        configuration:
            'Authentication is misconfigured. Please contact support.',
        emailNotSent: 'Could not send the sign-in email.',
        emailNotSentRetry:
            'Could not send the sign-in email. Please try again.',
        emailNotShared:
            'That provider did not share an email address. Use another way to sign in.',
        emailNotVerified:
            'That email address is not verified yet. Verify it first, then sign in.',
        expiredLink: {
            'account-deletion':
                'This account deletion link has expired or already been used. Request a new one.',
            'email-change':
                'This email change link has expired or already been used. Request a new one.',
            'password-reset':
                'This reset link has expired or already been used. Request a new one.',
            'sign-in':
                'This sign-in link has expired or already been used. Request a new one.',
            verification:
                'This verification link has expired or already been used. Request a new one.',
        },
        fallback: 'Something went wrong. Try again.',
        interrupted:
            'The sign-in took too long or was interrupted. Please start again.',
        invalidCredentials: 'Invalid email or password.',
        notLinked:
            'This email is already used with a different sign-in method.',
        otherAccount:
            'This link belongs to another account. Sign in with that account, then open the link again.',
        providerNotStarted:
            'Could not start the sign-in flow with that provider.',
        rateLimited: 'Too many requests. Please wait a few minutes and retry.',
        signInFailed: 'We could not sign you in. Please try again.',
        signInFirst: 'Sign in first, then open the link in the email again.',
        signInRequired: 'Please sign in to continue.',
        signupDisabled: 'New accounts cannot be created this way.',
        title: 'Sign-in problem',
        unknown: 'The sign-in did not work. Go back and try again.',
    },
    backToSignIn: 'Back to sign in',
    code: {
        checkFailed: 'We could not check that code. Please try again.',
        label: '{digits, number}-digit code',
        lead: 'We emailed you a {digits, number}-digit code.',
        otherEmail: 'Use another email',
        rejected:
            'That code is wrong or no longer valid. Check it or send a new one.',
        submit: 'Continue',
        submitting: 'Checking…',
        title: 'Enter the code',
    },
    countdown: 'Link expires in {time}',
    emailLink: {
        lead: 'We email you a link that signs you in. It works for {lifetime}.',
        submit: 'Email me a sign-in link',
        title: 'Sign in by email',
        usePassword: 'Use a password instead',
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
        intro: "Enter your email and we'll send you a reset link.",
        sent: 'If an account exists for that email, a reset link has been sent.',
        submit: 'Send reset link',
        title: 'Forgot password',
    },
    headings: {
        authError: { before: 'Sign-in', emphasis: 'problem.' },
        checkEmail: { before: 'Check your', emphasis: 'email.' },
        code: { before: 'Enter the', emphasis: 'code.' },
        emailLink: { before: 'Sign in by', emphasis: 'email.' },
        forgotPassword: { before: 'Forgot', emphasis: 'password?' },
        linkExpired: { before: 'Link', emphasis: 'expired.' },
        login: { before: 'Sign', emphasis: 'in.' },
        resetPassword: { before: 'Set new', emphasis: 'password.' },
        signup: { before: 'Create', emphasis: 'account.' },
    },
    login: {
        created: 'Account created. Sign in to continue.',
        failed: 'Invalid email or password.',
        forgotPassword: 'Forgot password?',
        noAccount: 'No account? <link>Sign up</link>',
        passwordReset: 'Password reset. Sign in with your new password.',
        submit: 'Sign in',
        submitting: 'Signing in…',
        title: 'Sign in',
    },
    oauth: {
        continueWith: '<prefix>Continue with </prefix>{provider}',
        failed: 'Could not start sign-in. Please try again.',
        or: 'or',
        redirecting: 'Redirecting…',
    },
    passwordRules: {
        digit: 'A digit',
        length: '{min, number} characters',
        lowercase: 'A lowercase letter',
        met: '(met)',
        notMet: '(not met)',
        title: 'Password rules',
        uppercase: 'An uppercase letter',
    },
    requestNewLink: 'Request a new link',
    resetPassword: {
        expiredTitle: 'Link expired',
        failed: 'Could not reset password.',
        openFromEmail:
            'Open this page with the link in your email to set a new password. If that link no longer works, request a new one.',
        submit: 'Reset password',
        submitting: 'Resetting…',
        title: 'Set new password',
    },
    sendLink: {
        again: 'Send it again',
        announcement: 'The email was sent again.',
        failed: 'Could not send link.',
        sending: 'Sending…',
        sendingLink: 'Sending link…',
        sentAgain: 'Sent again',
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
    unverified: {
        message: 'Your email address is not verified yet.',
        send: 'Send a new verification link',
    },
    verifyRequest: {
        lead: {
            expired: 'This link has expired. Send it again to get a new one.',
            request: {
                'sign-in':
                    "Enter your email and we'll send you a new sign-in link.",
                verification:
                    "Enter your email and we'll send you a new verification link.",
            },
            sent: "We've sent you a link. Click it to continue.",
            sentLink: {
                'sign-in':
                    "We've sent you a sign-in link. Click it to continue.",
                verification:
                    "We've sent you a verification link. Click it to continue.",
            },
        },
        retry: "Didn't get it? Check spam or <link>enter a code</link>",
        submit: 'Send a new link',
        title: 'Check your email',
    },
} as const;
