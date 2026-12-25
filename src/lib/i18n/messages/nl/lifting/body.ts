import { type liftingBodyMessages } from '~/lib/i18n/messages/en/lifting/body';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingBodyMessages: Translated<typeof liftingBodyMessages> =
    {
        add: 'Meting toevoegen',
        change: 'Verschil in 30 dagen',
        changeFrom: 'Vanaf {weight} op {date}',
        changeMissing:
            'Hiervoor is een gewicht nodig van minstens 30 dagen voor het laatste.',
        chooseKind: 'Kies een soort',
        deleteDescription: 'Dit kun je niet ongedaan maken.',
        deleteTitle: '“{measurement}” van {date} verwijderen?',
        emptyDescription:
            'Voeg je eerste meting toe om die in de tijd te volgen.',
        emptyTitle: 'Nog geen metingen',
        latestBodyfat: 'Laatste vetpercentage',
        latestWaist: 'Laatste taille',
        latestWeight: 'Laatste gewicht',
        logged: 'Datum',
        measurements: 'Metingen',
        notes: 'Notities',
        notesPlaceholder: 'Bijvoorbeeld: ’s ochtends gemeten',
        noun: 'metingen',
        saved: 'Meting toegevoegd.',
        search: 'Metingen zoeken',
        trend: 'Trend',
        trendMeasurement: 'Meting',
        value: 'Waarde',
        valueIn: 'Waarde ({unit})',
    };
