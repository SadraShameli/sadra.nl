import { type profilePlansMessages } from '~/lib/i18n/messages/en/profile/plans';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfilePlansMessages: Translated<
    typeof profilePlansMessages
> = {
    activate: 'Activeren',
    active: 'Actief',
    checklist: 'Checklist doorlopen',
    create: 'Aanmaken',
    creating: 'Aanmaken…',
    deleteDescription:
        'Opgeslagen beoordelingen met dit plan houden de instellingen van toen. Alleen het plan zelf wordt verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    drag: 'Slepen om de volgorde te wijzigen',
    duplicate: 'Dupliceren',
    editing: 'Aan het bewerken',
    failures: {
        plan_last_remaining: 'Je moet minstens één tradingplan houden.',
        plan_name_required: 'Geef het plan een naam.',
        plan_not_found: 'Plan niet gevonden.',
    },
    name: 'Naam',
    namePlaceholder: 'Funded plan',
    new: 'Nieuw plan',
    newDescription:
        'Begint met de standaardinstellingen; daarna kun je die aanpassen.',
    newTitle: 'Nieuw tradingplan',
    successes: {
        plan_activated: 'Ander plan geactiveerd.',
        plan_cloned: 'Plan gedupliceerd.',
        plan_created: 'Plan aangemaakt.',
        plan_deleted: 'Plan verwijderd.',
        plan_saved: 'Plan opgeslagen.',
    },
    title: 'Je tradingplannen',
    updated: 'Bijgewerkt op {time}',
};
