import { type propEngineDescribeMessages } from '~/lib/i18n/messages/en/propEngine/describe';
import { type Translated } from '~/lib/i18n/messages/Translated';
import {
    DUTCH_FLEX_PAYOUT_BASE_NOTE,
    DUTCH_KEPT_PASS_NOTE,
} from '~/lib/prop-calculator/firms/notes/dutchOpenItems';

export const dutchPropEngineDescribeMessages: Translated<
    typeof propEngineDescribeMessages
> = {
    dailyLossLimit: {
        none: 'Geen',
        range: '{min} tot {max}',
        rangeWithUnlimitedTier: '{limited}, of geen limiet',
        shareOfPeak: '{share}% van de hoogste winst aan het einde van een dag',
        staged: '{before} tot de drawdownlimiet blijft staan, daarna {after}',
        terminating: '{limit} (beëindigt het account)',
    },
    drawdownKind: {
        'eod-trailing': 'stijgt mee aan het einde van de dag',
        'intraday-trailing': 'stijgt mee tijdens de dag',
        static: 'vast',
    },
    firmOpenItem: {
        alphaAdvancedMaxLoss:
            'De firm noemt twee bedragen voor het maximale verlies van Advanced Qualified bij 50K: $ 2.000 in de voorwaarden en $ 1.750 op de productkaart. Hier wordt $ 2.000 gebruikt.',
        alphaScalingDailyLossLimit:
            'De firm legt de live Scaling Daily Loss Limit (30% van het account) niet uit, dus die telt hier niet mee.',
        alphaSplitSources:
            'De overeenkomst noemt een winstverdeling van 70, 80 en 90%, de payoutpagina zegt 90%. Hier geldt de overeenkomst.',
        apexPagesBlocked:
            'De prijzen van $ 50K EOD en Intraday zijn van 23 september 2026 en konden niet opnieuw worden gecontroleerd.',
        e8FeesNotReread:
            'De payoutlimieten zijn op 23 december 2026 gecontroleerd, de kosten niet.',
        e8MarketsDailyLimitHour:
            'De firm zegt niet op welk uur de daglimiet begint. Hier wordt 17:00 in New York gebruikt.',
        e8ResetFee:
            'De prijs van een reset is niet bekend. Hier wordt de prijs van een eval gebruikt.',
        e8ScalingAfterLosingDay:
            'Het is niet bekend of een hogere contractlimiet van Zero Performance blijft na een verliesdag.',
        ftmoCapitalLimit:
            'Het is niet zeker dat evals meetellen voor de limiet van 400.000. Hier wel.',
        ftmoConfiguratorLogin:
            'De prijzen van een reset ($ 109 Growth, $ 129 Pro bij 50K) komen van de site, niet uit een echte bestelling.',
        ftmoEuroFees:
            'De kosten zijn in euro’s. Ze zijn omgerekend met 1,0678, de koers van 23 december 2026.',
        ftmoQualifyingDays:
            'De firm vraagt misschien geen payoutdagen meer, dus payouts kunnen eerder komen dan hier staat.',
        ftmoSimFundedTerms:
            'De voorwaarden van het funded account zijn niet openbaar, dus de regels komen van de site.',
        fundedNextFlexPayoutBase: DUTCH_FLEX_PAYOUT_BASE_NOTE,
        fundedNextInstantWait:
            'Het is niet zeker dat FNL:003 een wachttijd van 5 dagen heeft voor de eerste payout. Hier wel.',
        fundedNextRapidProAddOn:
            'Gecontroleerd op 23 december 2026. De prijs van de optie met daglimiet van Rapid Pro is niet bekend.',
        fundedNextResetFee:
            'De prijs van een Flex-reset ($ 77,99) is niet zeker en kan hoger zijn.',
        lucidPagesBlocked:
            'De prijzen van resets komen uit een oudere versie van de site en konden niet opnieuw worden gecontroleerd.',
        lucidSaleUnconfirmed:
            'Het is niet zeker dat LucidPro en LucidDaily nog te koop zijn, en de kosten konden niet worden gecontroleerd.',
        lucidTraderAgreement:
            'De overeenkomst was niet te lezen, dus de regels komen uit het helpcentrum.',
        mffuRapidEodListPrice:
            'De lijstprijs van Rapid EOD 50K ($ 275) is afgeleid uit $ 165 na een korting van 40%.',
        mffuTraderAgreement:
            'De overeenkomst was niet te lezen, dus de regels komen uit het helpcentrum.',
        topstepActivationDiscount:
            'Activatie met een limiet voor dagverlies kan goedkoper zijn dan $ 149, maar de korting is niet gepubliceerd.',
        topstepConsistencyBoundary:
            'Het helpcentrum is niet duidelijk over een beste dag van precies 55%. Hier slaag je dan nog.',
        topstepProPayoutCap:
            'Een payout van het Pro Account is hoogstens 50%, maar de firm zegt niet waarvan. Hier telt alleen de limiet van $ 5.000.',
        tptPricingBlocked:
            'De prijs van de Test bij 50K ($ 170 per maand) komt van kortingspagina’s, niet van de prijspagina.',
        tradeifyKeptPass: DUTCH_KEPT_PASS_NOTE,
        tradeifyLightningConsistency:
            'Voor Lightning noemt de firm een consistentieregel van 20, 25 en 30%, en op een andere pagina alleen 20%. Hier geldt de eerste.',
        tradeifyLightningPayoutBasis:
            'Voor Lightning zegt de firm zowel “geen minimum aantal dagen” als “elke 5 dagen”. Hier geldt geen minimum.',
        tradeifyResidentLimit:
            'Mensen in Nederland mogen misschien maar één funded account hebben, en de limiet voor dagverlies van Growth Gauntlet is een schatting.',
        tradeifySelectResetFee:
            'De firm noemt twee prijzen voor een Select-reset bij 50K: $ 109 en $ 99. Hier wordt $ 109 gebruikt.',
        vestEvalFees:
            'Het is niet bekend of evals dezelfde handelskosten betalen als live accounts.',
        vestLeverageConflict:
            'De firm noemt twee verschillende limieten voor de grootte van een positie, dus hier geldt geen limiet.',
        vestTermsUnread:
            'De voorwaarden waren niet te lezen, dus sommige regels komen van andere sites.',
    },
    lifetimeCapScope: {
        perAccount: 'per account',
        perUserAcrossPlan: 'voor al je accounts met dit plan samen',
        perUserAcrossVariant: 'voor al je {variant}-accounts samen',
        unconfirmed: 'de firm zegt niet of dit per account geldt',
    },
    payoutFloorEffect: {
        'lock-at-plan-floor': '{drawdown} (of vanaf de eerste payout)',
        'move-to-locked-floor': '{drawdown} (de eerste payout doet dit al)',
        none: '{drawdown}',
        'release-floor': '{drawdown}, terug naar break-even na elke payout',
        'restart-trail': '{drawdown}, begint opnieuw na elke payout',
    },
    segmentLabel: {
        'activation-fee': 'Activatiekosten',
        conclusion: 'Einde van het account',
        drawdown: 'Drawdown',
        'eval-breach': 'Als je de eval verliest',
        'eval-consistency': 'Consistentieregel in de eval',
        'eval-contracts': 'Contracten in de eval',
        'eval-daily-loss-limit': 'Limiet voor dagverlies in de eval',
        'eval-drawdown': 'Drawdown in de eval',
        'eval-fee': 'Evalkosten',
        'eval-time': 'Tijd voor de eval',
        'first-payout-gate': 'Winst voor de eerste payout',
        'funded-breach': 'Als je het funded account verliest',
        'funded-consistency': 'Consistentieregel in funded',
        'funded-contracts': 'Contracten in funded',
        'funded-daily-loss-limit': 'Limiet voor dagverlies in funded',
        'funded-drawdown': 'Drawdown in funded',
        'instant-funded': 'Eval',
        'min-payout-request': 'Kleinste payout',
        'min-trading-days': 'Minimaal aantal handelsdagen',
        'monthly-fee': 'Kosten per maand',
        'payout-buffer': 'Saldo voor een payout',
        'payout-cap': 'Grootste payout',
        'payout-day-gate': 'Dagen voor een payout',
        'payout-ladder': 'Payoutbedragen',
        'payout-profit-share': 'Limiet per payout',
        'payout-split': 'Jouw deel',
        'per-cycle-payout-gate': 'Winst sinds de laatste payout',
        'profit-target': 'Winstdoel',
        'qualifying-day': 'Payoutdag',
        'reset-fee': 'Resetkosten',
    },
    segmentTerm: {
        activationFee: 'activatie',
        contracts: 'contracten',
        dayGate: 'dagen',
        drawdown: 'drawdown',
        evalBreach: 'bij verlies: eval',
        evalConsistency: 'consistentieregel eval',
        evalDailyLossLimit: 'dagverlies eval',
        evalDrawdown: 'drawdown eval',
        evalFee: 'kosten eval',
        evalTime: 'tijd voor de eval',
        firstPayout: 'eerste',
        funded: 'funded',
        fundedDailyLossLimit: 'dagverlies funded',
        fundedDrawdown: 'drawdown funded',
        minRequest: 'kleinste payout',
        minTradingDays: 'minimum dagen',
        monthlyFee: 'per maand',
        payoutBuffer: 'saldo voor een payout:',
        payoutCap: 'grootste payout',
        payoutLadder: 'payoutbedragen',
        payoutSplit: 'jouw deel',
        perRequestCap: 'limiet per payout',
        profitTarget: 'winstdoel',
        resetFee: 'reset',
        sinceLastPayout: 'sinds de laatste payout',
    },
    segmentValue: {
        aboveStart: '{amount} boven je start',
        anyDayCounts: 'Elke dag telt',
        belowStart: '{amount} onder je start',
        breakeven: 'break-even',
        closedAccount: 'Account gesloten; je koopt een nieuw',
        conclusion: 'Eindigt {limit}',
        conclusionEither: 'Eindigt {first} of {second}',
        contractLimits: '{minis} mini of {micros} micro',
        cycleProfitShare: '{share} van de winst sinds de laatste payout',
        drawdown: '{amount}, {kind}',
        drawdownLockedAtProfit:
            '{drawdown}; vanaf {profit} winst blijft de grens op {floor}',
        drawdownLockedOnPayout:
            '{drawdown}; na de eerste payout blijft de grens op {floor}',
        drawdownNotLocked: '{drawdown}, blijft meestijgen',
        evalTime:
            '{tradingDays} handelsdagen, ongeveer {calendarDays} kalenderdagen',
        flatContracts: '{count} {unit}',
        fromPayout: 'vanaf payout {payout}: {cap}',
        fromQualifyingDay: 'vanaf payoutdag {day}: {cap}',
        fundedReset: '{terms}. Anders: {closed}',
        instantFunded: 'Geen eval',
        lifetimeDollars: 'bij {amount} aan payouts in totaal ({scope})',
        lifetimePayouts:
            'na {count, select, 1 {1 payout} other {{count} payouts}}',
        minRequestAbove: 'Meer dan {amount}, niet voor de eerste payout',
        minRequestAtLeast: 'Minstens {amount}, niet voor de eerste payout',
        noFundedReset: 'Account gesloten, geen reset',
        noLifetimeLimit: 'Geen limiet op payouts in totaal',
        none: 'Geen',
        notRecorded: 'Niet bekend',
        payoutBuffer: 'Saldo boven {balance} aan het einde van de dag',
        payoutCapByPayout: '{steps}',
        payoutCapByQualifyingDays: '{steps}',
        payoutCapRequest: 'hoogstens {amount} per payout',
        payoutCapShare: '{share} van alle winst',
        payoutLadder: '{steps}; minstens {minimum}',
        payoutLadderSteps:
            'na {count, select, 1 {1 payout} other {{count} payouts}}',
        retryCost: '{retry, select, reset {Reset} other {Nieuw account}} {fee}',
        splitFrom: '{share} (vanaf payout {first})',
        splitOne: '{share} (payout {payout})',
        splitRange: '{share} (payouts {first} tot en met {last})',
        tieredContractLimits:
            'Tot {minis} mini of {micros} micro, meer bij winst',
        tieredContracts: 'Tot {count} {unit}, meer bij winst',
        uncapped: 'geen limiet',
        unpublished: 'Niet gepubliceerd',
        unusedTradingDays: '{days} (niet gebruikt)',
        winningDay: 'Een dag met {amount} winst of meer',
    },
};
