import { type profileLiftingSettingsMessages } from '~/lib/i18n/messages/en/profile/liftingSettings';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileLiftingSettingsMessages: Translated<
    typeof profileLiftingSettingsMessages
> = {
    add: 'Toevoegen',
    addPlate: 'Schijf toevoegen ({unit})',
    barAndPlates: 'Stang en schijven',
    barWeight: 'Gewicht van de stang ({unit})',
    defaultRest: 'Standaardrust (seconden)',
    distance: 'Afstand',
    length: 'Lengte',
    platesPerSide: 'Schijven per kant ({unit})',
    removePlate: 'Schijf van {weight} {unit} verwijderen',
    restAndWeek: 'Rust en week',
    saved: 'Instellingen opgeslagen',
    units: 'Eenheden',
    weekStart: 'Week begint op',
    weekStarts: {
        mon: 'Maandag',
        sun: 'Zondag',
    },
    weight: 'Gewicht',
};
