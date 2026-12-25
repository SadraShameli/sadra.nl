import { type lifetimeCapMessages } from '~/lib/i18n/messages/en/propAccounts/lifetimeCap';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLifetimeCapMessages: Translated<typeof lifetimeCapMessages> =
    {
        excluded: {
            afterMovedLive:
                'niet geteld: {amount} van {count, plural, one {{count, number} live account} other {{count, number} live accounts}}',
            ledgerOnly:
                'niet geteld: {amount} van {count, plural, one {{count, number} account} other {{count, number} accounts}} zonder plan',
            staleRequests:
                'niet geteld: {amount} aangevraagd op {count, plural, one {{count, number} gearchiveerd account} other {{count, number} gearchiveerde accounts}}',
            unidentified:
                'niet geteld: {count, plural, one {{count, number} account} other {{count, number} accounts}} met een onbekend plan',
            unreadableArchived:
                'niet geteld: {count, plural, one {{count, number} gearchiveerd account dat} other {{count, number} gearchiveerde accounts die}} niet te lezen {count, plural, one {is} other {zijn}}',
        },
        grossCounted:
            '{count, plural, one {{count, number} payout} other {{count, number} payouts}} bruto geteld',
        maybeReached:
            'Je hebt de limiet misschien bereikt: {received} van {cap} {accounts, plural, one {op dit account} other {op je {accounts, number} accounts met dit plan}}, met {counted}',
        near: 'Nog {left} van de {cap} die dit plan in totaal uitbetaalt. Je ontving {received} {accounts, plural, one {op dit account} other {op {accounts, number} accounts}}{requested, select, none {} other { en vroeg {requested} aan}}{counted, select, none {} other {, met {counted}}}',
        nextPayoutReaches:
            'de volgende payout bereikt die: van {request} ontvang je {net}',
        nextPayoutReachesAtMinimum:
            'de volgende payout bereikt die: {request} wordt het minimum van {minimum}, waarvan je {net} ontvangt',
        noFurtherPayout: 'er past geen payout meer',
        outcome: {
            perAccount: 'winst daarboven kun je verliezen',
            pooled: 'winst daarboven kun je verliezen, en de calculator telt per account',
        },
        pool: {
            perAccount: 'de limiet geldt per account',
            perUser: 'de limiet geldt voor al je accounts met dit plan samen',
            unconfirmed:
                'de firm zegt niet of de limiet per account geldt of voor al je accounts',
        },
        reached:
            'Je hebt de limiet bereikt: {received} van de {cap} die dit plan uitbetaalt {accounts, plural, one {op dit account} other {op je {accounts, number} accounts}}{uncounted, select, none {} other {, zonder {uncounted}}}',
        requestedReach: 'de payouts die je hebt aangevraagd bereiken de limiet',
        staleRequests:
            '{amount} staat nog open op {count, plural, one {{count, number} gearchiveerd account} other {{count, number} gearchiveerde accounts}}. Markeer het als uitbetaald of afgewezen',
        unconfirmed: {
            movedLive:
                'de payouts van {count, plural, one {{count, number} account dat naar live is gegaan} other {{count, number} accounts die naar live zijn gegaan}}',
            movedLiveInFull:
                'alle payouts van {count, plural, one {{count, number} account dat live ging} other {{count, number} accounts die live gingen}}, ook die van na het live gaan',
            undated:
                '{count, plural, one {{count, number} payout} other {{count, number} payouts}} met een verkeerde datum',
            unresolvedPlan:
                'de payouts van {count, plural, one {{count, number} account} other {{count, number} accounts}} met een onbekend plan',
        },
        warningOnly: 'dit is niet zeker',
    };
