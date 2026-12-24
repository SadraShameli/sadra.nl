import { type propOverviewNoticesMessages } from '~/lib/i18n/messages/en/propOverview/notices';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewNoticesMessages: Translated<
    typeof propOverviewNoticesMessages
> = {
    corruptTags:
        '{count, plural, one {{count, number} account heeft} other {{count, number} accounts hebben}} opgeslagen tags die niet kunnen worden gelezen ({accounts}), dus er worden geen tags getoond; {count, plural, one {het account} other {elk account}} opslaan met minstens één tag vervangt ze.',
    eventWindow:
        'Accountgebeurtenissen worden alleen voor de laatste {years} jaar geladen; oudere gebeurtenissen zitten niet in de funnel, uitkomsten, plekmaanden of tijdlijn.',
    ledgerOnly:
        '{count, plural, one {{count, number} account is een kasboekaccount} other {{count, number} accounts zijn kasboekaccounts}} ({accounts}); de engine modelleert {count, plural, one {het plan niet, dus de} other {hun plannen niet, dus hun}} kosten en payouts tellen mee in de cashtotalen, de tabellen per firm en de funnel, maar niet in het gerealiseerde netto per plek of de kaarten per plan (kosten per plan, uitkomsten, vervanging en planlimieten).',
    readIssues:
        '{count, plural, one {{count, number} account heeft} other {{count, number} accounts hebben}} opgeslagen limieten die niet kunnen worden gelezen ({accounts}), dus {count, plural, one {het is alleen-lezen en krijgt} other {ze zijn alleen-lezen en krijgen}} geen sizingadvies tot de opgeslagen gegevens zijn hersteld.',
    rejectedEvents:
        '{count, plural, one {{count, number} vastgelegde gebeurtenis past niet in het verloop van het account en telt} other {{count, number} vastgelegde gebeurtenissen passen niet in het verloop van het account en tellen}} niet mee in de funnel, uitkomsten en plekmaanden.',
    timelineMismatch:
        '{count, plural, one {{count, number} account heeft vastgelegde gebeurtenissen die niet uitkomen op de} other {{count, number} accounts hebben vastgelegde gebeurtenissen die niet uitkomen op hun}} opgeslagen fase en status ({accounts}); {count, plural, one {de} other {hun}} funnel, uitkomsten en plekmaanden volgen de vastgelegde gebeurtenissen.',
    unallocatedNet:
        '{amount} netto in {count, plural, one {{count, number} maand} other {{count, number} maanden}} zonder actieve funded plek telt niet mee in het gerealiseerde netto per plek.',
    undatedPayouts:
        '{count, plural, one {{count, number} uitbetaalde payout heeft geen betaaldatum; die telt} other {{count, number} uitbetaalde payouts hebben geen betaaldatum; die tellen}} niet mee in de cashtotalen tot vandaag en in geen enkele maand, terwijl de tabellen per firm en plan {count, plural, one {die} other {ze}} wel meetellen.',
    unmatchedRows:
        '{count, plural, one {{count, number} regel hoort bij geen account in de lijst en telt} other {{count, number} regels horen bij geen account in de lijst en tellen}} niet mee.',
    unmeasuredSlots:
        '{count, plural, one {{count, number} funded account heeft geen bekende fundeddatum, dus het} other {{count, number} funded accounts hebben geen bekende fundeddatum, dus hun}} netto van {amount} telt niet mee in het gerealiseerde netto per plek.',
    unresolved:
        '{count, plural, one {{count, number} account heeft} other {{count, number} accounts hebben}} een plan dat niet meer is gemodelleerd ({accounts}); {count, plural, one {de} other {hun}} kosten en payouts tellen mee in de cashtotalen, maar niet in het gerealiseerde netto per plek of de kaarten per plan.',
};
