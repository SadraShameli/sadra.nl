import { type propOverviewBankrollMessages } from '~/lib/i18n/messages/en/propOverview/bankroll';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewBankrollMessages: Translated<
    typeof propOverviewBankrollMessages
> = {
    available: 'Je bankroll',
    candidateBudget: 'Budget per maand ($)',
    candidateBudgetInvalid: 'Vul een bedrag boven {zero} in.',
    grownFrom: 'Je hebt {amount} ingelegd.',
    injected: 'Ingelegd',
    lossRisk: {
        attemptPays: 'Pogingen die uitbetaalden',
        batchLoss: 'Kans op verlies',
        batchLossAt: 'Kans op verlies met {attempts}',
        minimumBudget: 'Budget dat je nodig hebt',
        minimumBudgetMissing:
            'Er is geen budget te geven: {reason}.{action, select, setThreshold { Vul in je regelboek in welke kans op verlies je accepteert.} other {}}',
        noAttemptCost: 'Voeg je kosten toe om de kans op verlies te zien.',
        noEndedAttempts: 'Er is nog geen poging afgelopen.',
        noPayout: 'Kans op geen payout',
        sample: 'Uit {count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}} die binnen {days} dagen {count, plural, one {afliep} other {afliepen}}; gekopieerde accounts tellen één keer.',
        sampleNote: '{note}.',
        title: 'Kans om je bankroll te verliezen',
    },
    moneyWeightedReturn: 'Rendement per jaar: {value}',
    optional: 'Optioneel',
    reinvested: 'Payouts opnieuw gebruikt',
    scale: {
        basis: {
            'capacity-fill':
                'alle accounts die je per dag kunt handelen, één keer gekocht',
            'entered-monthly': 'het budget dat je hebt ingevuld',
            'plan-limit':
                'alle accounts die je plannen nog toestaan, één keer gekocht',
        },
        basisLine: 'Budget: {basis}.',
        capped: {
            capacity:
                'Je kunt niet meer accounts handelen dan je voor {budget} koopt, dus dat bedrag wordt gebruikt.',
            'plan-limits':
                'Je plannen staan niet meer accounts toe dan je voor {budget} koopt, dus dat bedrag wordt gebruikt.',
        },
        line: 'Met de accounts die zijn beëindigd kreeg je {multiple} je uitgaven eraan terug ({range, select, shown {tussen {lower} en {upper}, } other {}}uit {n, select, 1 {1 account} other {{n} accounts}}) <level></level> {label} {projected} met een budget van {budget}.',
        projection: {
            fill: 'verwacht één keer:',
            monthly: 'verwacht per maand:',
        },
        reason: {
            'capacity-not-set':
                'Vul in je regelboek in hoeveel accounts je per dag kunt handelen.',
            'no-ended-accounts': 'Er is nog geen account afgelopen.',
        },
    },
    withdrawals: 'Opnames',
};
