import { type propOverviewEvSourcesMessages } from '~/lib/i18n/messages/en/propOverview/evSources';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewEvSourcesMessages: Translated<
    typeof propOverviewEvSourcesMessages
> = {
    accountsLabel: 'Waarde van je funded accounts',
    assumptionsLabel: 'Hoe dit is berekend',
    conversion:
        'Een poging is de kans om te slagen keer de waarde van een nieuw funded account waard, min de kosten.',
    conversionModeled: 'Verwacht per poging',
    conversionRealized: 'Eigen resultaat per poging',
    freshEval: '{plan}, waarde van een nieuwe eval',
    freshFunded: '{plan}, waarde van een nieuw funded account',
    freshFundedValue: 'Waarde van een nieuw funded account',
    fundedAccount: 'Funded account',
    held: 'Meer dan een nieuw account ({label})',
    heldLabel: 'wat je kwijt bent als het account verloren gaat',
    heldNote:
        'Het verschil toont hoeveel meer je account nu waard is dan een nieuw funded account.',
    noFigure: 'Nog niets om te tonen',
    noPlan: 'Nog geen plan',
    ownState: '{account}, waarde nu',
    plansLabel: 'Waarde van een poging per plan',
    realizedNote: 'Je eigen cijfer komt uit je kasboek.',
    valueFromState: 'Waarde nu',
};
