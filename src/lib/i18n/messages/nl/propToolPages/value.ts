import {
    type fundedValueMessages,
    type valueChainMessages,
    type valueMessages,
} from '~/lib/i18n/messages/en/propToolPages/value';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchFundedValueMessages: Translated<typeof fundedValueMessages> =
    {
        assumptionsLabel:
            'Aannames over de live-overgang en de payouttrigger achter de funded waarde',
        dollarRange: 'Bereik dat n accounts kunnen laten zien ($)',
        expectedPayout: 'Verwachte payout per funded account',
        meanPayouts: 'Gemiddeld aantal payouts per funded account',
        noPayouts: 'P(0 payouts)',
        payoutRange: 'Bereik dat n accounts kunnen laten zien (payouts)',
        range: '{lower} tot {upper}',
        rangeCaption: '{caption}, n = {count}',
        refused:
            'Niet berekend zolang de invoer voor de waarde wordt geweigerd; de reden staat in de kaart Waardeketen.',
        sampleSize: 'Steekproefgrootte (n)',
        sampleSizeInvalid: 'Vul een heel aantal accounts in, 1 of meer.',
        sampleSizePlaceholder: 'bijv. 10',
        title: 'Funded waarde',
        tooFewTrials: 'te weinig funded simulaties voor een standaardfout',
        trials: '{count} simulaties',
        triggerLabel: 'Cumulatieve payouttrigger achter de funded waarde',
    };

export const dutchValueMessages: Translated<typeof valueMessages> = {
    basis: 'Deze waarden gebruiken de strategie uit {owner} ({rulebookStrategy}) en de gedocumenteerde sizing daarvan. De EV per poging in het resultatenpaneel gebruikt in plaats daarvan de invoer op deze pagina ({pageStrategy}, met het risico per trade dat je hebt ingevuld), dus de twee cijfers verschillen zodra deze verschillen.',
    cancelled: 'Berekening geannuleerd.',
    strategy:
        'winstpercentage {winrate}, {ratio}:1 reward-to-risk, {isMaximum, select, yes {tot } other {}}{tradesText} {trades, plural, one {trade} other {trades}} per dag',
    unlabelledField: 'Enginebeleid',
};

export const dutchValueChainMessages: Translated<typeof valueChainMessages> = {
    assumptions: 'Aannames: {step}',
    assumptionsLabel:
        'Aannames over de live-overgang en de payouttrigger achter de waarde bij: {step}',
    credit: 'zonder credit; met credit aan het eind van de horizon {value}',
    gap: '{gap} ten opzichte van de vorige stap',
    hazard: 'Kans op live-overgang: {step}',
    lead: 'Verwachte cash zonder credit vanuit elke status onder het gedocumenteerde beleid, met daarnaast de waarde inclusief het credit aan het eind van de horizon. Een verschil is de waarde zonder credit min die van de vorige berekende stap, met de twee standaardfouten kwadratisch opgeteld.',
    title: 'Waardeketen',
    trigger: 'Cumulatieve payouttrigger: {step}',
    triggerLabel: 'Cumulatieve payouttrigger achter de waarde bij: {step}',
};
