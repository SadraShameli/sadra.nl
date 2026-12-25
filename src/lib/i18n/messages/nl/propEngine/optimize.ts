import { type propEngineOptimizeMessages } from '~/lib/i18n/messages/en/propEngine/optimize';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineOptimizeMessages: Translated<
    typeof propEngineOptimizeMessages
> = {
    candidateLabel: {
        flat: 'Vast $ {dollars}',
        flatPlaced: 'Vast $ {dollars} ({placement})',
        ladder: 'Ladder {rungs}',
        ladderPlaced: 'Ladder {rungs} ({placement})',
        percent: '{percent}% van de buffer',
        placementCapped: '{placement}, hoogstens {capped} aan het begin',
    },
    note: {
        belowOneContract:
            'minder dan één {symbol}-contract met een stop van {stop} punten ({contractRisk})',
        collapsedFlats:
            '{amounts} zijn allemaal {placement}, dus ze tellen als één',
        flatsLeftOut: '{amounts} weggelaten: {reason}',
        ladderRungsBelowOneContract:
            '{amounts} {reason}. Neem meer risico, een microcontract of een stop dichterbij.',
        placement:
            'Risico’s zijn naar beneden afgerond op hele {symbol}-contracten met een stop van {stop} punten',
    },
    rowHeader: {
        bustWhenFunded: 'Verloren in funded',
        fundedPolicy: 'Risico per trade',
        horizonCredit: 'Nog open aan het einde',
        monthlyExCredit: 'Netto zonder open payouts',
        monthlyNet: 'Netto per maand',
        perCycleNet: 'Netto per cyclus',
        survivors: 'Kans funded blijven',
    },
    sortDescription: {
        cycle: 'Gesorteerd op netto per cyclus: tot {evalDays} evaldagen en {fundedDays} funded dagen.',
        monthly:
            'Gesorteerd op netto per maand voor {slots}, als je na elk account een nieuw koopt ({fundedDays} funded dagen, {rebuyLagDays} dagen ertussen, {monthDays} handelsdagen per maand).',
        oneSlot: 'één account',
        slots: '{count} gekopieerde accounts samen',
    },
    survivors:
        '“Kans funded blijven” is het aantal van de {trials} simulaties dat de eval haalt en het account houdt. Bij weinig kan het resultaat geluk zijn.',
};
