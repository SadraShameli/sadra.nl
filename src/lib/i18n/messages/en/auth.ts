export const authMessages = {
    authError: {
        accessDenied:
            'This account is not allowed to log in here. Try another account or another way to log in.',
        accountGone: 'This account no longer exists. You can sign up again.',
        callbackFailed:
            'Logging in with Google or GitHub did not work. Try again or use your email.',
        cancelled:
            'You canceled the login with Google or GitHub. Go back to try again or use your email.',
        configuration:
            'Logging in does not work right now, and that is our mistake. Try again later.',
        contact: 'Does it keep going wrong? <link>Send me a message</link>',
        emailNotSent: 'Could not send the login email. Please try again.',
        emailNotShared:
            'Google or GitHub did not share your email address. Use another way to log in.',
        emailNotVerified:
            'That email address is not verified yet. Verify it first, then log in.',
        expiredLink: {
            'account-deletion':
                'This account deletion link has expired or already been used.',
            'email-change':
                'This email change link has expired or already been used.',
            'password-reset':
                'This reset link has expired or already been used.',
            'sign-in': 'This login link has expired or already been used.',
            verification:
                'This verification link has expired or already been used.',
        },
        expiredTitle: 'Link expired',
        fallback: 'Something went wrong. Try again.',
        interrupted:
            'The login took too long or was interrupted. Please start again.',
        invalidCredentials: 'Invalid email or password.',
        notLinked:
            'This email is already used with a different login method. Log in the way you did before, for example with your password.',
        otherAccount:
            'This link belongs to another account. Log in with that account, then open the link again.',
        providerNotStarted:
            'Could not open Google or GitHub. Try again or use your email.',
        rateLimited: 'Too many requests. Wait a few minutes and try again.',
        signInFailed: 'We could not log you in. Please try again.',
        signInFirst: 'Log in first, then open the link in the email again.',
        signInRequired: 'Please log in to continue.',
        signupDisabled:
            'You cannot create a new account this way. Sign up with your email instead.',
        title: 'Login problem',
        unknown: 'The login did not work. Go back and try again.',
    },
    backToSignIn: 'Back to log in',
    code: {
        checkFailed: 'We could not check that code. Please try again.',
        label: '{digits, number}-digit code',
        lead: 'Enter the {digits, number}-digit code we emailed to <email></email>. It works for {lifetime}.',
        otherEmail: 'Use another email',
        rejected:
            'That code is wrong or no longer valid. Check it or send a new one.',
        submit: 'Continue',
        submitting: 'Checking…',
        title: 'Enter the code',
    },
    countdown: 'Link expires in {time}',
    emailLink: {
        lead: 'The link works for {lifetime}.',
        submit: 'Email me a login link',
        title: 'Log in by email',
        usePassword: 'Use a password instead',
    },
    errorSection: 'This page',
    expiresIn: 'Expires in',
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
        intro: 'Enter your email and we’ll send you a reset link.',
        submit: 'Send reset link',
        title: 'Forgot password',
    },
    headings: {
        authError: { before: 'Login', emphasis: 'problem' },
        checkEmail: { before: 'Check your', emphasis: 'email' },
        code: { before: 'Enter the', emphasis: 'code' },
        emailLink: { before: 'Log in by', emphasis: 'email' },
        forgotPassword: { before: 'Forgot', emphasis: 'password?' },
        linkExpired: { before: 'Link', emphasis: 'expired' },
        login: { before: '', emphasis: 'Log in' },
        newLink: { before: 'Get a new', emphasis: 'link' },
        resetPassword: { before: 'Set new', emphasis: 'password' },
        signup: { before: '', emphasis: 'Sign up' },
    },
    login: {
        failed: 'Could not log you in. Please try again.',
        forgotPassword: 'Forgot password?',
        freeTools: 'Back to the free prop calculator',
        lead: 'Log in to open your dashboard.',
        leadToPage: 'Log in to open {page}.',
        noAccount: 'No account? <link>Sign up</link>',
        passwordReset: 'Your new password is saved. Log in with it.',
        submit: 'Log in',
        submitting: 'Logging in…',
        title: 'Log in',
    },
    newLink: {
        lead: {
            'sign-in': 'Enter your email and we’ll send you a new login link.',
            verification:
                'Enter your email and we’ll send you a new verification link.',
        },
        submit: 'Send a new link',
    },
    oauth: {
        continueWith: '<prefix>Continue with </prefix>{provider}',
        failed: 'Could not start the login. Please try again.',
        or: 'or',
        redirecting: 'Redirecting…',
    },
    passwordRules: {
        digit: 'Digit',
        hardToGuess: 'Hard to guess',
        length: 'At least {min, number} characters',
        lowercase: 'Lowercase letter',
        met: '(met)',
        notMet: '(not met)',
        title: 'Password rules',
        uppercase: 'Uppercase letter',
    },
    requestNewLink: 'Request a new link',
    resetPassword: {
        expiredTitle: 'Link expired',
        failed: 'Could not save the new password. Please try again.',
        submit: 'Save new password',
        submitting: 'Saving…',
        title: 'Set new password',
    },
    sendLink: {
        again: 'Send it again',
        announcement: 'The email was sent again.',
        failed: 'Could not send the link. Please try again.',
        sending: 'Sending…',
        sendingLink: 'Sending link…',
        sentAgain: 'Sent again',
    },
    sentLink: {
        expired: 'The link worked for {lifetime}.',
        lead: {
            'password-reset':
                'If an account exists for this email, a reset link is on its way. Open it to continue.',
            'sign-in': 'Open the link in your email to continue.',
            verification:
                'If this email still needs to be verified, a link is on its way. Open it to continue.',
        },
        retry: 'Didn’t get it? Check spam.',
        retryOrCode: 'Didn’t get it? Check spam or <link>enter a code</link>',
    },
    signup: {
        failed: 'Could not create your account. Please try again.',
        haveAccount: 'Already have an account? <link>Log in</link>',
        submit: 'Sign up',
        submitting: 'Signing up…',
        terms: 'Read the <terms>terms of use</terms> and the <privacy>privacy policy</privacy>.',
        title: 'Sign up',
    },
    unverified: {
        message: 'Your email address is not verified yet.',
        send: 'Send a new verification link',
    },
    verifyRequest: { title: 'Email link' },
} as const;
