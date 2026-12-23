import { type profilePlanEditorMessages } from '~/lib/i18n/messages/en/profile/planEditor';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlanEditorMessages: Translated<
    typeof profilePlanEditorMessages
> = {
    addWindow: 'Venster toevoegen',
    clearAll: 'Alles wissen',
    confluences: 'Confluences',
    drag: 'Slepen om de volgorde te wijzigen',
    endTime: 'Eindtijd',
    evalRisk: 'Eval-risico ($)',
    fundedRisk: 'Funded-risico ($)',
    knockouts: 'Knock-outregels',
    maxTrades: 'Max. trades / venster',
    minimumRewardRisk: 'Minimale R:R',
    name: 'Naam van het plan',
    namePlaceholder: 'Mijn tradingplan',
    newWindow: 'Nieuw venster',
    normalize: 'Normaliseren',
    requiredPdArrays: 'Vereiste PD arrays bij de SL',
    risk: 'Risico',
    selectAll: 'Alles selecteren',
    setup: 'Eisen aan de setup',
    startTime: 'Starttijd',
    weights: 'Gewichten voor de score',
    weightsOff: 'De gewichten moeten samen 100 zijn. Nu is dat {total}.',
    weightsSum: 'De gewichten moeten samen 100 zijn.',
    weightsTotal: 'Totaal {total} / 100',
    windowLabel: 'Label',
    windows: 'Macrotijdvensters',
};
