import { type propOverviewEvSourcesMessages } from '~/lib/i18n/messages/en/propOverview/evSources';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewEvSourcesMessages: Translated<
    typeof propOverviewEvSourcesMessages
> = {
    accountsLabel: 'Waarde van je funded accounts',
    assumptionsLabel: 'Hoe dit is berekend',
    conversion:
        'De kans om de eval te halen keer de waarde van een nieuw funded account, min de kosten. Dit telt de accounts mee die je na een verlies koopt; “Verwacht per poging” bij Kosten niet.',
    conversionModeled: 'Waarde per poging, met vervanging',
    conversionRealized: 'Eigen resultaat per poging',
    freshEval: '{plan}, waarde van een nieuwe eval',
    freshFunded: '{plan}, waarde van een nieuw funded account',
    freshFundedValue:
        'Waarde van een nieuw funded account, vervangen na verlies',
    fundedAccount: 'Funded account',
    held: 'Vergeleken met een nieuw account',
    heldLabel: 'wat je kwijt bent als het account verloren gaat',
    heldNote:
        'Een min betekent dat een nieuw funded account meer waard is dan het jouwe nu.',
    noFigure: 'Nog niets om te tonen',
    noPlan: 'Nog geen plan',
    ownState: '{account}, waarde nu',
    plansLabel: 'Waarde van een poging per plan',
    realizedNote: 'Je eigen cijfer komt uit je kasboek.',
    valueFromState: 'Waarde nu',
};
