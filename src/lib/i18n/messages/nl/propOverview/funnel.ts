import { type propOverviewFunnelMessages } from '~/lib/i18n/messages/en/propOverview/funnel';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFunnelMessages: Translated<
    typeof propOverviewFunnelMessages
> = {
    bustSplit: {
        failed: 'Waarom accounts verloren gingen, staat hier niet: je {sources} zijn niet geladen.',
        pending:
            'Waarom accounts verloren gingen, verschijnt zodra alles geladen is.',
        ready: '“Regel overtreden” betekent dat een regel is overtreden of dat je te veel risico nam. “Plan gevolgd” betekent dat je je eraan hield en toch verloor.',
    },
    copies: 'Tussen haakjes: gekopieerde accounts één keer geteld.',
    dollarsTitle: 'Geld per fase',
    gap: '{stage}: {perAttempt} per poging, {perMonth} per maand vergeleken met de simulatie.',
    gapNoiseUnknown:
        '{stage}: {perAttempt} per poging, {perMonth} per maand vergeleken met de simulatie. Dit kan toeval zijn.',
    gapNotTested:
        '{stage}: {perAttempt} per poging, {perMonth} per maand vergeleken met de simulatie. Dit kan toeval zijn.',
    info: 'Hoe ver je accounts bij elke firm komen. Hoe meer er een payout halen, hoe beter.',
    invalid:
        'Dit kon niet worden berekend: een van de cijfers kan niet kloppen.',
    issuesLabel: 'Niet berekend',
    ledgerOnly:
        '{count, plural, one {{count, number} account zonder plan telt} other {{count, number} accounts zonder plan tellen}} mee met de huidige fase en payouts.',
    majorityVote:
        'Accounts die samen in één copy group zijn gekocht tellen één keer, als gehaald wanneer meer dan de helft dat deed.',
    netPayouts: 'Ontvangen payouts',
    notReached: 'Geen account kwam zo ver.',
    noWeakness: 'Geen enkele fase is duidelijk slechter dan verwacht.',
    noWeaknessUntested:
        'Geen enkele fase is duidelijk slechter dan verwacht. Het grootste verschil zit in {stages}, maar dat kan toeval zijn.',
    pending: 'Je zwakste fase verschijnt zodra de simulatie klaar is.',
    stage: {
        firstPayout: 'Eerste payout',
        funded: 'Funded',
        movedLive: 'Live gegaan',
        passed: 'Gehaald',
        purchased: 'Gekocht',
    },
    structuralBusts: 'Verloren, regel overtreden',
    unknownBusts: 'Verloren, reden onbekend',
    untestedLabel: 'Kan toeval zijn',
    weakness: {
        largest: 'Je zwakste fase: {plan}, {gap}',
        largestUntested:
            'Je zwakste fase: {plan}, {gap} Het verschil in {stages} is groter, maar dat kan toeval zijn.',
        line: 'Zwakste fase, {plan}: {gap}',
    },
    weaknessLabel: 'Zwakste fase per plan',
    weaknessStage: {
        'attempt-cost': 'Kosten per poging',
        'average-payout': 'Gemiddelde payout',
        'pass-rate': 'Slagingspercentage',
        'payout-rate': 'Accounts met een payout',
        'payouts-per-paid-funded': 'Payouts per account dat uitbetaalt',
    },
    withinPlanBusts: 'Verloren, plan gevolgd',
};
