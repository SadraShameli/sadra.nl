import { type propOverviewConcentrationMessages } from '~/lib/i18n/messages/en/propOverview/concentration';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewConcentrationMessages: Translated<
    typeof propOverviewConcentrationMessages
> = {
    basis: 'Een funded account telt als op winst als de winst op het account boven nul ligt. Opneembaar is de ruimte boven de behouden cushion{cushion, select, none {} other { van {cushion}, het hoogste van {rule} en de behouden cushion in het regelboek, of de grotere persoonlijke behouden cushion van een account zelf,}} binnen de limieten van het plan voor een payout-aanvraag en na de ondergrens die een payout zou zetten, nooit het horizoncredit. Er wordt niet gekeken of een payout is toegestaan (kwalificerende dagen, de minimale winst, de dageneis voor de payout en je persoonlijke aanvraag) en de laatste snapshot van elk account wordt gebruikt, min de payouts die er daarna af zijn gegaan.',
    caveat: {
        both: '{firm}: {stale, plural, one {{stale, number} funded account heeft} other {{stale, number} funded accounts hebben}} een verouderde snapshot en {unreadable, plural, one {{unreadable, number} actief account kon} other {{unreadable, number} actieve accounts konden}} niet uit een snapshot worden gelezen, dus het opneembare bedrag kan verouderd zijn.',
        stale: '{firm}: {stale, plural, one {{stale, number} funded account heeft} other {{stale, number} funded accounts hebben}} een verouderde snapshot, dus het opneembare bedrag kan verouderd zijn.',
        unknownCushion: '{firm}: {note}.',
        unreadable:
            '{firm}: {unreadable, plural, one {{unreadable, number} actief account kon} other {{unreadable, number} actieve accounts konden}} niet uit een snapshot worden gelezen, dus het opneembare bedrag kan verouderd zijn.',
    },
    emptyTitle: 'Nog geen account bij een gemodelleerde firm',
    inProfit: '{count} van {total}',
    inProfitHeader: 'Funded accounts op winst',
    limits: {
        both: 'De concentratiemelding waarschuwt bij {count} funded accounts op winst bij één firm en bij {share} van je opneembare geld bij één firm.',
        count: 'De concentratiemelding waarschuwt bij {count} funded accounts op winst bij één firm.',
        off: 'De concentratiemelding staat uit: stel in het regelboek een limiet in om gewaarschuwd te worden.',
        share: 'De concentratiemelding waarschuwt bij {share} van je opneembare geld bij één firm.',
    },
    modeledFirmsOnly:
        'Alleen accounts bij firms die de engine modelleert tellen mee.',
    recentPayouts:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} in de laatste {days} dagen',
    recentPayoutsHeader: 'Recente payouts',
    sinceLive:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} {date, select, never {in totaal (geen overgang naar live vastgelegd)} other {sinds de laatste overgang naar live op {date}}}',
    sinceLiveHeader: 'Sinds de laatste overgang naar live',
    whereProfitSits:
        'Een firm die geen drempel publiceert om accounts live te zetten kan dat naar eigen inzicht toch doen, dus deze kaart toont waar je opneembare winst zit. Een firm met een geverifieerde gepubliceerde trigger wordt gevolgd op de kaart Afstand tot live en door de melding over de live-trigger.',
    withdrawable: 'Opneembaar boven de behouden cushion',
    withdrawableShare: 'Deel van je opneembare bedrag',
};
