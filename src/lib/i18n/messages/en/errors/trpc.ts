export const trpcErrorMessages = {
    forbidden: 'You do not have access to this',
    inputInvalid: 'Something you entered is not right. Check the fields.',
    internal: 'Something went wrong here. Try again.',
    unauthorized: 'Log in to continue',
    unreachable: 'No connection. Check your internet and try again.',
    valueInvalid: 'Check the field “{field}”',
    valueUnreadable: 'The field “{field}” cannot be read',
} as const;
