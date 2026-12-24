import { type propOverviewKpisMessages } from '~/lib/i18n/messages/en/propOverview/kpis';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewKpisMessages: Translated<
    typeof propOverviewKpisMessages
> = {
    averagePayout: {
        empty: 'Nog geen uitbetaalde payout',
        label: 'Gemiddelde payout',
    },
    cashNote: {
        futureDatedRows:
            '{count, plural, one {{count, number} regel met kosten of een uitbetaalde payout heeft} other {{count, number} regels met kosten of uitbetaalde payouts hebben}} een datum na vandaag en {count, plural, one {telt} other {tellen}} niet mee in de cash tot vandaag.',
    },
    expectedNet: {
        allRefused:
            'De engine heeft elk plan met een actieve funded plek geweigerd; de weigeringen staan in de kaart Verwacht netto.',
        label: 'Verwacht netto per plek per maand',
        noSlot: 'Geen actieve funded plek',
        pending:
            'Gemodelleerd netto per plek per maand volgens {rule}: wacht op de enginekaarten',
        ready: 'Volgens {rule}, zonder credit (inclusief credit {inclusive}), gewogen over {slots, plural, one {{slots, number} actieve funded plek} other {{slots, number} actieve funded plekken}}{excluded, plural, =0 {} one { ({excluded, number} actieve funded plek telt niet mee omdat de engine het plan weigerde)} other { ({excluded, number} actieve funded plekken tellen niet mee omdat de engine de plannen weigerde)}}; verse start, {trials}',
    },
    followed: {
        basis: 'Gemeten tegen het geaccepteerde risico, niet tegen de gedocumenteerde rung: een geaccepteerd risico boven de rung dat daarna ook is gehandeld telt als opgevolgd, en meer dan de stap onder het geaccepteerde risico handelen telt als niet opgevolgd.',
        empty: 'Nog geen sizingbeslissing vastgelegd',
        label: 'Opgevolgde adviezen',
        noActualRisk:
            'Nog bij geen enkele beslissing is een werkelijk risico ingevuld ({count} vastgelegd zonder)',
        noRulebook: 'Je regelboek is nodig om de afrondingsstap te lezen',
        pending: 'Wacht op je sizingbeslissingen',
        ready: 'n = {n}; het werkelijke risico binnen {step} van het geaccepteerde risico ({reason}){unrecorded, plural, =0 {} other {; {unrecorded, number} zonder ingevuld werkelijk risico, niet meegeteld}}',
    },
    funding: {
        detail: 'Alleen ter informatie: nominale accountgrootte, geen geld dat je bezit. Lopende evals: {amount} over {count, plural, one {{count, number} account} other {{count, number} accounts}}.',
        label: 'Totale nominale funding',
    },
    multiple: {
        detail: 'Ontvangen payouts gedeeld door uitgaven',
        label: 'Payoutmultiple',
    },
    net: {
        detail: 'Ontvangen payouts min uitgaven',
        label: 'Netto',
    },
    noSpend: 'Nog geen uitgaven vastgelegd',
    payouts: {
        detail: '{count, plural, one {{count, number} uitbetaalde payout} other {{count, number} uitbetaalde payouts}}{gross, plural, =0 {} one {; {gross, number} heeft geen nettobedrag, dus telt het brutobedrag} other {; {gross, number} hebben geen nettobedrag, dus telt het brutobedrag}}',
        label: 'Ontvangen payouts',
    },
    realizedNet: {
        detail: 'Samengenomen over {months, plural, one {{months, number} maand} other {{months, number} maanden}} en {slotMonths} funded plekmaanden{error, select, none {} other {, SE {error}}}',
        empty: 'Nog geen funded plekmaand',
        label: 'Gerealiseerd netto per plek per maand',
        ledgerOnly:
            '{count, plural, one {{count, number} kasboekaccount} other {{count, number} kasboekaccounts}} niet meegeteld',
    },
    sourceFailed: 'Het laden van je {sources} is mislukt',
    spend: {
        label: 'Uitgaven',
        refunds: 'Na {amount} aan terugbetalingen',
    },
    worstDay: {
        detail: 'Op {date}, {breakdown}: {share} van je beschikbare bankroll',
        label: 'Grootste dagverlies',
        noBankroll:
            'Op {date}, {breakdown}; geen beschikbare bankroll om dit mee te vergelijken',
        noComparison:
            'Nog geen actief account kon met een vorige snapshot worden vergeleken',
        noLoss: 'Op geen enkel account verlies gemeten sinds de vorige snapshot',
        pending: 'Wacht op je accounts en snapshots',
        unmeasured:
            '{count, plural, one {{count, number} account} other {{count, number} accounts}} niet vergeleken (geen vorige snapshot, meer dan één handelsdag ertussen, een funded reset, een andere fase of niet gemodelleerd)',
    },
};
