import { type profileLiftingSettingsMessages } from '~/lib/i18n/messages/en/profile/liftingSettings';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileLiftingSettingsMessages: Translated<
    typeof profileLiftingSettingsMessages
> = {
    add: 'Schijf toevoegen',
    addPlate: 'Gewicht van de schijf ({unit})',
    barAndPlates: 'Stang en schijven',
    barWeight: 'Gewicht van de stang ({unit})',
    defaultRest: 'Standaardrust (seconden)',
    distance: 'Afstand',
    length: 'Lengte',
    platesMissing: 'Voeg minstens één schijf toe.',
    platesPerSide: 'Schijven per kant ({unit})',
    removePlate: 'Schijf van {weight} {unit} verwijderen',
    restAndWeek: 'Rust en week',
    saved: 'Instellingen opgeslagen.',
    units: 'Eenheden',
    weekStart: 'Week begint op',
    weekStarts: {
        mon: 'Maandag',
        sun: 'Zondag',
    },
    weight: 'Gewicht',
};
