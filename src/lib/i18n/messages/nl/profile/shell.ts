import { type profileShellMessages } from '~/lib/i18n/messages/en/profile/shell';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileShellMessages: Translated<
    typeof profileShellMessages
> = {
    account: 'Account',
    accountMenu: 'Accountmenu van {name}',
    loadingName: 'De naam wordt geladen',
    menu: 'Menu',
    menuDescription: 'Alle pagina’s van je profiel en de tools ernaast.',
    needsLogin: 'Inloggen nodig',
    notFound: {
        description: 'Dit adres bestaat niet, of de pagina is verwijderd.',
        title: 'Pagina niet gevonden',
        toOverview: 'Naar het overzicht',
    },
    openNavigation: 'Navigatie openen',
    pagesOf: 'Pagina’s van {tool}',
    profile: 'Profiel',
    section: 'Je profiel',
    toggleSidebar: 'Zijbalk tonen of verbergen',
    viewSite: 'Naar de site',
};
