import { type rulebookViewMessages } from '~/lib/i18n/messages/en/propAccountPages/rulebook/page';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRulebookViewMessages: Translated<
    typeof rulebookViewMessages
> = {
    actions: {
        discard: 'Weggooien',
        save: 'Regelboek opslaan',
        saved: 'Regelboek opgeslagen.',
        unsaved: 'Niet-opgeslagen wijzigingen',
    },
    custom: 'eigen',
    dayStop: 'Stoppen voor de dag, funded',
    deviation: {
        backInLine: 'Weer gelijk aan de standaardregels: {sources}.',
        evalRisk:
            'In de eval riskeer je het meeste dat het plan toestaat ({rule}), dus je hoeft geen bedrag in te vullen.',
        fixFields: 'Verbeter de gemarkeerde velden om te zien wat afwijkt.',
        headlineAfter: 'Titel boven je advies na de import: “{label}”.',
        headlinePreview: 'Titel boven je advies: “{label}”.',
        matches: 'Gelijk aan de standaardregels',
        new: 'Wijkt nu af van de standaardregels: {sources}.',
        title: 'Afwijkingen van de standaardregels',
    },
    eval: {
        ladderSource: 'Risico per stap',
        ladderSourceHint: 'Alleen gebruikt bij een ladder.',
        ladderSourceOption: {
            'general-derivation': 'Begin klein en verhoog',
            'mff-rapid-eod-search':
                'Vaste stappen, gevonden voor MFF Rapid 50K',
        },
        mode: 'Hoe je evals handelt',
        modeInfo: 'Bron: {sources}. Standaard: {mode}.',
        modeOption: {
            ladder: 'Met een ladder',
            'max-risk': 'Grootste risico dat het plan toestaat',
        },
        riskNotStored:
            'Je riskeert het meeste dat het plan toestaat ({rule}) en stopt voor de dag bij een winst die je kiest.',
    },
    fixFieldsFirst: 'Verbeter eerst de gemarkeerde velden.',
    hazard: {
        hint: 'Hoe vaak deze firm een account na een payout live zet.',
        info: 'Je eigen schatting; geen enkele firm publiceert dit. Het telt mee in alle berekeningen voor accounts bij die firm.',
        measured:
            'Uit je eigen accounts: {rate} ({moved} gingen live na {payouts, select, 1 {1 payout} other {{payouts} payouts}}).',
        measuredWithRecorded:
            'Uit je eigen accounts: {rate} ({moved} gingen live na {payouts, select, 1 {1 payout} other {{payouts} payouts}}, {recorded}).',
        notMeasured: 'Niet bekend uit je eigen accounts: {reason}',
        outdatedDetail:
            'Je kasboek kon niet worden vernieuwd, dus je kunt deze cijfers nu niet gebruiken.',
        outdatedTitle: 'Deze cijfers kunnen verouderd zijn',
        title: 'Kans om live te gaan na een payout',
        unavailable:
            'Je kasboek kon niet worden geladen, dus je eigen cijfers ontbreken.',
        use: '{rate}% gebruiken',
        useFor: '{rate}% gebruiken voor {firm}',
    },
    import: {
        apply: 'Deze instellingen gebruiken',
        cancel: 'Annuleren',
        change: {
            applied: '{field}: {from} wordt {to} ({rule})',
            'ignored-zero':
                '{field}: blijft {current}, omdat je tradingplan 0 heeft',
            'not-stored':
                '{field} {value}: niet gebruikt, omdat je in de eval het meeste riskeert dat het plan toestaat ({rule})',
            rejected:
                '{field}: blijft {current}, omdat {value} niet kan ({problem})',
            scaled: '{field}: {from} wordt {to}, zodat je {reward} blijft winnen ({rule})',
            unchanged: '{field}: is al {value}',
        },
        field: {
            'eval-risk': 'Risico per evaltrade',
            'funded-risk': 'Risico per funded trade',
            'funded-take-profit': 'Take profit, funded',
            'max-trades-per-window': 'Trades per venster, hoogstens',
        },
        hidePreview: 'Wijzigingen verbergen',
        imported: 'Ingevuld. Sla het regelboek op om het te bewaren.',
        info: 'Neemt het risico en het aantal trades over uit “{plan}”. Er verandert niets tot je opslaat.',
        missing:
            'Je hebt nog geen tradingplan. <link>Voeg een tradingplan toe</link> om de instellingen hier te gebruiken.',
        outcome: {
            applied: 'Verandert',
            'ignored-zero': 'Blijft',
            'not-stored': 'Niet gebruikt',
            rejected: 'Niet mogelijk',
            scaled: 'Verandert',
            unchanged: 'Gelijk',
        },
        preview: 'Wijzigingen tonen',
        region: 'Wijzigingen',
        rule: {
            'Hard Rule 3': 'standaardregel 3',
            'Hard Rule 5': 'standaardregel 5',
            'Hard Rule 6': 'standaardregel 6',
        },
        title: 'Overnemen uit je tradingplan',
        unreadable: '“{plan}” kon niet worden gelezen',
        unreadableDetail: 'Open eerst het tradingplan en sla het opnieuw op.',
    },
    lead: 'Je handelsregels. Het advies over je risico gebruikt deze waarden.',
    loadFailed: 'Je regelboek kon niet worden geladen',
    metaDescription:
        'Je handelsregels. Het advies over je risico gebruikt deze waarden.',
    metaTitle: 'Regelboek',
    overwrite: {
        button: 'Vervangen door een nieuw regelboek',
        detail: 'Je opgeslagen regelboek kon niet worden gelezen. Als je opslaat, komt dit ervoor in de plaats.',
        title: 'Je begint met de standaardregels',
    },
    payout: {
        allowBelow: 'Minder buffer toestaan dan {rule}',
        breaks: 'Dit gaat in tegen {rule}',
        breaksDetail:
            'Er hoort minstens {minimum} in het account te blijven ({rule}). Het staat in de lijst als afwijking van {rule}.',
    },
    reset: {
        button: 'Terug naar de standaardregels',
        confirm: 'Terug naar standaard',
        description:
            'Je eigen waarden worden verwijderd en de standaardregels gelden weer.',
        done: 'De standaardregels gelden weer.',
        title: 'Terug naar de standaardregels?',
    },
    reviewDay: 'Dag van de weekreview',
    riskUnit: {
        hint: 'Hoe risico op alle pagina’s wordt getoond.',
        info: 'Je eigen keuze. Standaard: {unit}.',
        label: 'Risico tonen in',
        option: {
            'account-dollars': 'Dollars',
            'ev-at-stake': 'Verwachte waarde op het spel',
            'fee-equivalent': 'Kosten van een nieuwe poging',
        },
    },
    section: {
        alerts: 'Meldingen',
        bankroll: 'Bankroll',
        display: 'Weergave',
        eval: 'Evals',
        funded: 'Funded accounts',
        live: 'Live accounts',
        payouts: 'Payouts',
        plausibility: 'Wanneer een resultaat te mooi is',
        review: 'Weekreview',
        samples: 'Hoeveel resultaten je wilt zien',
        strategy: 'Je trades',
        targets: 'Doelen',
    },
    setting: {
        default: 'Je eigen keuze. Standaard: {value}.',
        optional: 'Je eigen keuze. Leeg betekent dat het niet wordt gebruikt.',
        source: 'Bron: {source}.',
        sourceDefault: 'Bron: {source}. Standaard: {value}.',
    },
    title: 'Regelboek',
    weekday: {
        friday: 'Vrijdag',
        monday: 'Maandag',
        saturday: 'Zaterdag',
        sunday: 'Zondag',
        thursday: 'Donderdag',
        tuesday: 'Dinsdag',
        wednesday: 'Woensdag',
    },
};
