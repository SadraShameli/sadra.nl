import { type liftingBodyMessages } from '~/lib/i18n/messages/en/lifting/body';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingBodyMessages: Translated<typeof liftingBodyMessages> =
    {
        add: 'Meting toevoegen',
        allUnits: 'Alle eenheden',
        deleteDescription:
            '{measurement} wordt uit je geschiedenis verwijderd.',
        deleteTitle: 'Meting verwijderen?',
        deltaCaption: 't.o.v. 30 dagen geleden',
        deltaMissing:
            'Hiervoor is een gewicht nodig dat minstens 30 dagen voor het laatste is gelogd.',
        emptyDescription:
            'Log hierboven je eerste meting om je geschiedenis te beginnen.',
        emptyTitle: 'Nog geen metingen',
        entries: 'Metingen',
        history: 'Geschiedenis',
        latestBodyfat: 'Laatste vetpercentage',
        latestWeight: 'Laatste gewicht',
        logged: 'Gelogd',
        loggedDate: 'Datum van loggen',
        notes: 'Notities',
        notesOptional: 'Notities (optioneel)',
        notesPlaceholder: 'Iets bijzonders aan deze meting…',
        noun: 'metingen',
        saved: 'Meting opgeslagen',
        trend: 'Trend',
        trendEmptyDescription: 'Log een meting om de trendgrafiek te zien.',
        trendMeasurement: 'Meting in de trend',
        unit: 'Eenheid',
        value: 'Waarde',
        weightDelta: 'Gewicht 30 dagen',
        when: 'Wanneer',
    };
