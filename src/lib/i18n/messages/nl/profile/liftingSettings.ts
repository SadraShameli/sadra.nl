import { type profileLiftingSettingsMessages } from '~/lib/i18n/messages/en/profile/liftingSettings';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileLiftingSettingsMessages: Translated<
    typeof profileLiftingSettingsMessages
> = {
    add: 'Toevoegen',
    addPlate: 'Schijf toevoegen',
    availablePlates: 'Beschikbare schijven ({unit}, opties per kant)',
    barAndPlates: 'Stang en schijven',
    barWeight: 'Gewicht van de stang ({unit})',
    defaultRest: 'Standaardrust (seconden)',
    description:
        'Eenheden, stang en schijven, en de standaardrust voor alle lifting-tools.',
    distance: 'Afstand',
    length: 'Lengte',
    plateWeight: 'Gewicht van de schijf ({unit})',
    removePlate: 'Schijf van {weight} {unit} verwijderen',
    restAndWeek: 'Rust en week',
    saved: 'Instellingen opgeslagen',
    title: 'Instellingen',
    units: 'Eenheden',
    weekStart: 'Week begint op',
    weekStarts: {
        mon: 'Maandag',
        sun: 'Zondag',
    },
    weight: 'Gewicht',
};
