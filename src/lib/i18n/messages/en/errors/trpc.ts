export const trpcErrorMessages = {
    forbidden: 'You do not have access to this',
    inputInvalid: 'The input is not valid',
    internal: 'Something went wrong on our side. Try again.',
    unauthorized: 'Log in to continue',
    unreachable: 'Not reached. Check your connection and try again.',
    valueInvalid: '{field}: this value is not valid',
    valueUnreadable: '{field} cannot be read',
} as const;
