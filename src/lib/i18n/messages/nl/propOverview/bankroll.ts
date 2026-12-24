import { type propOverviewBankrollMessages } from '~/lib/i18n/messages/en/propOverview/bankroll';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewBankrollMessages: Translated<
    typeof propOverviewBankrollMessages
> = {
    available: 'Beschikbare bankroll',
    candidateBudget: 'Mogelijk maandbudget (dollars)',
    candidateBudgetInvalid:
        'Vul een bedrag boven {zero} met maximaal 2 decimalen in',
    grownFrom: 'Gegroeid vanaf {amount} eigen inleg.',
    injected: 'Eigen inleg',
    lossRisk: {
        attemptPays: 'Gerealiseerde P(een poging betaalt uit)',
        batchLoss: 'Gerealiseerde P(netto onder nul)',
        batchLossAt: 'Gerealiseerde P(netto onder nul) bij {attempts}',
        minimumBudget: 'Gerealiseerd minimumbudget',
        minimumBudgetMissing:
            'Het minimumbudget wordt niet getoond: {reason}.{action, select, setThreshold { Stel in het regelboek een drempel voor het verliesrisico in.} other {}}',
        noAttemptCost:
            'Er zijn nog geen kosten per poging vastgelegd, dus het gerealiseerde verliesrisico kan niet worden berekend.',
        noEndedAttempts:
            'Gerealiseerd verliesrisico: nog geen beëindigde pogingen.',
        noPayout: 'Gerealiseerde P(geen payout)',
        sample: 'Gemeten over {count, plural, one {{count, number, ::group-off} poging} other {{count, number, ::group-off} pogingen}} (gekopieerde accounts tellen één keer) die binnen {days} dagen na funding {count, plural, one {is} other {zijn}} afgerond ({basis, select, measured {gemeten} other {aangenomen}}).',
        sampleNote:
            'Gerealiseerd verliesrisico: {note}. Er wordt geen kans of budget getoond.',
        title: 'Gerealiseerd verliesrisico',
    },
    moneyWeightedReturn: 'Geldgewogen rendement: {value}',
    optional: 'Optioneel',
    reinvested: 'Herbelegde payouts',
    scale: {
        basis: {
            'capacity-fill':
                'je capaciteit één keer vullen (dagelijkse accountcapaciteit x laagste gemeten kosten per poging)',
            'entered-monthly': 'het maandbudget dat je hebt ingevuld',
            'plan-limit':
                'je planlimieten één keer vullen (vrije funded plekken x laagste gemeten kosten per poging)',
        },
        basisLine: 'Basis van het budget: {basis}.',
        capped: {
            capacity:
                'Je ingevulde maandbudget ligt boven wat nodig is om je dagelijkse accountcapaciteit te vullen, dus is het begrensd op {budget}.',
            'plan-limits':
                'Je ingevulde maandbudget ligt boven je planlimieten, dus is het begrensd op {budget}.',
        },
        line: 'Opschalen met je gemeten multiple: {multiple} (95%-band {lower} tot {upper}, n = {n}) <level></level> {label} {projected} bij een budget van {budget}.',
        projection: {
            fill: 'verwacht voor één keer vullen (geen maandbudget):',
            monthly: 'verwacht per maand:',
        },
        reason: {
            'capacity-not-set':
                'Stel in het regelboek je dagelijkse accountcapaciteit in om te zien wat je volledige capaciteit één keer benutten naar verwachting oplevert.',
            'no-ended-accounts':
                'Er is nog geen account geëindigd, dus er is geen gemeten multiple om mee op te schalen.',
        },
    },
    withdrawals: 'Opnames',
};
