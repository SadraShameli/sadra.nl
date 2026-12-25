import { type accountDetailFormMessages } from '~/lib/i18n/messages/en/propAccountDetail/form';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailFormMessages: Translated<
    typeof accountDetailFormMessages
> = {
    addedToast: '{account} toegevoegd.',
    backToAccounts: 'Prop-accounts',
    cancel: 'Annuleren',
    convention: {
        hint: 'Gebruik dezelfde telling voor elk saldo hieronder.',
        label: 'Hoe je firm het saldo toont',
        option: {
            nominal: 'Begint bij de accountgrootte',
            'zero-based': 'Begint bij $ 0',
        },
    },
    create: 'Account toevoegen',
    details: {
        alias: 'Naam bij de firm',
        aliasHint:
            'Bijvoorbeeld de laatste 4 cijfers van het accountnummer. Vul nooit een wachtwoord in.',
        copyGroup: 'Copy group',
        copyGroupHint:
            'Alle accounts in een groep moeten in dezelfde fase zitten.',
        copyGroupNone: 'Geen',
        firstFundedTradeOn: 'Eerste funded trade',
        fundedOn: 'Funded sinds',
        label: 'Naam',
        more: 'Meer details',
        moreDescription: 'Copy group, ronde, tags en notities.',
        notes: 'Notities',
        overrideBudget: 'Meer dan het budget van de ronde toestaan',
        overrideBudgetHint:
            'Voegt het account aan de ronde toe, ook als het budget op is.',
        purchasedOn: 'Gekocht op',
        replaces: 'Vervangt account',
        replacesHint:
            'Het verloren of gesloten account waarvoor dit in de plaats komt.',
        replacesNone: 'Geen',
        round: 'Ronde',
        roundClosed: '{round} (gesloten)',
        roundHint: 'Een groep accounts die je samen koopt met één budget.',
        roundNone: 'Geen',
        tags: 'Tags',
        tagsExample: 'Bijvoorbeeld: ochtend, tweede poging',
        title: 'Details',
    },
    firmsConsequence: 'Je eigen firms verschijnen zodra ze geladen zijn.',
    fold: {
        hide: 'Verbergen',
        hideNamed: '{title} verbergen',
        show: 'Tonen',
        showNamed: '{title} tonen',
    },
    ledgerOnly: {
        accountSizeHint: 'Elke grootte, in hele dollars.',
        note: 'Je houdt hier alleen het geld bij; er is geen advies.',
        plan: 'Plan',
        planHint: 'De naam die je firm gebruikt.',
        toggle: 'Mijn firm of grootte staat niet in de lijst',
    },
    liveStart: {
        hint: 'Het saldo waarmee het live account begon.',
        label: 'Livesaldo aan het begin',
    },
    noun: {
        accounts: 'je accounts',
        copyGroups: 'je copy groups',
        rounds: 'je rondes',
    },
    payoutNotice: {
        belowMinimum:
            'Het minimum van de firm is {minimum}, meer dan jouw {override}, dus dat bedrag wordt gebruikt.',
        replaces:
            'Je {override} wordt voor dit account gebruikt in plaats van het bedrag in je regelboek.',
    },
    personalRule: {
        dailyLossLimitCents: {
            hint: 'Strenger dan de limiet van de firm.',
            label: 'Limiet voor dagverlies',
        },
        dailyProfitCapCents: {
            label: 'Winst om te stoppen',
        },
        maxRiskPerTradeCents: {
            hint: 'Strenger dan je regelboek.',
            label: 'Risico per trade, hoogstens',
        },
        maxTradesPerDay: {
            label: 'Trades per dag',
        },
        payoutRequestOverrideCents: {
            hint: 'Gebruikt in plaats van het bedrag in je regelboek.',
            label: 'Bedrag per payout',
        },
        retainedCushionCents: {
            hint: 'Meer dan in je regelboek.',
            label: 'Buffer die je houdt',
        },
    },
    personalRulesDescription:
        'Alleen voor dit account, als ze strenger zijn dan je regelboek.',
    personalRulesTitle: 'Je eigen limieten',
    picker: {
        add: 'Firm toevoegen',
        group: {
            listed: 'Bekende firms',
            own: 'Je eigen firms',
        },
        nameAndAdd: 'Vul de naam van de firm in en voeg hem toe.',
        newFirm: 'Andere firm',
        newFirmName: 'Naam van de firm',
        pick: 'Kies een firm',
    },
    plan: {
        accountSize: 'Accountgrootte',
        changeStage: 'Wijzig de fase of status bij Logboek',
        firm: 'Firm',
        instantFunded: 'Dit plan heeft geen eval.',
        lossLimit: 'Limiet voor dagverlies',
        lossLimitOption: {
            with: 'Met limiet voor dagverlies',
            without: 'Zonder limiet voor dagverlies',
        },
        missingLossLimit: 'Kies met of zonder limiet voor dagverlies.',
        missingPayoutKind: 'Kies een soort payout.',
        options: 'Extra opties',
        optionTakes: 'Met de {option}',
        payoutKind: 'Soort payout',
        pickOne: 'Kies',
        pickPlan: 'Kies een plan',
        pickSize: 'Kies een grootte',
        pickStage: 'Kies een fase',
        planAndVariant: 'Plan',
        stage: 'Fase',
        tag: {
            'call-up-only': 'Op uitnodiging',
            discontinued: 'Niet meer te koop',
            'instant-funded': 'Geen eval',
        },
        title: 'Firm en plan',
        unmodeledSize: '{size} (hier niet bekend)',
    },
    readOnly: {
        archived: 'Gearchiveerd',
        liveStart: 'Livesaldo aan het begin',
        title: 'Je kunt dit account alleen bekijken',
        yes: 'Ja',
    },
    save: 'Opslaan',
    savedToast: '{account} opgeslagen.',
    snapshot: {
        check: 'Controleer eerst dit saldo',
        enterNow: 'Vul nu het saldo van vandaag in',
        hideOptional: 'Optionele cijfers verbergen',
        initial: 'Eerste saldo',
        ledgerOnlyNotice:
            'Je houdt hier alleen het geld bij, dus dit saldo wordt niet met planregels vergeleken.',
        misfit: 'Dit saldo past niet bij het account',
        previousValue: 'Op {date} was dit {value}.',
        saveFailed: 'Het account is opgeslagen, maar het saldo niet: {reason}',
        showOptional:
            '{count, plural, one {{count, number} optioneel cijfer tonen} other {{count, number} optionele cijfers tonen}}',
    },
    wrongFields:
        '{count, plural, one {{count, number} veld klopt nog niet} other {{count, number} velden kloppen nog niet}}',
};
