import { type profileProgramsMessages } from '~/lib/i18n/messages/en/profile/programs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileProgramsMessages: Translated<
    typeof profileProgramsMessages
> = {
    allCategories: 'Alle categorieën',
    allStatuses: 'Alle statussen',
    anyFrequency: 'Elke frequentie',
    browse: 'Programma’s bekijken',
    category: 'Categorie',
    daysPerWeek: '{days}× / week',
    deleted: 'Eigen programma verwijderd',
    deleteDescription:
        'Je inschrijvingen voor dit programma worden ook verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    emptyDescription:
        'Bouw er een op de programmapagina, of dupliceer een officieel programma om het aan te passen.',
    enrollments: {
        emptyDescription:
            'Schrijf je op de programmapagina in voor een programma.',
        noun: 'inschrijvingen',
        search: 'Inschrijvingen zoeken…',
        title: 'Inschrijvingen',
    },
    frequency: 'Frequentie',
    name: 'Naam',
    noun: 'eigen programma’s',
    officialNoun: 'de officiële programma’s',
    open: 'Openen',
    position: 'Positie',
    positionAt: 'Week {week}, dag {day}',
    program: 'Programma',
    search: 'Programma’s zoeken…',
    started: 'Gestart',
    status: 'Status',
    structure: 'Opbouw',
    structureOf:
        '{weeks, plural, one {# week} other {# weken}}, {days, plural, one {# dag} other {# dagen}}',
    title: 'Eigen programma’s',
    unenroll: 'Uitschrijven',
    unenrollDescription:
        'Je inschrijving wordt verwijderd. Eerdere trainingen blijven staan. Je kunt je altijd opnieuw inschrijven.',
    unenrolled: 'Uitgeschreven',
    unenrollTitle: 'Uitschrijven?',
};
