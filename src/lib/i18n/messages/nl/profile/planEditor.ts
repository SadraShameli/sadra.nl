import { type profilePlanEditorMessages } from '~/lib/i18n/messages/en/profile/planEditor';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlanEditorMessages: Translated<
    typeof profilePlanEditorMessages
> = {
    activeNote: 'De checklist gebruikt dit plan.',
    addWindow: 'Tijdvak toevoegen',
    clearAll: 'Keuze wissen',
    confluences: 'Redenen voor de trade',
    deleteWindow: '{label} verwijderen',
    endTime: 'Eindtijd',
    evalRisk: 'Risico eval ($)',
    fundedRisk: 'Risico funded ($)',
    inactiveNote: 'De checklist gebruikt dit plan nu niet.',
    knockouts: 'Redenen om niet te traden',
    maxTrades: 'Trades per tijdvak, hoogstens',
    minimumRewardRisk: 'Minimale opbrengst/risico',
    name: 'Naam van het plan',
    namePlaceholder: 'Mijn tradingplan',
    newWindow: 'Nieuw tijdvak',
    normalize: 'Verdeel tot 100',
    reorderWindow: '{label} verplaatsen',
    requiredPdArrays: 'Prijszones die bij de stop nodig zijn',
    risk: 'Risico',
    saveFailed:
        'Het plan kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    selectAll: 'Alles selecteren',
    setup: 'Wat de setup nodig heeft',
    starterNote: 'Een startplan met standaardregels. Vul je eigen regels in.',
    startTime: 'Starttijd',
    unnamedWindow: 'Tijdvak',
    weights: 'Gewichten voor de score',
    weightsOff: 'De gewichten moeten samen 100 zijn. Nu is dat {total}.',
    weightsSum: 'De gewichten moeten samen 100 zijn.',
    weightsTotal: 'Totaal {total}/100',
    windowLabel: 'Naam',
    windowName: 'Naam van het tijdvak',
    windows: 'Handelstijden',
    windowsNote: 'Tijden in New York (ET).',
};
