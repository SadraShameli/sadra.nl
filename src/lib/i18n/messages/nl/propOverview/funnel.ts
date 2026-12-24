import { type propOverviewFunnelMessages } from '~/lib/i18n/messages/en/propOverview/funnel';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewFunnelMessages: Translated<
    typeof propOverviewFunnelMessages
> = {
    bustSplit: {
        failed: 'De verdeling naar oorzaak van verloren accounts kon niet worden berekend omdat het laden van je {sources} is mislukt; verloren accounts staan als niet van toepassing en worden niet als binnen het plan aangenomen.',
        pending:
            'De verdeling naar oorzaak van verloren accounts wordt nog niet getoond omdat je regelovertredingen en sizingbeslissingen nog laden; verloren accounts staan als niet van toepassing en worden niet als binnen het plan aangenomen.',
        ready: 'Elk verloren account wordt beoordeeld met dezelfde regel als op de accountpagina: Structureel als de vastgelegde oorzaak een regelovertreding is, als er in de periode van de poging een overtreding is vastgelegd, of als een beslissing meer risico laat zien dan was geaccepteerd; Binnen plan vraagt minstens één sizingbeslissing in die periode waarbij het risico is opgevolgd en Maximale drawdown als oorzaak, en een beslissing zonder vastgelegd werkelijk risico telt als opgevolgd; elk ander verloren account is Onbekend.',
    },
    dollarsTitle:
        'Dollars per fase (kosten van de accounts die deze fase bereikten)',
    gap: '{stage}: {perAttempt} per poging, {perMonth} per maand tegenover de engine.',
    gapNoiseUnknown:
        '{stage}: {perAttempt} per poging, {perMonth} per maand tegenover de engine; ruis onbekend, voor dit cijfer ontbreekt een standaardfout.',
    gapNotTested:
        '{stage}: {perAttempt} per poging, {perMonth} per maand tegenover de engine; niet getoetst op ruis.',
    invalid:
        'De funneldiagnose kon niet worden berekend: een gemodelleerd of gerealiseerd cijfer valt buiten zijn geldige bereik, zoals een percentage boven 100 procent of een negatief bedrag.',
    issuesLabel: 'Problemen in de funneldiagnose per plan',
    ledgerOnly:
        '{count, plural, one {{count, number} kasboekaccount telt} other {{count, number} kasboekaccounts tellen}} mee op basis van de opgeslagen fase en de uitbetaalde payouts; of {count, plural, one {het een evaluatie heeft} other {ze een evaluatie hebben}} gehaald is niet bekend.',
    majorityVote:
        'Accounts die samen in één copy group zijn gekocht tellen één keer: de groep telt alleen als geslaagd als meer dan de helft van de accounts slaagde, en een gelijke stand telt als mislukt.',
    netPayouts: 'Netto payouts',
    noWeakness:
        'Geen fase wijkt buiten de ruis af van de engine, dus er wordt geen zwakke plek genoemd; een fase zonder standaardfout aan beide kanten wordt niet gerangschikt.',
    noWeaknessUntested:
        'Geen fase wijkt buiten de ruis af van de engine, dus er wordt geen zwakke plek genoemd; een fase zonder standaardfout aan beide kanten wordt niet gerangschikt. Het grootste verschil zit in {stages}, wat niet op ruis kan worden getoetst.',
    pending:
        'De rangschikking van zwakke plekken wacht op de enginekaarten: er is nog geen gemodelleerde run met deze gerealiseerde cijfers vergeleken.',
    stage: {
        firstPayout: 'Eerste payout',
        funded: 'Funded',
        movedLive: 'Live gezet',
        passed: 'Geslaagd',
        purchased: 'Gekocht',
    },
    structuralBusts: 'Structureel verloren',
    unknownBusts: 'Verloren, oorzaak onbekend',
    untestedLabel: 'Niet getoetste fases per plan',
    weakness: {
        largest:
            'Zwakste plek tegenover de engine buiten de ruis: {plan}, {gap}',
        largestUntested:
            'Zwakste plek tegenover de engine buiten de ruis: {plan}, {gap} Een groter verschil in {stages} kan niet op ruis worden getoetst.',
        line: 'Zwakste plek, {plan}: {gap}',
    },
    weaknessLabel: 'Zwakste plek per plan',
    weaknessStage: {
        'attempt-cost': 'Kosten per poging',
        'average-payout': 'Gemiddelde payout',
        'pass-rate': 'Slagingspercentage',
        'payout-rate': 'Payoutpercentage',
        'payouts-per-paid-funded': 'Payouts per uitbetalend funded account',
    },
    withinPlanBusts: 'Verloren binnen plan',
};
