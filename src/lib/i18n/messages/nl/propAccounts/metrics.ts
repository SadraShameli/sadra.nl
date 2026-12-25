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
        'Je volgde je plan bij {count, plural, one {{count, number} beslissing} other {{count, number} beslissingen}} en verloor het account door de drawdown',
    riskAboveAccepted:
        'Je riskeerde {actual}, meer dan de {accepted} die je had overgenomen',
    ruleBreach: 'Je verloor het account omdat een regel is overtreden: {cause}',
    violation: 'Je voegde op {date} een overtreding toe: {violation}',
};

export const dutchDayLossMessages: Translated<typeof dayLossMessages> = {
    evalFeeHeuristic: 'ongeveer {amount} op evals',
    evalFeeHeuristicNote:
        'het verlies op een eval is een schatting op basis van wat een nieuwe poging kost',
    evalFromStateValue: '{amount} op evals',
    evalFromStateValueNote:
        'het verlies op een eval is hoeveel minder die waard is dan bij het vorige saldo',
    fundedWithdrawable:
        '{amount} die je uit funded accounts had kunnen opnemen',
    fundedWithdrawableNote:
        'op funded accounts telt alleen geld boven de buffer die je houdt als verlies',
};

export const dutchLiveTransferMessages: Translated<
    typeof liveTransferMessages
> = {
    'more-transfers-than-funded-months':
        '{transfers, plural, one {{transfers, number} account ging} other {{transfers, number} accounts gingen}} live in {count, plural, one {{count, number} funded maand} other {{count, number} funded maanden}}',
    'more-transfers-than-payouts':
        '{transfers, plural, one {{transfers, number} account ging} other {{transfers, number} accounts gingen}} live na {count, plural, one {{count, number} payout} other {{count, number} payouts}}',
    'no-funded-months': 'nog geen funded maanden',
    'no-paid-payouts': 'nog geen payouts',
};

export const dutchMetricNoteMessages: Translated<typeof metricNoteMessages> = {
    adherenceStep: 'het bedrag waarop risico’s worden afgerond',
    consistencyTargetDoubles: 'het doel verdubbelt',
    marginAboveBreakeven:
        'Je zit boven break-even als zelfs je laagst waarschijnlijke slagingspercentage dat is.',
    noRecordedCost:
        'Een overtreding zonder bedrag telt mee in het aantal, niet in de kosten.',
    notPathAdjusted:
        'Een schatting: zonder deze trades waren je latere trades ook anders geweest.',
    personalCushion: 'met {amount} als je eigen buffer',
};

export const dutchSampleNoteMessages: Translated<typeof sampleNoteMessages> = {
    allLost:
        '{count, plural, =1 {Je enige poging verloor} other {Alle {count} pogingen verloren}} geld',
    noneLost:
        '{count, plural, =1 {Je enige poging heeft geen} other {Geen van je {count} pogingen heeft}} geld verloren, dus de kans op verlies is niet bekend',
    tooFew: '{minimum, select, none {{count, plural, one {{count} beëindigde poging is} other {{count} beëindigde pogingen zijn}} te weinig} other {{count} van de {minimum} benodigde beëindigde pogingen}}',
    tooFewForRate:
        '{count, plural, one {maar # resultaat} other {maar # resultaten}}',
    tooFewWithTime:
        '{minimum, select, none {{count, plural, one {{count} poging} other {{count} pogingen}} die eindigde of tijd had voor een payout: te weinig} other {{count} van de {minimum} benodigde pogingen zijn beëindigd of hadden tijd voor een payout}}',
};

export const dutchScaleGateMessages: Translated<typeof scaleGateMessages> = {
    'not-enough-sample': 'Te weinig resultaten',
    'not-positive-after-cost': 'Geen winst na kosten',
    ready: 'Klaar voor grotere accounts',
    'thresholds-not-set': 'Niet ingevuld',
};
