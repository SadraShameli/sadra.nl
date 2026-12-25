import { type profilePlansMessages } from '~/lib/i18n/messages/en/profile/plans';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlansMessages: Translated<
    typeof profilePlansMessages
> = {
    actions: 'Acties',
    activate: 'Activeren',
    active: 'Actief',
    allPlans: 'Alle plannen',
    checklist: 'Checklist starten',
    creating: 'Toevoegen…',
    deleteDescription:
        'Opgeslagen beoordelingen houden de instellingen van toen.',
    deleteTitle: '“{name}” verwijderen?',
    duplicate: 'Dupliceren',
    edit: 'Bewerken',
    failures: {
        plan_last_remaining: 'Je moet minstens één tradingplan houden.',
        plan_name_required: 'Vul een naam voor het plan in.',
        plan_not_found: 'Plan niet gevonden.',
    },
    name: 'Naam',
    namePlaceholder: 'Bijvoorbeeld: Funded plan',
    new: 'Plan toevoegen',
    newDescription:
        'Het begint met de standaardinstellingen. Die kun je daarna aanpassen.',
    order: 'Volgorde',
    plan: 'Plan',
    reorder: '{name} verplaatsen',
    requestFailures: {
        activate: 'Het plan kon niet worden geactiveerd.',
        create: 'Het plan kon niet worden aangemaakt.',
        delete: 'Het plan kon niet worden verwijderd.',
        duplicate: 'Het plan kon niet worden gedupliceerd.',
        reorder:
            'De nieuwe volgorde van de plannen kon niet worden opgeslagen.',
    },
    starterAction: 'Plan nakijken',
    starterDetail:
        'Open het en vul je eigen regels in voordat je de checklist gebruikt.',
    starterTitle: '“{name}” is een startplan met standaardregels',
    status: 'Status',
    successes: {
        plan_activated: 'Plan geactiveerd.',
        plan_cloned: 'Plan gedupliceerd.',
        plan_created: 'Plan toegevoegd.',
        plan_deleted: 'Plan verwijderd.',
        plan_saved: 'Plan opgeslagen.',
    },
    updated: 'Bijgewerkt',
};
