export const authErrorMessages = {
    codeIncomplete: 'Enter all {digits, number} digits',
    codes: {
        ACCOUNT_NOT_FOUND: 'This account was not found.',
        BANNED_USER:
            'Your account has been blocked. Get in touch if you think this is a mistake.',
        CREDENTIAL_ACCOUNT_NOT_FOUND: 'This account has no password.',
        EMAIL_CAN_NOT_BE_UPDATED:
            'This email address cannot be used. Try another one.',
        EMAIL_NOT_VERIFIED:
            'Confirm your email address first. The link is in your mail.',
        INVALID_EMAIL: 'Enter a valid email address',
        INVALID_EMAIL_OR_PASSWORD:
            'The email address or the password is not right.',
        INVALID_PASSWORD: 'This password is not right.',
        INVALID_TOKEN: 'This link no longer works. Ask for a new one.',
        PASSWORD_TOO_LONG: 'This password is too long. Use a shorter one.',
        PASSWORD_TOO_SHORT: 'This password is too short. Use a longer one.',
        ROOT_USER_PROTECTED:
            'Only an owner can change an owner or make someone an owner.',
        SERVER_UNREACHABLE: 'No connection. Check your internet and try again.',
        SESSION_EXPIRED:
            'You are not logged in any more. Log in again to do this.',
        SESSION_NOT_FRESH: 'You logged in too long ago. Log in again.',
        TOKEN_EXPIRED: 'This link has expired. Ask for a new one.',
        TOO_MANY_CODES: 'Too many codes tried. Use the link in the email.',
        USER_ALREADY_EXISTS:
            'There is already an account with this email address.',
        USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
            'There is already an account with this email address. Use another one.',
        USER_NOT_FOUND: 'This user was not found.',
        YOU_ARE_NOT_ALLOWED_TO_CHANGE_USERS_ROLE:
            'You may not change the role of users.',
        YOU_ARE_NOT_ALLOWED_TO_CREATE_USERS: 'You may not add users.',
        YOU_ARE_NOT_ALLOWED_TO_DELETE_USERS: 'You may not delete users.',
        YOU_ARE_NOT_ALLOWED_TO_LIST_USERS: 'You may not see the list of users.',
        YOU_CANNOT_REMOVE_YOURSELF: 'You cannot delete yourself.',
    },
    confirmPasswordRequired: 'Enter the password again',
    currentPasswordRequired: 'Enter your current password',
    emailRequired: 'Enter your email address',
    nameRequired: 'Enter your name',
    passwordDigit: 'Use at least one number',
    passwordLowercase: 'Use at least one small letter',
    passwordRequired: 'Enter your password',
    passwordsDiffer: 'The passwords are not the same',
    passwordTooShort: 'Use at least {min, number} characters',
    passwordUppercase: 'Use at least one capital letter',
    passwordWeak:
        'This password is too easy to guess. Make it longer or use a few unrelated words.',
    resetTokenRequired: 'This link no longer works. Ask for a new one.',
    tooManyRequests: 'Too many attempts. Try again later.',
} as const;
