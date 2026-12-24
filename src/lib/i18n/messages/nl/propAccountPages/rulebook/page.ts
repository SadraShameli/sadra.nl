import { type rulebookViewMessages } from '~/lib/i18n/messages/en/propAccountPages/rulebook/page';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRulebookViewMessages: Translated<
    typeof rulebookViewMessages
> = {
    actions: {
        discard: 'Wijzigingen weggooien',
        save: 'Regelboek opslaan',
        saved: 'Regelboek opgeslagen',
        unsaved: 'Niet-opgeslagen wijzigingen',
    },
    custom: 'aangepast',
    dayStop: 'Funded dagstop',
    deviation: {
        backInLine: 'Weer gelijk aan de skill: {sources}.',
        evalRisk:
            'Evalrisico staat niet in het regelboek: {rule} zet evals op het maximum dat de beperkingen toelaten.',
        fixFields:
            'Pas de gemarkeerde velden aan om te zien hoe dit regelboek afwijkt van de skill.',
        headlineAfter:
            'Voorbeeld van de regel boven het advies na de import: “{label}”.',
        headlinePreview: 'Voorbeeld van de regel boven het advies: “{label}”.',
        matches: 'Gelijk aan de skill',
        new: 'Nieuwe afwijkingen van de skill: {sources}.',
        title: 'Afwijkingen van de skill',
    },
    eval: {
        ladderSource: 'Rungdelen van de ladder',
        ladderSourceHint: 'Alleen in de laddermodus.',
        ladderSourceOption: {
            'general-derivation':
                'Algemene afleiding: eerste rung uit de cushion, daarna verhogen',
            'mff-rapid-eod-search':
                'Uit de zoekopdracht voor MFF Rapid EOD 50K, doorgetrokken naar dit plan',
        },
        mode: 'Evalmodus',
        modeInfo: 'Bron: {sources}. Standaard {mode}.',
        modeOption: {
            ladder: 'Ladder van rungs',
            'max-risk': 'Maximaal risico per trade, daily profit cap 2x risico',
        },
        riskNotStored:
            'Evalrisico wordt niet opgeslagen: {rule} zet evals op het maximum dat de beperkingen toelaten, samen met een daily profit cap.',
    },
    fixFieldsFirst: 'Pas eerst de gemarkeerde velden aan',
    hazard: {
        hint: 'Kans per uitbetaalde payout dat deze firm het account live zet.',
        info: 'Je schatting van de kans, per uitbetaalde payout, dat een firm een funded account live zet. Geen enkele firm publiceert dit cijfer. Een kans die je voor een firm invult, geldt voor elke simulatie die uit je regelboek voor accounts van die firm wordt gemaakt: de berekeningen van de accountwaarde in het advies, de payoutplanner en de tabel met opnamegroottes, de projecties en cijfers over de volgende payout in het overzicht, vergelijkingen over stoppen, risicokandidaten en simulaties van copy groups. Alleen de notitie bij de berekening in het advies vermeldt de kans naast de cijfers; de andere plekken passen hem toe zonder dat te herhalen. Voor een firm zonder kans wordt er geen meegerekend. De portfoliotijdlijn rekent geen overgangen mee, en de calculator heeft een eigen, enkele kans in de geavanceerde instellingen.',
        measured:
            'Gemeten: {rate} per uitbetaalde payout ({moved} live gezet in {payouts} uitbetaalde payouts), uit je eigen kasboek. Geschiedenis, geen regel van de firm.',
        measuredWithRecorded:
            'Gemeten: {rate} per uitbetaalde payout ({moved} live gezet in {payouts} uitbetaalde payouts, {recorded}), uit je eigen kasboek. Geschiedenis, geen regel van de firm.',
        notMeasured: 'Niet gemeten: {reason}',
        outdatedDetail:
            'Je kasboek kon niet worden vernieuwd. De kansen hieronder komen uit de versie die eerder is geladen, dus je kunt ze pas invullen als het weer geladen is.',
        outdatedTitle: 'De gemeten kansen kunnen verouderd zijn',
        title: 'Overgang naar live (jouw aanname, geen regel van de firm)',
        unavailable:
            'Geen gemeten kansen beschikbaar: je kasboek kon niet worden geladen, dus er wordt geen gemeten kans voorgesteld.',
        use: '{rate}% gebruiken',
        useFor: '{rate}% gebruiken voor {firm}',
    },
    import: {
        apply: 'Overnemen in het formulier',
        cancel: 'Annuleren',
        change: {
            applied: '{field}: {from} wordt {to} uit het tradingplan ({rule})',
            'ignored-zero':
                '{field}: genegeerd, het tradingplan laat dit op 0; het regelboek houdt {current}',
            'not-stored':
                '{field} {value} genegeerd: {rule} zet evals op het maximum dat de beperkingen toelaten, dus het regelboek slaat geen evalrisico op',
            rejected:
                'geweigerd: {field} {value} uit het tradingplan is geen geldige waarde voor het regelboek ({problem}); het regelboek houdt {current}',
            scaled: '{field}: {from} wordt {to}, zodat de funded reward op {reward} blijft ({rule})',
            unchanged: '{field}: {value} is al gelijk aan het regelboek',
        },
        field: {
            'eval-risk': 'Evalrisico per trade',
            'funded-risk': 'Funded risico per trade',
            'funded-take-profit': 'Funded take profit',
            'max-trades-per-window': 'Max. trades per venster',
        },
        hidePreview: 'Voorbeeld van de import verbergen',
        imported: 'Overgenomen in het formulier. Sla op om het te bewaren.',
        info: 'Neemt het funded risico en het maximale aantal trades per venster van “{plan}” over in dit regelboek. De funded take profit schaalt mee met het risico, dus de funded reward multiple blijft gelijk. Er wordt niets opgeslagen tot je opslaat.',
        missing:
            'Je hebt nog geen tradingplan. <link>Maak er een aan in je profiel</link> om de risico-instellingen te importeren.',
        outcome: {
            applied: 'verandert',
            'ignored-zero': 'genegeerd',
            'not-stored': 'niet opgeslagen',
            rejected: 'geweigerd',
            scaled: 'verandert',
            unchanged: 'gelijk',
        },
        preview: 'Voorbeeld van de import tonen',
        region: 'Voorbeeld van de import',
        rule: {
            'Hard Rule 3': 'harde regel 3',
            'Hard Rule 5': 'harde regel 5',
            'Hard Rule 6': 'harde regel 6',
        },
        title: 'Importeren uit je trade-checklist',
        unreadable: '“{plan}” kon niet worden gelezen',
        unreadableDetail:
            'De opgeslagen instellingen zijn ongeldig, dus er wordt niets geïmporteerd. Open het plan eerst in je profiel en sla het op.',
    },
    lead: 'De gedocumenteerde regels die het sizingadvies als uitgangspunt gebruikt. Elke waarde die afwijkt van de skill staat in de lijst, met een voorbeeld van hoe je eigen regel boven het advies komt te staan.',
    loadFailed: 'Het regelboek kon niet worden geladen',
    metaDescription:
        'Je gedocumenteerde regels voor sizing en payouts, en overal waar ze afwijken van de skill.',
    metaTitle: 'Regelboek',
    overwrite: {
        button: 'Overschrijven met een nieuw regelboek',
        detail: 'Je opgeslagen regelboek kon niet worden gelezen. Als je opslaat, vervangt dit regelboek het opgeslagen regelboek.',
        title: 'Je begint met de standaardwaarden van de skill',
    },
    payout: {
        allowBelow: 'Een behouden cushion onder {rule} toestaan',
        breaks: 'Dit gaat in tegen {rule}',
        breaksDetail:
            'Neem nooit zoveel op dat er minder dan {minimum} cushion overblijft: dat is {rule}. Met deze uitzondering aan wordt een lagere behouden cushion opgeslagen en vermeld als afwijking van {rule}.',
    },
    reset: {
        button: 'Terugzetten naar de standaardwaarden van de skill',
        confirm: 'Terugzetten',
        description:
            'Hiermee verwijder je je opgeslagen regelboek. Elke waarde gaat terug naar de standaardwaarde van de skill, dus het regelboek wijkt niet meer af van de skill.',
        done: 'Regelboek teruggezet naar de standaardwaarden van de skill',
        title: 'Het regelboek terugzetten?',
    },
    reviewDay: 'Dag van de weekreview',
    riskUnit: {
        hint: 'De eenheid waarin risico in alle tools wordt getoond.',
        info: 'Je eigen instelling, geen regel van de skill, standaard {unit}.',
        label: 'Risico tonen als',
        option: {
            'account-dollars': 'Accountdollars',
            'ev-at-stake': 'EV op het spel',
            'fee-equivalent':
                'Equivalent in kosten (kosten van een nieuwe poging)',
        },
    },
    section: {
        alerts: 'Meldingen',
        bankroll: 'Bankroll en opschalen',
        display: 'Weergave',
        eval: 'Evalsizing',
        funded: 'Funded sizing',
        live: 'Live sizing',
        payouts: 'Payouts',
        plausibility: 'Aannemelijkheid',
        review: 'Review',
        samples: 'Hoeveelheid data',
        strategy: 'Strategie',
        targets: 'Doelen',
    },
    setting: {
        default:
            'Je eigen instelling, geen regel van de skill, standaard {value}.',
        optional:
            'Je eigen instelling, geen regel van de skill. Leeg betekent niet ingesteld.',
        source: 'Bron: {source}.',
        sourceDefault: 'Bron: {source}, standaard {value}.',
    },
    title: 'Regelboek',
    weekday: {
        friday: 'vrijdag',
        monday: 'maandag',
        saturday: 'zaterdag',
        sunday: 'zondag',
        thursday: 'donderdag',
        tuesday: 'dinsdag',
        wednesday: 'woensdag',
    },
};
