import { type propOverviewNoticesMessages } from '~/lib/i18n/messages/en/propOverview/notices';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewNoticesMessages: Translated<
    typeof propOverviewNoticesMessages
> = {
    corruptTags:
        'De tags van {count, plural, one {{count, number} account} other {{count, number} accounts}} zijn niet te lezen: {accounts}. Sla het account op met nieuwe tags om het te herstellen.',
    eventWindow:
        'Gebeurtenissen van meer dan {years} jaar geleden tellen niet mee.',
    ledgerOnly:
        '{count, plural, one {{count, number} account heeft} other {{count, number} accounts hebben}} geen plan: {accounts}. {count, plural, one {Het telt} other {Ze tellen}} mee in het geld, niet in de cijfers per plan.',
    readIssues:
        'Je eigen limieten van {count, plural, one {{count, number} account} other {{count, number} accounts}} zijn niet te lezen: {accounts}. Er is geen advies tot dit is hersteld.',
    rejectedEvents:
        '{count, plural, one {{count, number} gebeurtenis past} other {{count, number} gebeurtenissen passen}} niet in de geschiedenis van het account en {count, plural, one {telt} other {tellen}} niet mee.',
    timelineMismatch:
        'De gebeurtenissen van {count, plural, one {{count, number} account} other {{count, number} accounts}} passen niet bij de huidige fase: {accounts}. De cijfers volgen de gebeurtenissen.',
    unallocatedNet:
        '{amount} uit {count, plural, one {{count, number} maand} other {{count, number} maanden}} zonder funded account zit niet in het resultaat per account.',
    undatedPayouts:
        '{count, plural, one {{count, number} payout heeft} other {{count, number} payouts hebben}} geen datum en {count, plural, one {telt} other {tellen}} niet mee per maand. Vul de datum in.',
    unmatchedRows:
        '{count, plural, one {{count, number} regel heeft} other {{count, number} regels hebben}} geen account en {count, plural, one {telt} other {tellen}} niet mee.',
    unmeasuredSlots:
        '{count, plural, one {{count, number} funded account heeft} other {{count, number} funded accounts hebben}} geen funded datum, dus {amount} zit niet in het resultaat per account.',
    unresolved:
        '{count, plural, one {{count, number} account heeft} other {{count, number} accounts hebben}} een oud plan: {accounts}. {count, plural, one {Het telt} other {Ze tellen}} mee in het geld, niet in de cijfers per plan.',
};
