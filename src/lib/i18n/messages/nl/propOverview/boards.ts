import { type propOverviewBoardsMessages } from '~/lib/i18n/messages/en/propOverview/boards';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewBoardsMessages: Translated<
    typeof propOverviewBoardsMessages
> = {
    cushion: {
        basis: {
            eval: 'Eval',
            funded: 'Funded',
            live: 'Live',
        },
        disclosure:
            'Accounts staan binnen hun eigen fase op volgorde van cushion in risico-eenheden, het dichtst bij de ondergrens eerst, omdat elke fase een eigen risico-eenheid heeft: het gedocumenteerde funded risico, je persoonlijke maximale risico per trade als dat lager is, de drawdown van de eval bij een eval, of de behouden cushion voor live.',
        emptyDescription:
            'Het bord zet de accounts van elke fase op volgorde van hoe dicht elk saldo bij zijn ondergrens ligt.',
        emptyTitle: 'Vul saldo’s in om het cushionbord te zien',
        floor: 'Ondergrens',
        rank: 'Positie',
        ratio: '{ratio} x {amount} {basis, select, eval {drawdown van de eval} funded {gedocumenteerd funded risico} live {behouden cushion voor live} other {persoonlijk maximaal risico per trade}}',
        ratioHeader: 'Cushion in risico-eenheden',
    },
    readiness: {
        blocked: 'Geblokkeerd',
        blockedBy: 'Geblokkeerd: {reason}',
        blockedUntil: 'Geblokkeerd: {reason}; {wait}',
        disclosure:
            'Beschikbaar betekent dat je de gedocumenteerde aanvraag nu kunt doen: het bedrag is wat je binnen de regels kunt opnemen bij de werkelijke aanvraag (nooit onder het minimum van de firm), en het netto is na de winstverdeling van de firm. Geblokkeerd toont de eis die tegenhoudt en wat hem opheft.',
        eligible: 'Beschikbaar',
        emptyTitle: 'Nog geen funded account om te controleren',
        enterBalancesTitle: 'Vul saldo’s in om de payoutgereedheid te zien',
        firmMinimum:
            'Het minimum van de firm van {minimum} ligt boven je aanvraag van {request}.',
        liveTriggersNotChecked:
            'Live-triggers niet gecontroleerd: niet alle regels van deze firm om een account live te zetten zijn hier geverifieerd, of het aantal payouts over de hele firm is onbekend, dus dit kan een payout zijn waarna de firm het account live zet.',
        netAfterSplit: 'Netto na winstverdeling',
        newerPayouts:
            'Na het laatste saldo {count, plural, one {is een payout van {amount}} other {zijn {count, number, ::group-off} payouts van samen {amount}}} {outcome, select, paid {uitbetaald} paidOrRequested {uitbetaald of aangevraagd} other {aangevraagd}}.',
        notFunded:
            '{count, plural, one {{count, number} account is niet funded en heeft dus geen payoutgereedheid.} other {{count, number} accounts zijn niet funded en hebben dus geen payoutgereedheid.}}',
        ready: 'Nu klaar',
        requested: 'Opneembaar binnen de regels bij de aanvraag',
        status: 'Status',
        unlock: 'Wat het opheft',
    },
};
