import { type propOverviewKpisMessages } from '~/lib/i18n/messages/en/propOverview/kpis';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewKpisMessages: Translated<
    typeof propOverviewKpisMessages
> = {
    averagePayout: {
        empty: 'Nog geen payouts',
        label: 'Gemiddelde payout',
    },
    cashNote: {
        futureDatedRows:
            '{count, plural, one {{count, number} regel heeft} other {{count, number} regels hebben}} een datum in de toekomst en {count, plural, one {telt} other {tellen}} niet mee.',
    },
    expectedNet: {
        allRefused: 'Geen van je plannen kon worden berekend.',
        basis: 'Telt alleen payouts die je ontvangt. Met de payout die aan het einde nog openstaat is het {inclusive}.',
        label: 'Verwacht per account per maand',
        noSlot: 'Geen funded account',
        pending: 'Wordt berekend',
        ready: 'Gemiddelde van {slots, plural, one {{slots, number} funded account} other {{slots, number} funded accounts}}{excluded, plural, =0 {} other { ({excluded, number} niet berekend)}}',
    },
    followed: {
        basis: 'Gevolgd betekent dat je risico hoogstens {step} afweek van het risico dat je accepteerde. Minder risico telt ook als niet gevolgd.{unrecorded, plural, =0 {} one { {unrecorded, number} beslissing zonder ingevuld risico telt niet mee.} other { {unrecorded, number} beslissingen zonder ingevuld risico tellen niet mee.}}',
        empty: 'Nog geen beslissingen',
        label: 'Advies gevolgd',
        noActualRisk:
            '{count, select, 1 {1 beslissing} other {{count} beslissingen}} zonder het risico dat je echt nam',
        noRulebook: 'Heeft je regelboek nodig',
        pending: 'Wacht op je risicobeslissingen',
        ready: '{n, select, 1 {{followed} van 1 beslissing} other {{followed} van {n} beslissingen}}',
    },
    funding: {
        detail: 'Niet je eigen geld. Evals: {amount} in {count, plural, one {{count, number} account} other {{count, number} accounts}}.',
        label: 'Totale grootte funded accounts',
    },
    net: {
        label: 'Netto',
    },
    noSpend: 'Nog geen uitgaven',
    payouts: {
        detail: '{count, plural, one {{count, number} payout} other {{count, number} payouts}}{gross, plural, =0 {} one {; {gross, number} bruto geteld} other {; {gross, number} bruto geteld}}',
        label: 'Ontvangen payouts',
    },
    realizedNet: {
        detail: 'Over {months, plural, one {{months, number} maand} other {{months, number} maanden}}{error, select, none {} other {, ± {error}}}',
        empty: 'Nog geen funded maand',
        label: 'Eigen resultaat per account per maand',
        ledgerOnly:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} zonder plan niet meegeteld',
    },
    roi: {
        basis: 'Je kreeg {multiple} terug van wat je uitgaf. Per jaar is dat {yearly}.',
        label: 'Rendement op uitgaven',
    },
    sourceFailed: 'Je {sources} zijn niet geladen',
    spend: {
        label: 'Uitgaven',
        refunds: 'Na {amount} aan terugbetalingen',
    },
    worstDay: {
        detail: '{date}, {breakdown}: {share} van je bankroll',
        label: 'Slechtste dag',
        noBankroll: '{date}, {breakdown}',
        noComparison: 'Hiervoor zijn twee saldo’s van een account nodig',
        noLoss: 'Geen enkel account verloor geld',
        pending: 'Wacht op je saldo’s',
        unmeasured:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} niet vergeleken',
    },
};
