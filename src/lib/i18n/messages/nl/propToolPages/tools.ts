import {
    type hubMessages,
    type metadataMessages,
    type sectionMessages,
    type toolBlurbMessages,
} from '~/lib/i18n/messages/en/propToolPages/tools';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchToolBlurbMessages: Translated<typeof toolBlurbMessages> = {
    analysis:
        'De edge van je strategie met Kelly-sizing, staartrisico, drawdownduur, bestendigheid tegen verliesreeksen en een stresstest van de planregels.',
    bankroll:
        'De kans dat een reeks netto negatief eindigt of je geld opraakt, het budget dat je drempel voor verliesrisico vraagt en een projectie met herinvesteren.',
    'cash-flow':
        'Cashflow in de tijd: evals kopen en herkansen, funded payouts en nieuwe aankopen, met de spreiding P10 tot P90 van het cumulatieve netto.',
    compare:
        'Elk plan van de gekozen firm en elke firm op jouw accountgrootte, gesimuleerd met jouw invoer en gerangschikt op verwacht netto per maand.',
    'funded-optimizer':
        'Rangschikt funded kandidaten bij jouw behouden cushion en payout-aanvraag, in dezelfde volgorde als de optimizer in de CLI.',
    'ladder-lab':
        'Zoekt risicoladders binnen de dag op een raster en beoordeelt elk op dagen tot funded, kosten per funded account en slagingspercentage.',
    live: 'Simuleert de live fase van plannen met een gemodelleerd live account, en meldt waar het model alleen een benadering per firm is.',
    'payout-planner':
        'Vanuit saldo, piek en eerdere payouts: gereedheid, de blokkerende eis, wat je volgens de regels kunt opnemen en het netto na de winstverdeling.',
    planner:
        'Een mandje accounts uit elke mix van firms en plannen, met samen het maandinkomen, de evaluitgaven en de ROI van de portfolio.',
    'position-size':
        'Contracten voor een dollarrisico bij een stop, de rest in dollars, de stop voor precies dat risico en de contractlimiet van het plan.',
    rules: 'Bekijk de gemodelleerde regels van elk plan: drawdown, daily loss limit, consistency, opzet van de payouts en kosten.',
    simulator:
        'Monte Carlo van een firm en plan tegen de echte regels voor drawdown, dagverlies en consistency: slagingskans, kosten, payouts en grafieken.',
    sizing: 'Risico per trade van 0,25% tot 5%, en een heatmap van winstpercentage en reward-to-risk voor slagingskans, funded overleven en netto per maand.',
    'strategy-lab':
        'Vergelijkt gekopieerde, gegroepeerde en onafhankelijke strategieën met meerdere accounts naast elkaar op het huidige plan.',
};

export const dutchHubMessages: Translated<typeof hubMessages> = {
    accounts: {
        activeAccounts: 'Actieve accounts',
        alertFailure:
            'Het aantal meldingen kon niet worden gecontroleerd: {reason}',
        alerts: 'Meldingen',
        failure:
            'De totalen van je accounts konden niet worden geladen: {reason}',
        net: 'Netto',
        open: 'Je accounts openen',
        payoutsReceived: 'Ontvangen payouts',
        sessionFailure:
            'Niet te controleren of je bent ingelogd, dus de totalen van je accounts worden niet getoond.',
        signIn: 'Inloggen',
        signInLead:
            'Log in om je prop-accounts bij te houden: uitgaven, ontvangen payouts en netto, saldi, meldingen en sizingadvies per account.',
        spend: 'Uitgaven',
        title: 'Mijn accounts',
    },
    lead: 'Kies een tool. De simulaties draaien een Monte Carlo tegen de echte regels van elke firm voor drawdown, dagverlies en consistency. Je invoer gaat mee tussen de tools; vastgezette scenario’s en labresultaten worden gewist als je de tools verlaat en hier terugkomt.',
    recent: {
        empty: 'Nog geen tools geopend',
        title: 'Laatst gebruikt',
    },
    title: 'Futures prop firms',
};

export const dutchMetadataMessages: Translated<typeof metadataMessages> = {
    hubDescription:
        'Interactieve Monte Carlo-tools voor {count} futures prop firms ({names}): slagingskans, dagen tot geslaagd, totale kosten, payouts en verwacht netto per maand.',
    hubTitle: 'Prop firm-calculator',
    toolDescription: '{blurb} Voor {count} futures prop firms.',
    toolTitle: '{tool} · {hub}',
};

export const dutchSectionMessages: Translated<typeof sectionMessages> = {
    analysis: {
        drawdown: 'Duur en herstel van drawdowns',
        resilience: 'Bestendigheid tegen reeksen en drawdown',
        ruleStressTest: 'Stresstest van de regels',
        strategy: 'Strategieanalyse',
        tailRisk: 'Staartrisico',
    },
    cashFlow: { projection: 'Projectie' },
    compare: {
        copySplit: 'Spreiden of concentreren',
        firms: 'Firms vergelijken',
        plans: 'Plannen vergelijken',
        plansWithin: 'Plannen van {firm}',
        toolbar: 'Rangschikking en filters van de vergelijking',
    },
    ladderLab: { search: 'Ladders zoeken' },
    planner: { portfolio: 'Planner' },
    simulator: {
        charts: 'Grafieken',
        daysToPass: 'Verdeling van dagen tot geslaagd',
        finalBalance: 'Verdeling van het eindsaldo',
        inputsAndResults: 'Invoer en resultaten',
        noPasses: 'Geen geslaagde simulaties om te tonen',
        saveAsAccount: 'Opslaan als account',
        startingBalance: 'Startsaldo',
        value: 'Waarde',
    },
    sizing: {
        optimalRisk: 'Optimaal risico',
        sensitivity: 'Gevoeligheid',
        takeProfitWhatIf: 'Wat als: take profit',
    },
    strategyLab: { comparison: 'Strategieën vergelijken' },
};
