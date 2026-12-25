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
            'Per fase staan de accounts die het dichtst bij de drawdownlimiet zitten bovenaan. “Verliezende trades over” is het aantal verliezende trades op rij waarna het account verloren is, met de risico’s en de trades per dag uit je regelboek.',
        emptyDescription:
            'Je ziet hier welke accounts het dichtst bij verlies zijn.',
        emptyTitle: 'Vul eerst saldo’s in',
        floor: 'Drawdownlimiet',
        lossesLeft: 'Verliezende trades over',
        lossesUnknown:
            'Je regelboek heeft geen risico per trade voor dit account.',
    },
    readiness: {
        disclosure:
            'Wat je nu kunt aanvragen, en wat je na de winstverdeling ontvangt.',
        emptyTitle: 'Nog geen funded accounts',
        enterBalancesTitle: 'Vul eerst saldo’s in',
        firmMinimum:
            'Het minimum van de firm is {minimum}, meer dan jouw {request}.',
        live: '{count, plural, one {{accounts} is live en staat niet in deze tabel. Je krijgt een melding als het kan uitbetalen.} other {{accounts} zijn live en staan niet in deze tabel. Je krijgt een melding als ze kunnen uitbetalen.}}',
        liveRulesUnknown:
            '{count, plural, one {{accounts} is live en staat niet in deze tabel. De liveregels van dit plan zijn hier niet bekend, dus je krijgt geen melding.} other {{accounts} zijn live en staan niet in deze tabel. De liveregels van deze plannen zijn hier niet bekend, dus je krijgt geen melding.}}',
        liveTriggersNotChecked:
            'Controleer bij de firm of deze payout het account live zet.',
        netAfterSplit: 'Je ontvangt',
        newerPayouts:
            'Na het laatste saldo {count, plural, one {is een payout van {amount}} other {zijn {count, number, ::group-off} payouts van samen {amount}}} {outcome, select, paid {uitbetaald} paidOrRequested {uitbetaald of aangevraagd} other {aangevraagd}}.',
        notFunded:
            '{count, plural, one {{count, number} account is niet funded en heeft dus geen payouts.} other {{count, number} accounts zijn niet funded en hebben dus geen payouts.}}',
        ready: 'Nu klaar',
        requested: 'Je kunt aanvragen',
        unlock: 'Wat nog nodig is',
    },
};
