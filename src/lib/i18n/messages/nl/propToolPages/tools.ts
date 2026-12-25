import {
    type hubMessages,
    type metadataMessages,
    type sectionMessages,
    type toolBlurbMessages,
} from '~/lib/i18n/messages/en/propToolPages/tools';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchToolBlurbMessages: Translated<typeof toolBlurbMessages> = {
    analysis: 'Hoe goed je strategie is en wat er gebeurt als het misgaat.',
    bankroll:
        'Hoeveel geld je nodig hebt en hoe groot de kans is dat je het verliest.',
    'cash-flow': 'Wat je per maand uitgeeft en ontvangt.',
    compare: 'Je invoer op elk plan en bij elke firm.',
    'funded-optimizer': 'De beste manier om een funded account te handelen.',
    'ladder-lab':
        'Welk vast rijtje risico’s per dag de eval het snelst of goedkoopst haalt.',
    live: 'Wat je kunt verwachten als een account live gaat.',
    'payout-planner': 'Of je een payout kunt aanvragen, en hoeveel.',
    planner: 'Wat accounts bij meerdere firms samen kosten en opleveren.',
    'position-size': 'Hoeveel contracten passen bij je risico en je stop.',
    rules: 'De regels van elk plan op één plek.',
    simulator:
        'Speelt een plan duizenden keren na met jouw cijfers: slagingskans, kosten en payouts.',
    sizing: 'Welk risico per trade het beste voor je werkt.',
    'strategy-lab':
        'Meerdere accounts gekopieerd, in groepen of los van elkaar handelen.',
};

export const dutchHubMessages: Translated<typeof hubMessages> = {
    accounts: {
        activeAccounts: 'Actieve accounts',
        alertFailure: 'De meldingen konden niet worden gecontroleerd: {reason}',
        alerts: 'Meldingen',
        failure:
            'De totalen van je accounts konden niet worden geladen: {reason}',
        net: 'Netto',
        open: 'Je accounts openen',
        payoutsReceived: 'Ontvangen payouts',
        sessionFailure:
            'Niet te controleren of je bent ingelogd, dus je accounts worden niet getoond.',
        signIn: 'Inloggen',
        signInLead: 'Log in om je accounts, payouts en kosten bij te houden.',
        spend: 'Uitgaven',
        title: 'Mijn accounts',
    },
    lead: 'Reken een challenge door met de echte regels van elke firm.',
    recent: {
        empty: 'Nog geen tools geopend',
        title: 'Laatst gebruikt',
    },
    title: 'Prop-calculator',
};

export const dutchMetadataMessages: Translated<typeof metadataMessages> = {
    hubDescription:
        'Slagingskans, dagen, kosten en payouts voor {count} futures prop firms: {names}.',
    hubTitle: 'Prop-calculator',
    toolDescription: '{blurb} Voor {count} futures prop firms.',
    toolTitle: '{tool} · {hub}',
};

export const dutchSectionMessages: Translated<typeof sectionMessages> = {
    analysis: {
        drawdown: 'Hoelang drawdowns duren',
        resilience: 'Verliezen op rij',
        ruleStressTest: 'Als de regels strenger worden',
        strategy: 'Je strategie',
        tailRisk: 'Als het echt misgaat',
    },
    cashFlow: { projection: 'Netto in de tijd' },
    compare: {
        copySplit: 'Eén account of meerdere',
        firms: 'Firms',
        plans: 'Plannen',
        plansWithin: 'Plannen van {firm}',
        toolbar: 'Sorteren en filters',
    },
    ladderLab: { search: 'Ladders zoeken' },
    planner: { portfolio: 'Je firms' },
    simulator: {
        charts: 'Grafieken',
        daysToPass: 'Dagen tot geslaagd',
        finalBalance: 'Saldo aan het einde',
        inputsAndResults: 'Resultaten',
        noPasses: 'Geen enkele simulatie slaagde',
        saveAsAccount: 'Toevoegen als account',
        startingBalance: 'Startsaldo',
        value: 'Waarde',
    },
    sizing: {
        optimalRisk: 'Beste risico per trade',
        sensitivity: 'Winstpercentage en opbrengst/risico',
        takeProfitWhatIf: 'Een andere take profit',
    },
    strategyLab: { comparison: 'Scenario’s' },
};
