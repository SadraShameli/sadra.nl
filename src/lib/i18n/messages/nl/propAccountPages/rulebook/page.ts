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
        wrongFields:
            '{count, plural, one {{count, number} veld klopt nog niet} other {{count, number} velden kloppen nog niet}}',
    },
    dayStop: 'Stoppen voor de dag, funded',
    deviation: {
        title: 'Afwijkingen van de standaardregels',
        value: '<own>{value}</own>, standaard {standard}',
    },
    empty: {
        example: 'Bijv. {value}',
        notSet: 'Niet ingesteld',
        off: 'Uit',
        short: 'Leeg',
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
        modeOption: {
            ladder: 'Met een ladder',
            'max-risk': 'Grootste risico dat het plan toestaat',
        },
        riskNotStored:
            'Je riskeert het meeste dat het plan toestaat en stopt voor de dag bij een winst die je kiest.',
    },
    hazard: {
        info: 'Hoe vaak een firm een account na een payout live zet. Dit is je eigen schatting, want geen enkele firm publiceert het. Het telt mee in alle berekeningen voor accounts bij die firm.',
        measured:
            'Uit je eigen accounts: {rate} ({moved, plural, one {{moved, number} ging} other {{moved, number} gingen}} live na {payouts, select, 1 {1 payout} other {{payouts} payouts}}).',
        measuredWithRecorded:
            'Uit je eigen accounts: {rate} ({moved, plural, one {{moved, number} ging} other {{moved, number} gingen}} live na {payouts, select, 1 {1 payout} other {{payouts} payouts}}, {recorded}).',
        noAccounts: 'Nog geen accounts bij deze firm.',
        notMeasured: 'Niet bekend uit je eigen accounts: {reason}.',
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
        button: 'Uit tradingplan',
        column: {
            after: 'Straks',
            now: 'Nu',
            setting: 'Instelling',
        },
        field: {
            'eval-risk': 'Risico per evaltrade',
            'funded-risk': 'Risico per funded trade',
            'funded-take-profit': 'Take profit, funded',
            'max-trades-per-window': 'Trades per tijdvak, hoogstens',
        },
        imported: 'Ingevuld. Sla het regelboek op om het te bewaren.',
        info: 'Neemt het risico en het aantal trades over uit “{plan}”. Er verandert niets tot je opslaat.',
        missing:
            'Je hebt nog geen tradingplan. Voeg er een toe om de instellingen hier te gebruiken.',
        note: {
            'ignored-zero': 'Je tradingplan heeft 0, dus er verandert niets.',
            'not-stored':
                'Je plan zegt {value}, maar in de eval riskeer je het meeste dat het plan van de firm toestaat.',
            rejected: 'Je tradingplan heeft {value}. {problem}.',
            scaled: 'Je wint nog steeds {reward} per trade.',
        },
        openPlans: 'Tradingplannen openen',
        same: 'Je regelboek heeft dezelfde waarden als “{plan}”. Er is niets om over te nemen.',
        title: 'De instellingen van je tradingplan gebruiken',
        unreadable: '“{plan}” kon niet worden gelezen',
        unreadableDetail: 'Open eerst het tradingplan en sla het opnieuw op.',
    },
    lead: 'Je handelsregels. Het advies over je risico gebruikt deze waarden.',
    loadFailed: 'Je regelboek kon niet worden geladen',
    overwrite: {
        button: 'Vervangen door een nieuw regelboek',
        detail: 'Je opgeslagen regelboek kon niet worden gelezen. Als je opslaat, komt dit ervoor in de plaats.',
        title: 'Je begint met de standaardregels',
    },
    payout: {
        allowBelow: 'Minder dan {minimum} toestaan',
        breaks: 'Dit gaat in tegen de standaardregels',
        breaksDetail:
            'Na een payout hoort er minstens {minimum} in het account te blijven.',
    },
    reset: {
        button: 'Terug naar standaard',
        description:
            'Je eigen waarden worden verwijderd en de standaardregels gelden weer.',
        done: 'De standaardregels gelden weer.',
        title: 'Terug naar de standaardregels?',
    },
    reviewDay: 'Dag van de weekreview',
    riskUnit: {
        hint: 'Hoe risico op alle pagina’s wordt getoond.',
        label: 'Risico tonen in',
        option: {
            'account-dollars': 'Dollars',
            'ev-at-stake': 'Verwachte waarde op het spel',
            'fee-equivalent': 'Kosten van een nieuwe poging',
        },
    },
    samplesDescription:
        'Met minder resultaten dan dit kan een cijfer geluk zijn. De pagina’s zeggen dat dan.',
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
    standard: {
        own: 'Eigen waarde, standaard: {standard}',
        same: 'Standaard: {standard}',
        use: '{label} terugzetten naar {standard}',
    },
    tab: {
        alerts: 'Meldingen',
        bankroll: 'Bankroll',
        basics: 'Basis',
        evals: 'Evals',
        live: 'Live',
        review: 'Review en weergave',
    },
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
