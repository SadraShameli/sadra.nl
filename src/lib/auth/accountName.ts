const NAME_MAX_LENGTH = 256;
const PASSWORD_SIGN_UP_PATH = '/sign-up/email';

interface NewAccount {
    readonly email: string;
    readonly name: string;
}

export function accountLabel({ email, name }: NewAccount): string {
    return name.trim() || email;
}

export function accountNameFor({ email, name }: NewAccount): string {
    const given = name.trim();
    return given === ''
        ? email.slice(0, email.lastIndexOf('@')).slice(0, NAME_MAX_LENGTH)
        : given;
}

export function nameNewAccount(
    account: NewAccount,
    context: null | { readonly path?: string },
): Promise<undefined | { data: { name: string } }> {
    return Promise.resolve(
        context?.path === PASSWORD_SIGN_UP_PATH
            ? undefined
            : { data: { name: accountNameFor(account) } },
    );
}
