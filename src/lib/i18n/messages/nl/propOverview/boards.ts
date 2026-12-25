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
            'Accounts die het dichtst bij de drawdownlimiet zitten staan bovenaan, per fase. Het getal toont hoeveel verliezen het account overleeft.',
        emptyDescription:
            'Je ziet hier welke accounts het dichtst bij verlies zijn.',
        emptyTitle: 'Vul eerst saldo’s in',
        floor: 'Drawdownlimiet',
        rank: 'Plaats',
        ratio: '{ratio} × {amount} {basis, select, eval {(evaldrawdown)} funded {(funded risico)} live {(buffer voor live)} other {(je eigen risico per trade)}}',
        ratioHeader: 'Verliezen die het overleeft',
    },
    readiness: {
        blocked: 'Nog niet',
        disclosure:
            'Wat je nu kunt aanvragen, en wat je na de winstverdeling ontvangt.',
        eligible: 'Klaar',
        emptyTitle: 'Nog geen funded accounts',
        enterBalancesTitle: 'Vul eerst saldo’s in',
        firmMinimum:
            'Het minimum van de firm is {minimum}, meer dan jouw {request}.',
        liveTriggersNotChecked:
            'Controleer bij de firm of deze payout het account live zet.',
        netAfterSplit: 'Je ontvangt',
        newerPayouts:
            'Na het laatste saldo {count, plural, one {is een payout van {amount}} other {zijn {count, number, ::group-off} payouts van samen {amount}}} {outcome, select, paid {uitbetaald} paidOrRequested {uitbetaald of aangevraagd} other {aangevraagd}}.',
        notFunded:
            '{count, plural, one {{count, number} account is niet funded en heeft dus geen payouts.} other {{count, number} accounts zijn niet funded en hebben dus geen payouts.}}',
        ready: 'Nu klaar',
        requested: 'Je kunt aanvragen',
        status: 'Status',
        unlock: 'Wat nog nodig is',
    },
};
