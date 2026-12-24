import { Locale } from './Locale';
import { type Messages } from './messages';
import { type Translated } from './messages/Translated';

export type ScopedCatalog = Omit<Partial<Messages>, 'errors'> & {
    readonly errors: Partial<Messages['errors']>;
};

export type ScopedNamespace = Exclude<
    keyof Messages,
    'common' | 'email' | 'errors' | 'navigation'
>;

type ErrorGroup = Exclude<
    keyof Messages['errors'],
    (typeof SHARED_ERRORS)[number]
>;

type Loaders<Catalog, Name extends keyof Catalog> = Readonly<
    Record<
        Locale,
        { readonly [Key in Name]: () => Promise<Translated<Catalog>[Key]> }
    >
>;

export const SHARED_ERRORS = ['trpc', 'validation'] as const;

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

const ERROR_LOADERS: Loaders<Messages['errors'], ErrorGroup> = {
    [Locale.Dutch]: {
        accounting: async () => {
            const catalog = await import('./messages/nl/errors/accounting');
            return catalog.dutchAccountingErrorMessages;
        },
        auth: async () => {
            const catalog = await import('./messages/nl/errors/auth');
            return catalog.dutchAuthErrorMessages;
        },
        contact: async () => {
            const catalog = await import('./messages/nl/errors/contact');
            return catalog.dutchContactErrorMessages;
        },
        lifting: async () => {
            const catalog = await import('./messages/nl/errors/lifting');
            return catalog.dutchLiftingErrorMessages;
        },
        propAccounts: async () => {
            const catalog = await import('./messages/nl/errors/propAccounts');
            return catalog.dutchPropAccountsErrorMessages;
        },
        propEngine: async () => {
            const catalog = await import('./messages/nl/errors/propEngine');
            return catalog.dutchPropEngineErrorMessages;
        },
        propTools: async () => {
            const catalog = await import('./messages/nl/errors/propTools');
            return catalog.dutchPropToolsErrorMessages;
        },
        resume: async () => {
            const catalog = await import('./messages/nl/errors/resume');
            return catalog.dutchResumeErrorMessages;
        },
        sensorHub: async () => {
            const catalog = await import('./messages/nl/errors/sensorHub');
            return catalog.dutchSensorHubErrorMessages;
        },
        trading: async () => {
            const catalog = await import('./messages/nl/errors/trading');
            return catalog.dutchTradingErrorMessages;
        },
    },
    [Locale.English]: {
        accounting: async () => {
            const catalog = await import('./messages/en/errors/accounting');
            return catalog.accountingErrorMessages;
        },
        auth: async () => {
            const catalog = await import('./messages/en/errors/auth');
            return catalog.authErrorMessages;
        },
        contact: async () => {
            const catalog = await import('./messages/en/errors/contact');
            return catalog.contactErrorMessages;
        },
        lifting: async () => {
            const catalog = await import('./messages/en/errors/lifting');
            return catalog.liftingErrorMessages;
        },
        propAccounts: async () => {
            const catalog = await import('./messages/en/errors/propAccounts');
            return catalog.propAccountsErrorMessages;
        },
        propEngine: async () => {
            const catalog = await import('./messages/en/errors/propEngine');
            return catalog.propEngineErrorMessages;
        },
        propTools: async () => {
            const catalog = await import('./messages/en/errors/propTools');
            return catalog.propToolsErrorMessages;
        },
        resume: async () => {
            const catalog = await import('./messages/en/errors/resume');
            return catalog.resumeErrorMessages;
        },
        sensorHub: async () => {
            const catalog = await import('./messages/en/errors/sensorHub');
            return catalog.sensorHubErrorMessages;
        },
        trading: async () => {
            const catalog = await import('./messages/en/errors/trading');
            return catalog.tradingErrorMessages;
        },
    },
};

const SECTION_LOADERS: Loaders<Messages, ScopedNamespace> = {
    [Locale.Dutch]: {
        accounting: async () => {
            const catalog = await import('./messages/nl/accounting');
            return catalog.dutchAccountingMessages;
        },
        auth: async () => {
            const catalog = await import('./messages/nl/auth');
            return catalog.dutchAuthMessages;
        },
        lifting: async () => {
            const catalog = await import('./messages/nl/lifting');
            return catalog.dutchLiftingMessages;
        },
        profile: async () => {
            const catalog = await import('./messages/nl/profile');
            return catalog.dutchProfileMessages;
        },
        propAccountDetail: async () => {
            const catalog = await import('./messages/nl/propAccountDetail');
            return catalog.dutchPropAccountDetailMessages;
        },
        propAccountPages: async () => {
            const catalog = await import('./messages/nl/propAccountPages');
            return catalog.dutchPropAccountPagesMessages;
        },
        propAccounts: async () => {
            const catalog = await import('./messages/nl/propAccounts');
            return catalog.dutchPropAccountsMessages;
        },
        propEngine: async () => {
            const catalog = await import('./messages/nl/propEngine');
            return catalog.dutchPropEngineMessages;
        },
        propOverview: async () => {
            const catalog = await import('./messages/nl/propOverview');
            return catalog.dutchPropOverviewMessages;
        },
        propToolPages: async () => {
            const catalog = await import('./messages/nl/propToolPages');
            return catalog.dutchPropToolPagesMessages;
        },
        propTools: async () => {
            const catalog = await import('./messages/nl/propTools');
            return catalog.dutchPropToolsMessages;
        },
        resume: async () => {
            const catalog = await import('./messages/nl/resume');
            return catalog.dutchResumeMessages;
        },
        sensorHub: async () => {
            const catalog = await import('./messages/nl/sensorHub');
            return catalog.dutchSensorHubMessages;
        },
        site: async () => {
            const catalog = await import('./messages/nl/site');
            return catalog.dutchSiteMessages;
        },
        tradeChecklist: async () => {
            const catalog = await import('./messages/nl/tradeChecklist');
            return catalog.dutchTradeChecklistMessages;
        },
    },
    [Locale.English]: {
        accounting: async () => {
            const catalog = await import('./messages/en/accounting');
            return catalog.accountingMessages;
        },
        auth: async () => {
            const catalog = await import('./messages/en/auth');
            return catalog.authMessages;
        },
        lifting: async () => {
            const catalog = await import('./messages/en/lifting');
            return catalog.liftingMessages;
        },
        profile: async () => {
            const catalog = await import('./messages/en/profile');
            return catalog.profileMessages;
        },
        propAccountDetail: async () => {
            const catalog = await import('./messages/en/propAccountDetail');
            return catalog.propAccountDetailMessages;
        },
        propAccountPages: async () => {
            const catalog = await import('./messages/en/propAccountPages');
            return catalog.propAccountPagesMessages;
        },
        propAccounts: async () => {
            const catalog = await import('./messages/en/propAccounts');
            return catalog.propAccountsMessages;
        },
        propEngine: async () => {
            const catalog = await import('./messages/en/propEngine');
            return catalog.propEngineMessages;
        },
        propOverview: async () => {
            const catalog = await import('./messages/en/propOverview');
            return catalog.propOverviewMessages;
        },
        propToolPages: async () => {
            const catalog = await import('./messages/en/propToolPages');
            return catalog.propToolPagesMessages;
        },
        propTools: async () => {
            const catalog = await import('./messages/en/propTools');
            return catalog.propToolsMessages;
        },
        resume: async () => {
            const catalog = await import('./messages/en/resume');
            return catalog.resumeMessages;
        },
        sensorHub: async () => {
            const catalog = await import('./messages/en/sensorHub');
            return catalog.sensorHubMessages;
        },
        site: async () => {
            const catalog = await import('./messages/en/site');
            return catalog.siteMessages;
        },
        tradeChecklist: async () => {
            const catalog = await import('./messages/en/tradeChecklist');
            return catalog.tradeChecklistMessages;
        },
    },
};

const FAILED_CATALOG_LIFETIME_MS = 1000;

const catalogs = new Map<string, Promise<ScopedCatalog>>();

export function sectionCatalog(
    locale: Locale,
    namespaces: readonly ScopedNamespace[],
): Promise<ScopedCatalog> {
    const key = [locale, ...namespaces].join(' ');
    const cached = catalogs.get(key);
    if (cached !== undefined) return cached;
    const created = loadCatalog(locale, namespaces);
    catalogs.set(key, created);
    void forgetWhenFailed(key, created);
    return created;
}

export function sectionErrorGroups(
    namespaces: readonly ScopedNamespace[],
): readonly ErrorGroup[] {
    return [
        ...new Set(
            namespaces.flatMap((namespace) => SECTION_ERRORS[namespace]),
        ),
    ];
}

async function forgetWhenFailed(
    key: string,
    created: Promise<ScopedCatalog>,
): Promise<void> {
    try {
        await created;
    } catch {
        setTimeout(() => {
            catalogs.delete(key);
        }, FAILED_CATALOG_LIFETIME_MS);
    }
}

async function loadCatalog(
    locale: Locale,
    namespaces: readonly ScopedNamespace[],
): Promise<ScopedCatalog> {
    const [sections, errors] = await Promise.all([
        loadedEntries(namespaces, SECTION_LOADERS[locale]),
        loadedEntries(sectionErrorGroups(namespaces), ERROR_LOADERS[locale]),
    ]);
    return { ...sections, errors };
}

async function loadedEntries<Name extends string>(
    names: readonly Name[],
    loaders: Readonly<Record<Name, () => Promise<object>>>,
): Promise<Readonly<Record<string, object>>> {
    return Object.fromEntries(
        await Promise.all(
            names.map(async (name) => [name, await loaders[name]()] as const),
        ),
    );
}
