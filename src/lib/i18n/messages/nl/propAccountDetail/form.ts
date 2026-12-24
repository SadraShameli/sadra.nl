import { type accountDetailFormMessages } from '~/lib/i18n/messages/en/propAccountDetail/form';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailFormMessages: Translated<
    typeof accountDetailFormMessages
> = {
    addedToast: '{account} toegevoegd',
    backToAccounts: 'Terug naar de accounts',
    cancel: 'Annuleren',
    convention: {
        hint: 'Hoe het dashboard van de firm het saldo van dit account toont. Vul elk saldo hieronder op dezelfde manier in.',
        label: 'Saldo op het dashboard',
        option: {
            nominal: 'Nominaal: het dashboard begint bij de accountgrootte',
            'zero-based': 'Vanaf nul: het dashboard begint bij $\u{A0}0',
        },
    },
    create: 'Account toevoegen',
    details: {
        alias: 'Alias',
        aliasHint:
            'Een niet-geheime aanduiding om het account te herkennen, zoals de laatste 4 tekens van het nummer. Plak hier nooit inloggegevens, wachtwoorden of API-sleutels.',
        copyGroup: 'Copy group',
        copyGroupHint:
            'Alle accounts in een groep moeten in dezelfde fase zitten.',
        copyGroupNone: 'Geen (apart getraded)',
        firstFundedTradeOn: 'Eerste funded trade op',
        fundedOn: 'Funded op',
        label: 'Label',
        notes: 'Notities',
        overrideBudget: 'Budget van de ronde negeren',
        overrideBudgetHint:
            'Voegt dit account aan de ronde toe, ook als het budget van de ronde al op is.',
        purchasedOn: 'Gekocht op',
        replaces: 'Vervangt account',
        replacesHint:
            'Het verloren of gesloten account dat door dit account wordt vervangen, als dat er is.',
        replacesNone: 'Geen',
        round: 'Ronde',
        roundClosed: '{round} (gesloten)',
        roundHint:
            'Groepeert de uitgaven en payouts van dit account onder het budget van een ronde. Alleen je eigen open rondes nemen nieuwe leden aan.',
        roundNone: 'Geen (niet in een ronde)',
        tags: 'Tags',
        tagsHint: 'Scheid tags met komma’s.',
        title: 'Details',
    },
    firmsConsequence:
        'Je kunt nog steeds een account toevoegen bij een firm uit de lijst; een firm die je zelf hebt toegevoegd staat pas in de keuzelijst als dit is geladen.',
    fixFields: 'Herstel de gemarkeerde velden voordat je opslaat',
    fixSnapshot: 'Herstel de eerste snapshot voordat je opslaat',
    ledgerOnly: {
        accountSize: 'Accountgrootte ($)',
        accountSizeHint:
            'Elke grootte, in hele dollars, zoals de firm hem verkocht.',
        locked: 'Dit is een kasboekaccount. Zet het op de accountpagina om zodra het plan is gemodelleerd.',
        note: 'De engine waardeert een kasboekaccount nooit. Het telt mee in je cijfers over uitgaven, payouts, firms en de funnel, maar krijgt geen sizingadvies, geen meldingen over planregels en geen copy group. Zet het om naar een gemodelleerd plan zodra het plan is gemodelleerd.',
        plan: 'Plan',
        planHint: 'De naam van het plan zoals de firm die toont.',
        statusNote:
            'Leg vast dat het account verloren, gesloten of afgerond is bij Gebeurtenissen op de accountpagina; een funded reset vraagt een gemodelleerd plan.',
        toggle: 'Firm niet in de lijst of grootte niet gemodelleerd',
    },
    liveStart: {
        hint: 'Het saldo waarmee het live account begon of is overgezet.',
        label: 'Live-startsaldo ($)',
    },
    loading: 'Account laden',
    noun: {
        accounts: 'je accounts',
        copyGroups: 'je copy groups',
        rounds: 'je rondes',
    },
    payoutNotice: {
        belowMinimum:
            'Het minimum van de firm van {minimum} ligt boven jouw {override}, dus elke aanvraag gebruikt het minimum van de firm.',
        replaces:
            'Je payout-aanvraag van {override} vervangt voor dit account de grootte uit het regelboek. Het is geen strengere limiet: een andere payoutgrootte verandert zowel de overleving als het inkomen, dus vergelijk hem met de resultaten voor payoutgroottes voordat je erop vertrouwt.',
    },
    personalRule: {
        dailyLossLimitCents: {
            hint: 'Je eigen daily loss limit, strenger dan die van de firm.',
            label: 'Daily loss limit',
        },
        dailyProfitCapCents: {
            hint: 'Stop voor die dag met traden zodra deze winst is bereikt.',
            label: 'Daily profit cap',
        },
        maxRiskPerTradeCents: {
            hint: 'Je eigen limiet op het dollarrisico van één trade. Maakt de gedocumenteerde regel alleen strenger.',
            label: 'Maximaal risico per trade',
        },
        maxTradesPerDay: {
            hint: 'Hoogstens dit aantal trades op één dag.',
            label: 'Trades per dag',
        },
        payoutRequestOverrideCents: {
            hint: 'Vervangt voor dit account de payoutgrootte uit het regelboek. Het minimum van de firm blijft gelden.',
            label: 'Grootte van de payout-aanvraag',
        },
        retainedCushionCents: {
            hint: 'Cushion die je na elke payout boven de ondergrens houdt. Alleen een hogere waarde dan in het regelboek maakt dit strenger.',
            label: 'Behouden cushion',
        },
    },
    personalRulesTitle: 'Persoonlijke strengere regels',
    picker: {
        add: 'Firm toevoegen',
        group: {
            listed: 'Firms in de lijst',
            own: 'Je eigen firms',
        },
        newFirm: 'Firm niet in de lijst',
        newFirmPlaceholder: 'Naam van de firm',
        pick: 'Kies de firm',
    },
    plan: {
        accountSize: 'Accountgrootte',
        firm: 'Firm',
        instantFunded:
            'Dit plan is direct funded, dus het heeft geen evaluatiefase.',
        noOptIns: 'Dit plan biedt geen extra opties.',
        options: 'Planopties',
        optionTakes: 'Neemt de {option}',
        pickPlan: 'Kies een plan',
        planAndVariant: 'Plan en variant',
        stage: 'Fase',
        stageAndStatus: 'Fase: {stage}, status: {status}',
        stageHint:
            'Fase en status wijzigen via gebeurtenissen op de accountpagina, niet hier.',
        tag: {
            'call-up-only': 'alleen op uitnodiging',
            discontinued: 'niet meer te koop',
            'instant-funded': 'direct funded',
        },
        title: 'Firm en plan',
        unmodeledSize: {
            'ledger-only': '{size} (alleen kasboek)',
            modeled: '{size} (niet gemodelleerd)',
        },
    },
    readOnly: {
        archived: 'Gearchiveerd',
        liveStart: 'Live-startsaldo',
        title: 'Dit account is alleen-lezen',
        yes: 'Ja',
    },
    save: 'Wijzigingen opslaan',
    savedToast: '{account} opgeslagen',
    snapshot: {
        check: 'Controleer deze snapshot voordat je opslaat',
        enterNow: 'Voer het saldo van vandaag nu in',
        initial: 'Eerste snapshot',
        ledgerOnlyNotice:
            'Dit is een kasboekaccount, dus deze snapshot wordt niet tegen planregels gecontroleerd: hij wordt opgeslagen zoals je hem invult. Een gemodelleerd plan heeft velden nodig die een snapshot van een kasboekaccount niet kan bevatten, zoals handelsdagen, dus verwijder de snapshots voordat je het account naar een gemodelleerd plan omzet.',
        misfit: 'Deze snapshot past niet bij het account',
        saveFailed:
            'Het account is opgeslagen, maar de snapshot niet: {reason}',
    },
};
