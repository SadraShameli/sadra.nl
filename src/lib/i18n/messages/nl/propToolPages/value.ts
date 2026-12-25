import {
    type fundedValueMessages,
    type valueChainMessages,
    type valueMessages,
} from '~/lib/i18n/messages/en/propToolPages/value';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFundedValueMessages: Translated<typeof fundedValueMessages> =
    {
        assumptionsLabel: 'Hoe dit is berekend',
        dollarRange: 'Gemiddelde payout met {count} accounts, meestal',
        expectedPayout: 'Uitbetaald per funded account',
        meanPayouts: 'Aantal payouts per funded account',
        noPayouts: 'Kans op geen payout',
        payoutRange: 'Aantal payouts met {count} accounts, meestal',
        range: '{lower} tot {upper}',
        refused: 'Niet berekend. De reden staat onder “Waarde per stap”.',
        sampleSize: 'Aantal accounts',
        sampleSizeHint:
            'Met weinig accounts telt toeval zwaarder. Dit bepaalt de twee bereiken hieronder.',
        sampleSizeInvalid: 'Vul een heel getal van minstens 1 in.',
        sampleSizePlaceholder: 'Bijvoorbeeld 10',
        title: 'Waarde van een funded account',
        trials: '{count} simulaties',
        triggerLabel: 'Wanneer de firm het account live zet',
        window: 'Telt één funded account over {days} handelsdagen, zonder een nieuw account erna.',
    };

export const dutchValueMessages: Translated<typeof valueMessages> = {
    basis: 'Deze cijfers volgen {owner}, niet je invoer hierboven: {strategy}, met {risk} risico per funded trade en {payout} per payout. Daarom verschillen ze van de resultaten.',
    cancelled: 'Gestopt.',
    notCounted:
        'Kortingen, commissie, gekopieerde accounts, extra pogingen, dagstops en dagen tot nieuwe koop uit je invoer tellen hier niet mee.',
    strategy:
        '{winrate} winstpercentage, {ratio}:1 opbrengst/risico, tot {tradesText} {trades, plural, one {trade} other {trades}} per dag',
    unlabelledField: 'Gebruikte regels',
};

export const dutchValueChainMessages: Translated<typeof valueChainMessages> = {
    assumptions: 'Hoe dit is berekend: {step}',
    assumptionsLabel: 'Hoe de waarde van “{step}” is berekend',
    credit: 'Met laatste payout {value}',
    gap: '{gap} vergeleken met de vorige stap',
    hazard: 'Kans om live te gaan: {step}',
    lead: 'Wat een account in elke fase waard is, als je het regelboek volgt.',
    title: 'Waarde per stap',
    trigger: 'Wanneer het live gaat: {step}',
    triggerLabel: 'Wanneer de firm het account live zet: {step}',
    window: 'Telt {days} funded handelsdagen en vervangt, anders dan “Verwacht per poging”, een account dat eindigt. “Met laatste payout” telt mee wat je op de laatste dag nog kunt aanvragen.',
};
