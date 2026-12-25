export const authErrorMessages = {
    codeIncomplete: 'Enter all {digits, number} digits',
    codes: {
        ACCOUNT_NOT_FOUND: 'Account not found',
        BANNED_USER:
            'Your account has been blocked. Get in touch if you think this is a mistake.',
        CREDENTIAL_ACCOUNT_NOT_FOUND: 'Credential account not found',
        EMAIL_CAN_NOT_BE_UPDATED:
            'This email address cannot be used. Try another one.',
        EMAIL_NOT_VERIFIED: 'Email not verified',
        INVALID_EMAIL: 'Enter a valid email address',
        INVALID_EMAIL_OR_PASSWORD: 'Invalid email or password',
        INVALID_PASSWORD: 'Invalid password',
        INVALID_TOKEN: 'This link no longer works. Ask for a new one.',
        PASSWORD_TOO_LONG: 'Password too long',
        PASSWORD_TOO_SHORT: 'Password too short',
        ROOT_USER_PROTECTED:
            'Only a root user can manage a root user or grant the root role',
        SERVER_UNREACHABLE: 'Could not reach the server. Please try again.',
        SESSION_EXPIRED:
            'Session expired. Re-authenticate to perform this action.',
        SESSION_NOT_FRESH: 'You logged in too long ago. Log in again.',
        TOKEN_EXPIRED: 'This link has expired. Ask for a new one.',
        TOO_MANY_CODES: 'Too many codes tried. Use the link in the email.',
        USER_ALREADY_EXISTS: 'User already exists.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
            'User already exists. Use another email.',
        USER_NOT_FOUND: 'User not found',
        YOU_ARE_NOT_ALLOWED_TO_CHANGE_USERS_ROLE:
            'You are not allowed to change users role',
        YOU_ARE_NOT_ALLOWED_TO_CREATE_USERS:
            'You are not allowed to create users',
        YOU_ARE_NOT_ALLOWED_TO_DELETE_USERS:
            'You are not allowed to delete users',
        YOU_ARE_NOT_ALLOWED_TO_LIST_USERS: 'You are not allowed to list users',
        YOU_CANNOT_REMOVE_YOURSELF: 'You cannot remove yourself',
    },
    confirmPasswordRequired: 'Enter the password again',
    currentPasswordRequired: 'Enter your current password',
    passwordDigit: 'Must contain a digit',
    passwordLowercase: 'Must contain a lowercase letter',
    passwordRequired: 'Enter your password',
    passwordsDiffer: 'Passwords do not match',
    passwordTooShort: 'Password must be at least {min, number} characters',
    passwordUppercase: 'Must contain an uppercase letter',
    passwordWeak:
        'This password is too easy to guess. Make it longer or use a few unrelated words.',
    resetTokenRequired: 'This link no longer works. Ask for a new one.',
    tooManyRequests: 'Too many requests. Please try again later.',
} as const;
