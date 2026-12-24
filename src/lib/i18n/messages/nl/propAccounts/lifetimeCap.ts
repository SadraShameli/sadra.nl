import { type lifetimeCapMessages } from '~/lib/i18n/messages/en/propAccounts/lifetimeCap';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLifetimeCapMessages: Translated<typeof lifetimeCapMessages> =
    {
        excluded: {
            afterMovedLive:
                'niet meegeteld: {amount} uitbetaald op {count, plural, one {{count, number} account} other {{count, number} accounts}} na de overgang naar live, want de limiet telt alleen sim-funded payouts',
            ledgerOnly:
                'niet meegeteld: {amount} uitbetaald op {count, plural, one {{count, number} kasboekaccount} other {{count, number} kasboekaccounts}} bij deze firm die mogelijk bij dit plan {count, plural, one {hoort} other {horen}}',
            staleRequests:
                'niet meegeteld: {amount} aangevraagd op {count, plural, one {{count, number} gearchiveerd account} other {{count, number} gearchiveerde accounts}} en nooit als uitbetaald of afgewezen gemarkeerd',
            unidentified:
                'niet meegeteld: {count, plural, one {{count, number} account} other {{count, number} accounts}} bij deze firm waarvan het plan niet kon worden herkend',
            unreadableArchived:
                'niet meegeteld: {count, plural, one {{count, number} gearchiveerd account} other {{count, number} gearchiveerde accounts}} waarvan de opgeslagen gegevens niet konden worden gelezen',
        },
        grossCounted:
            '{count, plural, one {{count, number} uitbetaalde payout} other {{count, number} uitbetaalde payouts}} tegen het brutobedrag omdat er geen nettobedrag is vastgelegd',
        maybeReached:
            '{received} ontvangen van de {cap} die het plan in totaal aan payouts toestaat, {accounts, plural, one {op dit account} other {over je {accounts, number} accounts met dit plan}}, inclusief {counted}, dus de limiet kan al bereikt zijn',
        near: '{received} ontvangen van de {cap} die het plan in totaal aan payouts toestaat, {accounts, plural, one {op dit account} other {over je {accounts, number} accounts met dit plan}}{requested, select, none {} other {, plus {requested} aangevraagd en nog niet uitbetaald}}{counted, select, none {} other {, inclusief {counted}}}, nog {left} over',
        nextPayoutReaches:
            'de volgende payout zou de limiet bereiken: je aanvraag van {request} uit je regelboek levert na de winstverdeling {net} op (de standaarddrempel is één volgende payout)',
        nextPayoutReachesAtMinimum:
            'de volgende payout zou de limiet bereiken: je aanvraag van {request} uit je regelboek, verhoogd naar het minimum van {minimum} van het plan, levert na de winstverdeling {net} op (de standaarddrempel is één volgende payout)',
        noFurtherPayout: 'er past geen payout meer onder de limiet',
        outcome: {
            perAccount:
                'de berekening behandelt de limiet als een harde stop en winst daarboven kan vervallen (controleer de regels van de firm voor dit plan)',
            pooled: 'winst boven de limiet kan vervallen (controleer de regels van de firm voor dit plan) en de projecties van de calculator passen de limiet per account toe, dus ze stoppen niet bij dit gezamenlijke totaal',
        },
        pool: {
            perAccount:
                'de limiet geldt voor elk account apart, dus er wordt geen ander account meegeteld',
            perUser:
                'de firm geeft deze limiet per gebruiker op; deze melding gaat ervan uit dat het alleen om je accounts met dit plan gaat, omdat de bron niet zegt of andere plannen bij de firm meetellen, en telt daarom je funded, naar live overgegane en gearchiveerde accounts met dit plan samen; andere plannen en kasboekaccounts tellen niet mee, en een account met een grootte die de calculator niet modelleert kan alleen als kasboekaccount worden bijgehouden',
            unconfirmed:
                'de bron van de firm zegt niet of deze limiet per account of per gebruiker geldt, dus deze melding telt alleen dit account en je andere accounts met dit plan kunnen ook voor de limiet meetellen',
        },
        reached:
            '{received} ontvangen van de {cap} die het plan in totaal aan payouts toestaat, {accounts, plural, one {op dit account} other {over je {accounts, number} accounts met dit plan}}{uncounted, select, none {} other {, exclusief {uncounted}}}',
        requestedReach: 'de aangevraagde payouts bereiken de limiet',
        staleRequests:
            '{amount} aangevraagd op {count, plural, one {{count, number} gearchiveerd account} other {{count, number} gearchiveerde accounts}} met dit plan is nooit als uitbetaald of afgewezen gemarkeerd; doe dat alsnog, zodat het totaal voor de limiet op payouts in totaal klopt',
        unconfirmed: {
            movedLive:
                'de payouts van {count, plural, one {{count, number} account dat naar live is gegaan} other {{count, number} accounts die naar live zijn gegaan}}',
            movedLiveInFull:
                'de payouts van {count, plural, one {{count, number} account dat naar live is gegaan} other {{count, number} accounts die naar live zijn gegaan}} (daar kunnen live payouts bij zitten die niet voor de limiet tellen, omdat de melding niet weet wanneer elk account live ging)',
            undated:
                '{count, plural, one {{count, number} uitbetaalde payout} other {{count, number} uitbetaalde payouts}} met een ongeldige opgeslagen datum',
            unresolvedPlan:
                'de payouts van {count, plural, one {{count, number} account} other {{count, number} accounts}} met dit plan waarvan het opgeslagen plan niet kon worden herleid',
        },
        warningOnly:
            'payouts die de melding niet kan bevestigen kunnen deze waarschuwing geven, maar nooit een kritieke melding',
    };
