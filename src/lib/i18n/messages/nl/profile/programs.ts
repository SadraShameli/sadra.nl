import { type profileProgramsMessages } from '~/lib/i18n/messages/en/profile/programs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileProgramsMessages: Translated<
    typeof profileProgramsMessages
> = {
    allCategories: 'Alle categorieën',
    allStatuses: 'Alle statussen',
    anyFrequency: 'Elke frequentie',
    category: 'Categorie',
    daysPerWeek: '{days}× / week',
    deleted: 'Eigen programma verwijderd',
    deleteDescription:
        'Je inschrijvingen voor dit programma worden ook verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    description:
        'Programma’s die je zelf hebt gemaakt. Je bouwt en bewerkt ze op de programmapagina.',
    emptyDescription:
        'Bouw er een op de programmapagina, of dupliceer een officieel programma om het aan te passen.',
    enrollments: {
        description: 'Programma’s die je nu volgt.',
        emptyDescription:
            'Schrijf je op de programmapagina in voor een programma.',
        noun: 'inschrijvingen',
        search: 'Inschrijvingen zoeken…',
        title: 'Inschrijvingen',
    },
    frequency: 'Frequentie',
    name: 'Naam',
    noun: 'eigen programma’s',
    open: 'Openen',
    position: 'Positie',
    positionAt: 'wk {week} · dag {day}',
    program: 'Programma',
    programsPage: 'Programmapagina',
    search: 'Programma’s zoeken…',
    started: 'Gestart',
    status: 'Status',
    structure: 'Opbouw',
    structureOf: '{days} ×/wk · {weeks} wk',
    title: 'Eigen programma’s',
    unenroll: 'Uitschrijven',
    unenrollDescription:
        'Je inschrijving wordt verwijderd. Eerdere trainingen blijven staan. Je kunt je altijd opnieuw inschrijven.',
    unenrolled: 'Uitgeschreven',
    unenrollTitle: 'Uitschrijven?',
};
