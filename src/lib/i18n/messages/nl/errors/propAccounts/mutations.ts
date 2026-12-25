import type {
    accountMutationErrorMessages,
    databaseErrorMessages,
    eventErrorMessages,
    notOwnedErrorMessages,
    rateLimitErrorMessages,
    roundErrorMessages,
    snapshotErrorMessages,
    violationErrorMessages,
} from '~/lib/i18n/messages/en/errors/propAccounts/mutations';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountMutationErrorMessages: Translated<
    typeof accountMutationErrorMessages
> = {
    alreadyModeled:
        '“{account}” heeft al een plan. Wijzig het op de bewerkpagina',
    fundedAfterLifecycle:
        'De datum waarop het account funded werd ({fundedOn}) ligt na de eerste gebeurtenis op {eventOn}. Kies een eerdere datum, of leg eerst vast dat je de eval hebt gehaald',
    implausibleLiveStart:
        'Het beginsaldo van live account “{account}” past niet bij het plan: {problems}{others, select, none {} other { (nog {others} accounts hebben dit ook)}}',
    ledgerOnlyCopyGroup:
        'Van {named, select, no {dit account} other {“{account}”}} houd je alleen het geld bij, dus het kan niet bij een copy group. Kies eerst een plan voor het account.',
    ledgerOnlyKept:
        '“{account}” heeft nog geen plan. Kies eerst een plan voor het account',
    ledgerOnlyPlanRules:
        'Van {named, select, no {dit account} other {“{account}”}} houd je alleen het geld bij, dus deze wijziging kan niet. Kies eerst een plan voor het account.',
    ledgerOnlySnapshot:
        'Van {named, select, no {dit account} other {“{account}”}} houd je alleen het geld bij, dus bij een saldo horen alleen {fields}. Kies eerst een plan voor het account om meer in te vullen.',
    mixedCopyGroup:
        'Alle accounts van copy group “{group}” moeten in dezelfde fase zitten, ook gesloten en gearchiveerde. Dit zou {stages} mengen: {memberStages, select, none {} other {de groep is {memberStages}, }}{joining, plural, one {het nieuwe account is} other {de nieuwe accounts zijn}} {joiningStages}.',
    modeledKept:
        '“{account}” heeft een plan, dus je kunt er niet alleen het geld van bijhouden',
    purchaseAfterEvent:
        'De datum waarop je het account kocht ({purchasedOn}) ligt na de eerste gebeurtenis op {earliestOn}. Kies een eerdere datum',
    purchaseAfterViolation:
        'De datum waarop je het account kocht ({purchasedOn}) ligt na de eerste regelovertreding op {earliestOn}. Kies een eerdere datum',
    repeatedImportLabel:
        'Twee regels hebben dezelfde naam “{label}”. Geef elk actief account een eigen naam',
    stageMismatch:
        '“{account}” is nu {stage}, maar dit risico is gekozen voor {decisionStage}. Herlaad de pagina en kies het risico opnieuw',
    upgradeChanges:
        '“{account}” wijzigen naar {plan} wijzigt ook {changes}. Bevestig dit om door te gaan',
};

export const dutchDatabaseErrorMessages: Translated<
    typeof databaseErrorMessages
> = {
    accountLabelTaken:
        'Je hebt al een actief account met deze naam. Kies een andere naam of archiveer het andere account',
    approvedBeforeRequested:
        'Een payout kan niet zijn goedgekeurd voordat die is aangevraagd',
    copyGroupNameTaken: 'Je hebt al een copy group met deze naam',
    duplicate: 'Dit is al opgeslagen',
    firmNameTaken: 'Een van je firms heeft deze naam al',
    firmStatusTaken: 'Deze firm heeft al een status. Wijzig die',
    paidBeforeApproved:
        'Een payout kan niet zijn uitbetaald voordat die is goedgekeurd',
    reference:
        'Iets waar dit bij hoort bestaat niet meer, of andere gegevens gebruiken dit nog. Herlaad de pagina',
    roundLabelTaken: 'Je hebt al een ronde met deze naam',
    scenarioNameTaken: 'Je hebt al een scenario met deze naam',
    textTooLong: 'Een tekst is te lang. Maak hem korter',
    valueOutOfRange:
        'Een datum of een bedrag kan niet. Gebruik datums van 2000 tot en met 2100 en kleinere bedragen',
};

export const dutchEventErrorMessages: Translated<typeof eventErrorMessages> = {
    beforeFunded:
        'Deze gebeurtenis ({eventOn}) ligt voor de dag waarop het account funded werd ({fundedOn}). Kies een latere datum, of wijzig de datum waarop het account funded werd',
    beforeLatest:
        'Deze gebeurtenis ({eventOn}) ligt voor de laatste ({latestOn}). Leg gebeurtenissen vast op volgorde van datum',
    beforePurchase:
        'Deze gebeurtenis ({eventOn}) ligt voor de dag waarop je het account kocht ({purchasedOn}). Wijzig eerst die datum',
    notSuspended:
        'Deze firm schort “{account}” niet op als een account live gaat',
    suspensionLeftOut:
        'Deze firm schort ook “{account}” op als een account live gaat. Bevestig dat account ook',
};

export const dutchNotOwnedErrorMessages: Translated<
    typeof notOwnedErrorMessages
> = {
    confirmedAccount:
        'Een account dat je hebt bevestigd is niet een van jouw accounts',
    copyGroup: 'De gekozen copy group is niet een van jouw copy groups',
    decision:
        'De risicobeslissing bij deze overtreding is niet een van jouw beslissingen',
    firm: 'De gekozen firm is niet een van jouw firms',
    replacedAccount:
        'Het account dat door dit account wordt vervangen is niet een van jouw accounts',
    round: 'De gekozen ronde is niet een van jouw rondes',
    violationAccount:
        'Het account van deze overtreding is niet een van jouw accounts',
};

export const dutchRateLimitErrorMessages: Translated<
    typeof rateLimitErrorMessages
> = {
    changes:
        'Te veel wijzigingen in korte tijd. Wacht een minuut en probeer het opnieuw',
    requests:
        'Te veel verzoeken in korte tijd. Wacht een minuut en probeer het opnieuw',
};

export const dutchRoundErrorMessages: Translated<typeof roundErrorMessages> = {
    alreadyClosed: 'Ronde “{round}” is al gesloten op {closedOn}',
    budgetSpent:
        'Ronde “{round}” heeft al {spent, number, ::currency/USD unit-width-narrow .00} van het budget van {budget, number, ::currency/USD unit-width-narrow .00} uitgegeven. Zet “Meer dan het budget van de ronde toestaan” aan om nog een account toe te voegen',
    closed: 'Ronde “{round}” is gesloten. Open een nieuwe ronde of kies een andere',
    closesBeforeOpening:
        'Ronde “{round}” zou op {closedOn} sluiten, voordat die op {openedOn} opent. Kies een latere einddatum',
    firmInUse:
        '“{firm}” wordt nog gebruikt door een account, een ronde, een status of een totaal van de firm. Wijzig of verwijder die eerst',
};

export const dutchSnapshotErrorMessages: Translated<
    typeof snapshotErrorMessages
> = {
    accountFix:
        '{problem} Je kunt dit wijzigen op de bewerkpagina van het account.',
    alreadyStored:
        '“{account}” heeft al een saldo op {asOf}. Wijzig dat of kies een andere datum',
    eitherField:
        'Vul {field, select, dashboardFloorCents {de drawdownlimiet die de firm toont of het hoogste saldo tijdens een dag} other {het hoogste saldo tijdens een dag of de drawdownlimiet die de firm toont}} in: de limiet van dit plan beweegt daarmee mee',
    fieldEither: '{first} of {second}',
    fieldRequired:
        '{field, select, asOf {Kies een datum.} balanceAtLastPayoutCents {Vul het saldo na de laatste payout in.} balanceCents {Vul het saldo in.} cumulativePayoutCents {Vul het totaal van de ontvangen payouts in.} cycleBestDayProfitCents {Vul de winst van je beste dag sinds de laatste payout in.} dashboardFloorCents {Vul de drawdownlimiet in die de firm toont.} evalBestDayProfitCents {Vul de winst van je beste dag in de eval in.} floorAtLastPayoutCents {Vul de drawdownlimiet na de laatste payout in.} highestEodBalanceCents {Vul het hoogste saldo aan het einde van een dag in.} highestIntradayBalanceCents {Vul het hoogste saldo tijdens een dag in.} lastPayoutOn {Kies de datum van de laatste payout.} lastTradedOn {Kies de datum van de laatste trade.} payoutsTaken {Vul het aantal payouts in.} qualifyingDaysSinceLastPayout {Vul het aantal payoutdagen sinds de laatste payout in.} tradingDays {Vul het aantal handelsdagen in.} other {Vul dit veld in.}}',
    implausible:
        'Het saldo van “{account}” op {asOf} past niet bij het account ({stage}). {problems}{others, select, none {} other { Dit geldt ook voor nog {others} saldo’s.}}{remedy, select, upgrade { Verwijder dat saldo eerst, en vul een nieuw saldo in nadat je het plan hebt gekozen.} other {}}',
    missingFields:
        'Het saldo van “{account}” op {asOf} is niet compleet ({stage}). Er ontbreekt: {fields}.{others, select, none {} other { Bij nog {others} saldo’s ontbreekt ook iets.}}{remedy, select, upgrade { Verwijder dat saldo eerst, en vul een nieuw saldo in nadat je het plan hebt gekozen.} other {}}',
};

export const dutchViolationErrorMessages: Translated<
    typeof violationErrorMessages
> = {
    beforeDecision:
        'Deze overtreding ({violationOn}) ligt voor de risicobeslissing van {decidedOn}. Kies een latere datum, of koppel geen beslissing',
    beforePurchase:
        'Deze overtreding ({violationOn}) ligt voor de dag waarop je het account kocht ({purchasedOn}). Kies een latere datum',
    duplicate:
        'Deze overtreding is al vastgelegd bij deze risicobeslissing ({kind}). Wijzig die, of kies een andere soort of beslissing',
    inFuture:
        'De datum {violationOn} ligt in de toekomst. Kies vandaag of een eerdere dag',
    otherAccount:
        'Deze risicobeslissing hoort bij een ander account. Kies een beslissing van dit account, of geen',
};
