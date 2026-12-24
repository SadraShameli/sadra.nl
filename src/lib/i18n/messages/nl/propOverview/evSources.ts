import { type propOverviewEvSourcesMessages } from '~/lib/i18n/messages/en/propOverview/evSources';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewEvSourcesMessages: Translated<
    typeof propOverviewEvSourcesMessages
> = {
    accountsLabel: 'Waarde in funded voortgang per account',
    assumptionsLabel:
        'Aannames over de overgang naar live en payouttriggers achter de waarden',
    conversion:
        'De conversie-EV per poging is de kans om te slagen maal de waarde van een vers funded account, min de kosten per poging. De kosten per poging volgen de enige definitie van de engine: alle kosten per poging, inclusief de activatiekosten bij slagen. Het cijfer is per poging, houdt geen rekening met tijd en is niet het doel waarop wordt gerangschikt: het verwachte netto per plek per maand blijft het belangrijkste cijfer.',
    conversionModeled: 'Conversie-EV per poging (gemodelleerd)',
    conversionRealized: 'Conversie-EV per poging (gerealiseerd)',
    freshEval: '{plan}, waarde van een verse eval',
    freshFunded: '{plan}, waarde van een vers funded account',
    freshFundedValue: 'Waarde van een vers funded account',
    fundedAccount: 'Funded account',
    held: 'Waarde in funded voortgang ({label})',
    heldLabel: 'payoutgeld dat op het spel staat',
    heldNote:
        'De waarde in funded voortgang is per funded account de waarde vanaf de eigen stand min de waarde van een vers funded account, beide zonder credit (geen credit aan het einde van de horizon): het payoutgeld dat in dat account op het spel staat vergeleken met het vervangen door een vers funded account.',
    noFigure: 'Nog geen EV-cijfer om te tonen',
    noPlan: 'Je hebt nog geen plan',
    ownState: '{account}, waarde vanaf de eigen stand',
    plansLabel: 'Conversie-EV per poging per plan',
    realizedNote:
        'De gerealiseerde conversie-EV komt uit je eigen kasboek en staat naast de gemodelleerde; de twee worden niet samengevoegd.',
    valueFromState: 'Waarde vanaf de eigen stand',
};
