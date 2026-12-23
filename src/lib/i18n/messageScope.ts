import { pickKeys } from '~/lib/utilities';

import { type Messages } from './messages';

export type ScopedCatalog = Omit<
    Partial<Messages>,
    'errors' | 'propAccountPages'
> & {
    readonly errors: Partial<Messages['errors']>;
    readonly propAccountPages?: Partial<Messages['propAccountPages']>;
};

export type ScopedNamespace = Exclude<
    keyof Messages,
    'common' | 'email' | 'errors' | 'navigation'
>;

type ErrorGroup = keyof Messages['errors'];

const SHARED_ERRORS = [
    'trpc',
    'validation',
] as const satisfies readonly ErrorGroup[];

const SECTION_ERRORS: Readonly<Record<ScopedNamespace, readonly ErrorGroup[]>> =
    {
        accounting: ['accounting'],
        auth: ['auth'],
        lifting: ['lifting'],
        profile: ['auth', 'lifting', 'sensorHub', 'trading'],
        propAccountDetail: ['propAccounts', 'propEngine', 'propTools'],
        propAccountPages: ['propAccounts', 'propEngine', 'propTools'],
        propAccounts: ['propAccounts', 'propEngine'],
        propEngine: ['propEngine'],
        propOverview: ['propAccounts', 'propEngine', 'propTools'],
        propToolPages: ['propEngine', 'propTools'],
        propTools: ['propEngine', 'propTools'],
        resume: ['resume'],
        sensorHub: ['sensorHub'],
        site: ['contact'],
        tradeChecklist: ['trading'],
    };

export function sectionCatalog(
    messages: Messages,
    namespaces: readonly ScopedNamespace[],
): ScopedCatalog {
    return {
        ...pickKeys(messages, namespaces),
        errors: pickKeys(
            messages.errors,
            namespaces.flatMap((namespace) => SECTION_ERRORS[namespace]),
        ),
    };
}

export function sharedCatalog(messages: Messages): ScopedCatalog {
    return {
        ...pickKeys(messages, ['common', 'navigation']),
        errors: pickKeys(messages.errors, SHARED_ERRORS),
    };
}
