import { type accountDetailAdviceValueMessages } from '~/lib/i18n/messages/en/propAccountDetail/adviceValue';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailAdviceValueMessages: Translated<
    typeof accountDetailAdviceValueMessages
> = {
    boundary: '{assumption}.',
    boundaryContinues:
        'Je gaat door na een verlies, maar de waarde na verlies telt de andere trades van vandaag niet mee.',
    candidateBasis: 'met de laatste open payout en de tijd die het kost',
    contracts:
        '{count, plural, one {{count, number} contract} other {{count, number} contracten}}',
    creditOrder:
        'Als je alleen telt wat je ontvangt, zou {risk} bovenaan staan.',
    evalCandidatesNote:
        'In een eval neem je het grootste risico dat het plan toestaat. Deze tabel is geen advies om minder te nemen.',
    limits: {
        applied: 'Je eigen limieten zijn gebruikt: {limits}.',
        dailyLossLimit: '{amount} verlies per dag',
        dailyProfitCap: '{amount} winst per dag',
        fundedDay: 'Je regelboek bepaalt wanneer je voor de dag stopt.',
        riskPerTrade: '{amount} per trade',
        tradesPerDay:
            '{count, select, 1 {1 trade} other {{count} trades}} per dag',
    },
    liveTransferUnknownPlan:
        'Het is niet bekend of de kans om live te gaan hier meetelt.',
    noLiveValue: 'Niet berekend voor live accounts.',
    requestNowTransfer:
        'Nu aanvragen telt ook de kans mee dat deze payout je live zet.',
    runBasis:
        '{trials} simulaties (nummer {seed}) van {horizon} funded dagen en tot {evalDays} evaldagen; {lag, select, measured {{days} dagen tot een nieuw account} other {een nieuw account op dezelfde dag}}; commissie {commission} per trade.',
    sentLiveContinuing: 'Doorhandelen: {share}',
    sentLiveRequestNow: 'Nu aanvragen: {share}',
    valueBasis:
        'Wat je van dit account kunt verwachten te ontvangen zoals het nu is.',
};
