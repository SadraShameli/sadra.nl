import type {
    bustEvidenceMessages,
    dayLossMessages,
    liveTransferMessages,
    metricNoteMessages,
    sampleNoteMessages,
    scaleGateMessages,
} from '~/lib/i18n/messages/en/propAccounts/metrics';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchBustEvidenceMessages: Translated<
    typeof bustEvidenceMessages
> = {
    decisionsFollowed:
        '{count, plural, one {{count, number} vastgelegde beslissing} other {{count, number} vastgelegde beslissingen}}, geen enkele boven het geaccepteerde risico; het account is verloren door de maximale drawdown',
    riskAboveAccepted:
        'Het werkelijke risico van {actual} was hoger dan het geaccepteerde risico van {accepted}',
    ruleBreach:
        'De oorzaak van het verloren account, "{cause}", is een regelovertreding en geen drawdown die tijdens het traden binnen het plan is bereikt',
    violation:
        'Op {date}, binnen de periode van de poging, is een overtreding vastgelegd: {violation}',
};

export const dutchDayLossMessages: Translated<typeof dayLossMessages> = {
    evalFeeHeuristic: '{amount} aan geschatte waarde van evals',
    evalFeeHeuristicNote:
        'een verlies in een eval is een benadering op basis van de kosten van een nieuwe poging, geldig dicht bij een verse eval; al betaalde kosten tellen nooit mee',
    evalFromStateValue:
        '{amount} aan waarde van evals verloren tussen de twee snapshots',
    evalFromStateValueNote:
        'een verlies in een eval dat uit de stand van het account is berekend, is de daling van de waarde vanaf die stand tussen de twee snapshots, met dezelfde simulaties en seed',
    fundedWithdrawable: '{amount} aan opneembaar bedrag op funded accounts',
    fundedWithdrawableNote:
        'een funded verlies is het verloren opneembare bedrag boven de behouden cushion, dus een verlies dat onder de cushion blijft telt als nul',
};

export const dutchLiveTransferMessages: Translated<
    typeof liveTransferMessages
> = {
    'more-transfers-than-funded-months':
        '{transfers, plural, one {{transfers, number} overgang} other {{transfers, number} overgangen}} naar live tegenover {count, plural, one {{count, number} funded accountmaand} other {{count, number} funded accountmaanden}}',
    'more-transfers-than-payouts':
        '{transfers, plural, one {{transfers, number} overgang} other {{transfers, number} overgangen}} naar live tegenover {count, plural, one {{count, number} uitbetaalde payout} other {{count, number} uitbetaalde payouts}}',
    'no-funded-months': 'nog geen funded accountmaanden',
    'no-paid-payouts': 'nog geen uitbetaalde payouts',
};

export const dutchMetricNoteMessages: Translated<typeof metricNoteMessages> = {
    adherenceStep:
        'één afrondingsstap, omdat een beslissing geen stop vastlegt',
    consistencyTargetDoubles: 'doel verdubbelt',
    marginAboveBreakeven:
        'Alleen boven break-even als het interval van het slagingspercentage op zichzelf boven het break-evenpercentage ligt; de intervallen van het payoutpercentage en de gemiddelde payout worden niet toegepast.',
    noRecordedCost:
        'Een overtreding zonder vastgelegde kosten telt alleen mee in het aantal, nooit in de totale kosten.',
    notPathAdjusted:
        'Niet gecorrigeerd voor het verloop: een overgeslagen trade verandert latere drawdowns en verloren accounts, dus dit is alleen een schatting op kasbasis.',
    personalCushion: 'met {amount} als je persoonlijke behouden cushion',
};

export const dutchSampleNoteMessages: Translated<typeof sampleNoteMessages> = {
    allLost:
        '{count, plural, =1 {De enige poging heeft} other {Alle {count} pogingen hebben}} geld verloren (gekopieerde accounts tellen één keer)',
    noneLost:
        '{count, plural, =1 {De enige poging heeft nog geen geld verloren} other {Geen van de {count} pogingen heeft al geld verloren}} (gekopieerde accounts tellen één keer), dus het risico op verlies is niet te schatten',
    tooFew: '{count, plural, one {{count} beëindigde poging (gekopieerde accounts tellen één keer) is} other {{count} beëindigde pogingen (gekopieerde accounts tellen één keer) zijn}}{minimum, select, none {} other { minder dan je minimum van {minimum},}} te weinig om te zeggen of er een edge is',
    tooFewForRate: 'n = {count}, te weinig voor een percentage',
};

export const dutchScaleGateMessages: Translated<typeof scaleGateMessages> = {
    'not-enough-sample': 'Te weinig data',
    'not-positive-after-cost': 'Niet positief na kosten',
    ready: 'Klaar om op te schalen',
    'thresholds-not-set': 'Drempels voor de data niet ingesteld',
};
