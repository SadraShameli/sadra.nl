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
        none: 'geen',
        range: '{min} tot {max}',
        rangeWithUnlimitedTier: '{limited}, geen op sommige niveaus',
        shareOfPeak: '{share}% van de hoogste winst op dagslot',
        staged: '{before} tot de drawdown vastzit, daarna {after}',
        terminating: '{limit} (hard)',
    },
    drawdownKind: {
        'eod-trailing': 'EOD trailing',
        'intraday-trailing': 'intraday trailing',
        static: 'statisch',
    },
    firmOpenItem: {
        alphaAdvancedMaxLoss:
            'U31: de maximum loss limit van Advanced Qualified is $\u{A0}2.000 bij 50K in de ondertekende voorwaarden maar $\u{A0}1.750 op de productkaart en in helpartikel 11634907; het model gebruikt $\u{A0}2.000 (auditvraag U31; .claude/prop-firms/alphafutures/advanced.md)',
        alphaScalingDailyLossLimit:
            'U30: de live Scaling Daily Loss Limit (30% of account) heeft geen vermelde basis, trigger of gevolg bij overtreding, dus die is niet gemodelleerd en elk livecijfer van Alpha negeert hem (auditvraag U30; .claude/prop-firms/alphafutures/live.md)',
        alphaSplitSources:
            'De kosten van Zero en Standard zijn op 2026-12-23 opnieuw gelezen; de winstverdeling van 70, 80 en 90% berust op de ondertekende Agreement terwijl de Payout Policy 90% zegt (.claude/prop-firms/alphafutures/README.md, Read Again 2026-12-23)',
        apexPagesBlocked:
            'Elke pagina van apextraderfunding.com, het helpcentrum en de juridische pagina’s (Terms and Conditions, User Agreement, Privacy, Refund) geven HTTP 403, dus de gemodelleerde prijzen voor evaluatie, opnieuw kopen en activatie van $50K EOD en Intraday berusten op de plaktekst van de gebruiker van 2026-09-23 en zijn niet opnieuw te lezen (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/apex/README.md)',
        e8FeesNotReread:
            'De payoutlimieten en de limiet van 4 payouts zijn op 2026-12-23 gelezen; de kosten waren niet opnieuw te lezen (.claude/prop-firms/e8futures/README.md, Read Again 2026-12-23)',
        e8MarketsDailyLimitHour:
            'Het tijdstip waarop de daglimiet begint staat nergens; het model gebruikt 17:00 in New York en het saldo, terwijl de firm de hoogste van saldo en equity neemt (.claude/prop-firms/e8markets/README.md)',
        e8ResetFee:
            'Het model stelt de resetkosten van E8 gelijk aan de evalkosten, wat geen enkele bron zegt; het artikel Account reset (11640147) geeft HTTP 403, dus de gemodelleerde resetkosten hebben geen bron tot het artikel is geplakt (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/e8futures/signature.md)',
        e8ScalingAfterLosingDay:
            'N-40: of een vrijgespeeld scalingniveau van Zero Performance een verliesdag overleeft is niet bevestigd; het helpcentrum van E8 geeft HTTP 403 bij direct ophalen (audit tracker N-40)',
        ftmoCapitalLimit:
            'Of evaluaties meetellen voor de limiet van 400.000 is afgeleid uit de formulering van één pagina; het halveert wat je kunt aanhouden (.claude/prop-firms/ftmo/README.md)',
        ftmoConfiguratorLogin:
            'De configurator van FTMO zit achter een login, dus de gemodelleerde Reset Fee ($\u{A0}109 Growth, $\u{A0}129 Pro bij 50K) berust op de Comparison Table en de regelpagina, niet op een checkout (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/ftmo-futures/README.md)',
        ftmoEuroFees:
            'De kosten zijn in euro; het model zet de koers vast op 1,0678, de ECB-koers van 2026-12-23 (.claude/prop-firms/ftmo/README.md)',
        ftmoQualifyingDays:
            'De kwalificerende dagen voor een payout zijn misschien vervallen: de regelpagina noemt ze niet meer en de voorpagina zegt No Qualifying Days, dus gemodelleerde payouts komen misschien te laat (.claude/prop-firms/ftmo-futures/README.md, Read Again 2026-12-23)',
        ftmoSimFundedTerms:
            'De FTMO Futures Sim-Funded Account Terms and Conditions zijn niet openbaar, dus elke gemodelleerde Sim-Funded- en Live-regel berust op de regelpagina, de FAQ en de Evaluation-voorwaarden, niet op het contract (.claude/prop-firms/ftmo-futures/README.md)',
        fundedNextFlexPayoutBase: DUTCH_FLEX_PAYOUT_BASE_NOTE,
        fundedNextInstantWait:
            'U29: de wachttijd van 5 dagen bij FNL:003 voor de eerste reward is de voorzichtige lezing van de Labs-kaart die de tool gebruikt, en geen helpartikel noemt een wachttijd (auditvraag U29; .claude/prop-firms/fundednext/fnl003-instant.md)',
        fundedNextRapidProAddOn:
            'Prijzen, payoutlimieten en het Direct-plan zijn op 2026-12-23 gelezen; de lijstprijs van de add-on met daglimiet voor Rapid Pro stond niet op de pagina (.claude/prop-firms/fundednext/README.md, Read Again 2026-12-23)',
        fundedNextResetFee:
            'U15: de basis van de resetkosten van FundedNext Flex en Rapid is niet bevestigd tot een reset-checkout uit het dashboard is geplakt, dus de gemodelleerde Flex-reset van $\u{A0}77,99 kan te laag zijn (auditvraag U15; .claude/prop-firms/fundednext/flex.md)',
        lucidPagesBlocked:
            'lucidtrading.com geeft HTTP 403, dus de gemodelleerde resetprijzen en de DLL-ON-promo berusten op een bewaarde export van de homepage en zijn niet opnieuw te lezen (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/lucid/README.md)',
        lucidSaleUnconfirmed:
            'Of LucidPro en LucidDaily nog worden verkocht is niet bevestigd, en op 2026-12-23 waren geen kosten van Lucid te lezen (.claude/prop-firms/lucid/README.md, Read Again 2026-12-23)',
        lucidTraderAgreement:
            'De pagina van de Lucid Trader Agreement geeft een lege, in de browser opgebouwde inhoud en is nog niet gelezen, dus de gemodelleerde regels voor payout, winstverdeling en live berusten op artikelen uit het helpcentrum, niet op de overeenkomst (.claude/prop-firms/lucid/README.md, Documentation Scope)',
        mffuRapidEodListPrice:
            'De lijstprijs van $\u{A0}275 van Rapid EOD 50K is afgeleid uit de $\u{A0}165 die op 2026-12-23 na een code van 40% werd getoond (.claude/prop-firms/mffu/README.md, Read Again 2026-12-23)',
        mffuTraderAgreement:
            'De Simulated Trader Agreement van MFF en de bijlagen zijn nooit gelezen, dus elke gemodelleerde Sim Funded- en Live-regel berust op artikelen uit het helpcentrum en planpagina’s, niet op het bindende contract (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/mffu/README.md)',
        topstepActivationDiscount:
            'N-53: het bedrag van de Responsible Trading Discount op de activatie van een Express Funded Account met DLL is niet gepubliceerd, dus de gemodelleerde activatie van $\u{A0}149 kan te hoog zijn (audit tracker N-53; .claude/prop-firms/topstep/standard.md, Not Confirmed)',
        topstepConsistencyBoundary:
            'U32: 55% consistency in de Combine bij precies 55% is gelezen als gehaald, tegenover helpartikel 8284208 op of onder 55% en 8284197 onder 55% (auditvraag U32; .claude/prop-firms/topstep/consistency.md)',
        topstepProPayoutCap:
            'U33: de payoutlimiet van het Pro Account zegt tot 50% van het account en tot $\u{A0}5.000, en geen pagina geeft de basis van de 50%, dus alleen de dollarlimiet is gemodelleerd (auditvraag U33; .claude/prop-firms/topstep/pro-account.md)',
        tptPricingBlocked:
            'takeprofittrader.com/pricing geeft HTTP 403, dus de gemodelleerde maandprijs van $\u{A0}170 voor de Test bij 50K is afgeleid uit promo-FAQ’s, niet uit een prijspagina (.claude/prop-firms/REMAINING.md section 5; .claude/prop-firms/tpt/README.md)',
        tradeifyKeptPass: DUTCH_KEPT_PASS_NOTE,
        tradeifyLightningConsistency:
            'De consistency-ladder van Tradeify Lightning (20/25/30% per payout) staat in het artikel over het payoutbeleid en in de tooltip op de homepage, maar de Essential Trading Rules Overview noemt één limiet van 20%, dus de gemodelleerde ladder kan onjuist zijn voor Lightning-payouts (.claude/prop-firms/tradeify/lightning.md, Not Confirmed)',
        tradeifyLightningPayoutBasis:
            'U27: de payoutbasis van Tradeify Lightning is niet opgelost; het artikel over het payoutbeleid zegt geen minimaal aantal handelsdagen terwijl de homepage Payout Frequency 5 Days zegt, en het model houdt 0 dagen minimaal aan (auditvraag U27; .claude/prop-firms/tradeify/lightning.md)',
        tradeifyResidentLimit:
            'De limiet van één funded account voor een inwoner van Nederland is alleen als zoektekst gelezen, en de funded daily loss limit van Growth Gauntlet is een aanname (.claude/prop-firms/tradeify/README.md, Read Again 2026-12-23)',
        tradeifySelectResetFee:
            'U12: de resetkosten van Tradeify Select zijn niet bevestigd in een echte winkelwagen; de homepage en de prijsreferentie zeggen $\u{A0}109 bij 50K terwijl /select-plan $\u{A0}99 zegt, en het model gebruikt $\u{A0}109 (auditvraag U12; .claude/prop-firms/tradeify/select-daily.md)',
        vestEvalFees:
            'Of evaluatieaccounts dezelfde handelskosten krijgen als live accounts is niet vermeld (.claude/prop-firms/vest/README.md)',
        vestLeverageConflict:
            'De prijscatalogus vermeldt max_leverage 5.0000 op elk plan terwijl de pagina Cross Margin and Leverage NQ-PERP 50x geeft op funded accounts; het model stelt geen positielimiet (.claude/prop-firms/vest/README.md)',
        vestTermsUnread:
            'De pagina met propvoorwaarden vereist een browser en de docs-link geeft Page Not Found, dus de gemelde voorwaarden (accounts gesimuleerd, payouts als programmavergoeding, één programma-account tegenover de docs-limiet van 10) berusten op citaten van derden (.claude/prop-firms/vest/README.md)',
    },
    lifetimeCapScope: {
        perAccount: 'per account',
        perUserAcrossPlan: 'per gebruiker over alle accounts op dit plan',
        perUserAcrossVariant: 'per gebruiker over alle {variant}-accounts',
        unconfirmed: 'bereik niet vermeld door de firm',
    },
    payoutFloorEffect: {
        'lock-at-plan-floor': '{drawdown} of bij de 1e payout',
        'move-to-locked-floor':
            '{drawdown}, exact daarheen verplaatst bij de 1e payout',
        none: '{drawdown}',
        'release-floor':
            '{drawdown}, ondergrens bij elke payout terug naar breakeven',
        'restart-trail':
            '{drawdown}, trailt na elke payout opnieuw vanaf het begin',
    },
    segmentLabel: {
        'activation-fee': 'Activatiekosten',
        conclusion: 'Einde van het account',
        drawdown: 'Drawdown',
        'eval-breach': 'Bij overtreding in de eval',
        'eval-consistency': 'Consistency in de eval',
        'eval-contracts': 'Contracten in de eval',
        'eval-daily-loss-limit': 'Daily loss limit in de eval',
        'eval-drawdown': 'Drawdown in de eval',
        'eval-fee': 'Evalkosten',
        'first-payout-gate': 'Winst voor de eerste payout',
        'funded-breach': 'Bij overtreding in funded',
        'funded-consistency': 'Consistency in funded',
        'funded-contracts': 'Contracten in funded',
        'funded-daily-loss-limit': 'Daily loss limit in funded',
        'funded-drawdown': 'Drawdown in funded',
        'instant-funded': 'Evaluatie',
        'min-payout-request': 'Minimale payout-aanvraag',
        'min-trading-days': 'Minimaal aantal handelsdagen',
        'monthly-fee': 'Maandelijkse kosten',
        'payout-buffer': 'Payoutbuffer',
        'payout-cap': 'Payoutlimiet',
        'payout-day-gate': 'Dageneis voor de payout',
        'payout-ladder': 'Payoutladder',
        'payout-profit-share': 'Limiet per aanvraag',
        'payout-split': 'Winstverdeling',
        'per-cycle-payout-gate': 'Nettowinst sinds de laatste payout',
        'profit-target': 'Winstdoel',
        'qualifying-day': 'Kwalificerende dag',
        'reset-fee': 'Resetkosten',
    },
    segmentTerm: {
        activationFee: 'activatie',
        contracts: 'contracten',
        dayGate: 'dageneis',
        drawdown: 'drawdown',
        evalBreach: 'bij overtreding: eval',
        evalConsistency: 'consistency eval',
        evalDailyLossLimit: 'DLL eval',
        evalDrawdown: 'drawdown eval',
        evalFee: 'kosten eval',
        firstPayout: 'eerste',
        funded: 'funded',
        fundedDailyLossLimit: 'DLL funded',
        fundedDrawdown: 'drawdown funded',
        minRequest: 'min. aanvraag',
        minTradingDays: 'min. dagen',
        monthlyFee: 'maandelijks',
        payoutBuffer: 'payoutbuffer:',
        payoutCap: 'payoutlimiet',
        payoutLadder: 'payoutladder',
        payoutSplit: 'winstverdeling',
        perRequestCap: 'limiet per aanvraag',
        profitTarget: 'winstdoel',
        resetFee: 'reset',
        sinceLastPayout: 'sinds de laatste payout',
    },
    segmentValue: {
        anyDayCounts: 'elke dag telt',
        breakeven: 'breakeven',
        closedAccount:
            'account gesloten; de volgende aankoop vult de plek weer',
        conclusion: 'account eindigt {limit}',
        conclusionEither: 'account eindigt {first} of {second}',
        contractLimits: '{minis} mini / {micros} micro',
        cycleProfitShare: '{share} van de cycluswinst',
        drawdown: '{amount} {kind}',
        drawdownLockedAtProfit:
            '{drawdown}, wordt bij +{profit} vastgezet op {floor}',
        drawdownLockedOnPayout:
            '{drawdown}, wordt bij de eerste payout vastgezet op {floor}',
        drawdownNotLocked: '{drawdown}, wordt niet vastgezet',
        flatContracts: '{count} {unit}',
        fromPayout: 'vanaf payout {payout}, {cap}',
        fromQualifyingDay: 'vanaf kwalificerende dag {day}, {cap}',
        fundedReset: '{terms}; anders {closed}',
        instantFunded: 'direct funded, geen evaluatiefase',
        lifetimeDollars: 'bij {amount} aan payouts in totaal ({scope})',
        lifetimePayouts: 'na {count} payouts',
        minRequestAbove: 'meer dan {amount}, geldt niet voor de eerste payout',
        minRequestAtLeast:
            'minstens {amount}, geldt niet voor de eerste payout',
        noFundedReset: 'geen funded reset gemodelleerd: {closed}',
        noLifetimeLimit: 'geen limiet op payouts in totaal gemodelleerd',
        none: 'geen',
        notRecorded: 'niet vastgelegd',
        payoutBuffer: 'EOD-saldo moet boven {balance} uitkomen',
        payoutCapByPayout: 'per payout: {steps}',
        payoutCapByQualifyingDays: 'per aantal kwalificerende dagen: {steps}',
        payoutCapRequest: 'max. {amount} per aanvraag',
        payoutCapShare: '{share} van de totale winst',
        payoutLadder: '{steps}; min. aanvraag {minimum}',
        payoutLadderSteps: 'na de payoutladder van {count} stappen',
        retryCost: '{retry, select, reset {reset} other {opnieuw kopen}} {fee}',
        splitFrom: '{share} (vanaf payout {first})',
        splitOne: '{share} (payout {payout})',
        splitRange: '{share} (payouts {first} tot en met {last})',
        tieredContracts: 'tot {count} {unit} (oplopend)',
        uncapped: 'geen limiet',
        unpublished: 'niet gepubliceerd',
        unusedTradingDays: '{days} (niet gebruikt)',
        winningDay: 'winstdag van {amount} of meer',
    },
};
