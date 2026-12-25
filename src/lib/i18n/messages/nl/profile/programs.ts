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
    daysPerWeek: '{days} dagen per week',
    deleted: 'Programma verwijderd.',
    deleteDescription:
        'Je inschrijvingen voor dit programma worden ook verwijderd.',
    deleteTitle: '“{name}” verwijderen?',
    emptyDescription: 'Kopieer een programma om het aan te passen.',
    enrollments: {
        emptyDescription: 'Schrijf je in voor een programma om het te volgen.',
        noun: 'inschrijvingen',
        search: 'Inschrijvingen zoeken',
        title: 'Inschrijvingen',
    },
    frequency: 'Frequentie',
    name: 'Naam',
    noun: 'eigen programma’s',
    officialNoun: 'de ingebouwde programma’s',
    open: 'Openen',
    position: 'Positie',
    positionAt: 'Week {week}, dag {day}',
    program: 'Programma',
    search: 'Programma’s zoeken',
    started: 'Gestart',
    status: 'Status',
    structure: 'Opbouw',
    structureOf:
        '{weeks, plural, one {# week} other {# weken}}, {days, plural, one {# dag} other {# dagen}}',
    title: 'Eigen programma’s',
    unenroll: 'Uitschrijven',
    unenrollDescription:
        'Je voortgang in dit programma wordt verwijderd. Je trainingen blijven staan.',
    unenrolled: 'Uitgeschreven.',
    unenrollTitle: 'Uitschrijven?',
};
