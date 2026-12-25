import { type profilePlanEditorMessages } from '~/lib/i18n/messages/en/profile/planEditor';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlanEditorMessages: Translated<
    typeof profilePlanEditorMessages
> = {
    activeNote: 'De checklist gebruikt dit plan.',
    addWindow: 'Venster toevoegen',
    clearAll: 'Keuze wissen',
    confluences: 'Redenen voor de trade',
    deleteWindow: '{label} verwijderen',
    endTime: 'Eindtijd',
    evalRisk: 'Risico eval ($)',
    fundedRisk: 'Risico funded ($)',
    knockouts: 'Redenen om niet te traden',
    maxTrades: 'Trades per venster, hoogstens',
    minimumRewardRisk: 'Minimale opbrengst/risico',
    name: 'Naam van het plan',
    namePlaceholder: 'Mijn tradingplan',
    nameTitle: 'Naam',
    newWindow: 'Venster toevoegen',
    normalize: 'Op 100 brengen',
    reorderWindow: '{label} verplaatsen',
    requiredPdArrays: 'Prijszones die bij de stop nodig zijn',
    risk: 'Risico',
    saveFailed:
        'Het plan kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    selectAll: 'Alles selecteren',
    setup: 'Wat de setup nodig heeft',
    startTime: 'Starttijd',
    weights: 'Gewichten voor de score',
    weightsOff: 'De gewichten moeten samen 100 zijn. Nu is dat {total}.',
    weightsSum: 'De gewichten moeten samen 100 zijn.',
    weightsTotal: 'Totaal {total}/100',
    window: 'Venster',
    windowLabel: 'Naam',
    windowName: 'Naam van het venster',
    windows: 'Handelstijden',
};
