import { type liftingBodyMessages } from '~/lib/i18n/messages/en/lifting/body';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingBodyMessages: Translated<typeof liftingBodyMessages> =
    {
        add: 'Meting toevoegen',
        allUnits: 'Alle eenheden',
        deleteDescription:
            '{measurement} wordt uit je geschiedenis verwijderd.',
        deleteTitle: 'Meting verwijderen?',
        deltaCaption: 'Vergeleken met 30 dagen geleden',
        deltaMissing:
            'Hiervoor is een gewicht nodig van minstens 30 dagen voor het laatste.',
        emptyDescription:
            'Voeg je eerste meting toe om je geschiedenis te beginnen.',
        emptyTitle: 'Nog geen metingen',
        entries: 'Metingen',
        history: 'Geschiedenis',
        latestBodyfat: 'Laatste vetpercentage',
        latestWeight: 'Laatste gewicht',
        logged: 'Datum',
        loggedDate: 'Elke datum',
        notes: 'Notities',
        notesOptional: 'Notities (optioneel)',
        notesPlaceholder: 'Bijvoorbeeld: ’s ochtends gemeten',
        noun: 'metingen',
        saved: 'Meting toegevoegd.',
        trend: 'Trend',
        trendEmptyDescription: 'Voeg een meting toe om de trend te zien.',
        trendMeasurement: 'Meting',
        unit: 'Eenheid',
        value: 'Waarde',
        weightDelta: 'Gewicht, 30 dagen',
        when: 'Wanneer',
    };
