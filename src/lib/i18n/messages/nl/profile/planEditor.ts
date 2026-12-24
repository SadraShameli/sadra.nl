import { type profilePlanEditorMessages } from '~/lib/i18n/messages/en/profile/planEditor';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlanEditorMessages: Translated<
    typeof profilePlanEditorMessages
> = {
    activeNote: 'De checklist gebruikt dit plan.',
    addWindow: 'Venster toevoegen',
    clearAll: 'Alles wissen',
    confluences: 'Confluences',
    deleteWindow: '{label} verwijderen',
    endTime: 'Eindtijd',
    evalRisk: 'Eval-risico ($)',
    fundedRisk: 'Funded-risico ($)',
    knockouts: 'Knockoutregels',
    maxTrades: 'Max. trades / venster',
    minimumRewardRisk: 'Minimale R:R',
    name: 'Naam van het plan',
    namePlaceholder: 'Mijn tradingplan',
    nameTitle: 'Naam',
    newWindow: 'Nieuw venster',
    normalize: 'Normaliseren',
    reorderWindow: '{label} verplaatsen',
    requiredPdArrays: 'Vereiste PD arrays bij de SL',
    risk: 'Risico',
    saveFailed:
        'Het plan kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    selectAll: 'Alles selecteren',
    setup: 'Eisen aan de setup',
    startTime: 'Starttijd',
    weights: 'Gewichten voor de score',
    weightsOff: 'De gewichten moeten samen 100 zijn. Nu is dat {total}.',
    weightsSum: 'De gewichten moeten samen 100 zijn.',
    weightsTotal: 'Totaal {total} / 100',
    window: 'Venster',
    windowLabel: 'Label',
    windowName: 'Naam van het venster',
    windows: 'Macrovensters',
};
