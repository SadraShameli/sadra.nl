export const DUTCH_E8_MARKETS_NOTES: readonly string[] = [
    'Gelezen op 2026-12-23 op help.e8markets.com (E8 Classic v2, productoverzicht, aantal accounts, payouts); bronnen in .claude/prop-firms/e8markets/README.md. Alleen de Classic-accounts van 25k en 50k zijn gemodelleerd, met de daglimiet van 2% (classic-dll) en zonder (classic). E8 One, E8 Pro en de futuresplannen van de firm horen niet bij deze firm in de tool.',
    'Classic: doel 8%, verlieslimiet 4% van de start die niet beweegt, geen consistency-regel, geen minimaal aantal dagen. De gemodelleerde winstverdeling is die van 80%; 90% is te koop bij de checkout. Er komen geen kosten terug en de firm verkoopt geen reset, dus een verloren evaluatie wordt opnieuw voor de volle prijs gekocht. De code E8 geeft altijd een korting van onbekende grootte, die is weggelaten.',
    'De daglimiet beëindigt het account. De firm meet die vanaf de hoogste van saldo en equity aan het begin van de dag; het model neemt het saldo, omdat een tradebestand niet zegt wat een open trade op dat uur waard was. Het uur staat er ook niet: 17:00 in New York is gebruikt, de dagwissel van een MT5-server.',
    'Payouts: op elke dag, vanaf $\u{A0}100, zonder limiet. De gemodelleerde payout neemt alle winst op.',
    'Funded Classic-accounts mogen samen tot $\u{A0}100.000 zijn voor één huishouden. Evaluaties zijn niet beperkt.',
    'Een account sluit na 60 dagen zonder trade, gemodelleerd als 43 weekdagen.',
    'Alleen 40% van de winst rond vermeld nieuws telt op een funded account. Het model controleert dat niet: het tradebestand moet daar rekening mee houden.',
];
