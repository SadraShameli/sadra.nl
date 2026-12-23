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
        'Account "{account}" is al gemodelleerd; wijzig het plan op de bewerkpagina',
    fundedAfterLifecycle:
        'De funded datum {fundedOn} ligt na de eerste vastgelegde gebeurtenis op {eventOn}, waarvoor de evaluatie al gehaald moet zijn; kies een funded datum op of voor die dag, of leg eerst vast dat de evaluatie is gehaald',
    implausibleLiveStart:
        'Account "{account}" heeft een startsaldo voor live dat niet in het plan is gedocumenteerd: {problems}{others, select, none {} other { (en nog {others} met een live start buiten het gedocumenteerde bereik)}}',
    ledgerOnlyCopyGroup:
        '{named, select, no {Dit kasboekaccount} other {Kasboekaccount "{account}"}} kan niet bij een copy group, omdat een copy group de omvang van gemodelleerde accounts samen bepaalt. Zet het eerst om naar een gemodelleerd plan, zodra het plan is gemodelleerd.',
    ledgerOnlyKept:
        'Account "{account}" is een kasboekaccount; zet het om naar een gemodelleerd plan in plaats van het plan te bewerken',
    ledgerOnlyPlanRules:
        '{named, select, no {Dit kasboekaccount} other {Kasboekaccount "{account}"}} kan geen wijziging krijgen waarvoor planregels nodig zijn. Zet het eerst om naar een gemodelleerd plan, zodra het plan is gemodelleerd.',
    ledgerOnlySnapshot:
        '{named, select, no {Dit kasboekaccount} other {Kasboekaccount "{account}"}} accepteert in een snapshot alleen {fields}; de andere velden zijn voor planregels die het account niet heeft. Zet het eerst om naar een gemodelleerd plan, zodra het plan is gemodelleerd.',
    mixedCopyGroup:
        'Copy group "{group}" zou deze fases mengen: {stages}. {memberStages, select, none {} other {De fase van de huidige leden is {memberStages}. }}{joining, plural, one {De fase van het nieuwe account is} other {De fase van de nieuwe accounts is}} {joiningStages}. Alle leden van een groep moeten in dezelfde fase zitten, ook inactieve en gearchiveerde leden.',
    modeledKept:
        'Account "{account}" is gemodelleerd en kan geen kasboekaccount worden',
    purchaseAfterEvent:
        'De aankoopdatum {purchasedOn} ligt na de eerste vastgelegde gebeurtenis op {earliestOn}; kies een aankoopdatum op of voor die dag',
    purchaseAfterViolation:
        'De aankoopdatum {purchasedOn} ligt na de eerste vastgelegde regelovertreding op {earliestOn}; kies een aankoopdatum op of voor die dag',
    repeatedImportLabel:
        'Twee rijen hebben hetzelfde label "{label}"; elk actief account heeft een eigen label nodig',
    stageMismatch:
        'De fase van account "{account}" is nu {stage}, maar deze beslissing is gemaakt voor {decisionStage}; laad het account opnieuw en bepaal de omvang nog een keer',
    upgradeChanges:
        '"{account}" omzetten naar {plan} wijzigt {changes}; bevestig de wijziging om door te gaan',
};

export const dutchDatabaseErrorMessages: Translated<
    typeof databaseErrorMessages
> = {
    accountLabelTaken:
        'Er is al een actief account met dit label; kies een ander label of archiveer het andere account',
    approvedBeforeRequested:
        'Een payout kan niet zijn goedgekeurd voordat die is aangevraagd',
    copyGroupNameTaken: 'Er is al een copy group met deze naam',
    duplicate: 'Dit item bestaat al',
    firmNameTaken: 'Een van je firms heeft deze naam al',
    firmStatusTaken: 'Deze firm heeft al een status; wijzig die',
    paidBeforeApproved:
        'Een payout kan niet zijn uitbetaald voordat die is goedgekeurd',
    reference:
        'De wijziging verwijst naar een item dat niet meer bestaat, of naar een item waar andere gegevens nog naar verwijzen',
    roundLabelTaken: 'Er is al een ronde met dit label',
    scenarioNameTaken: 'Er is al een opgeslagen scenario met deze naam',
    textTooLong: 'Een tekst is langer dan de database accepteert',
    valueOutOfRange:
        'Een waarde valt buiten wat de database accepteert (controle {constraint}); datums moeten echte dagen van 2000 tot en met 2100 zijn en bedragen binnen het bereik',
};

export const dutchEventErrorMessages: Translated<typeof eventErrorMessages> = {
    beforeFunded:
        'De datum {eventOn} van de gebeurtenis ligt voor de funded datum {fundedOn}, waarop het account de evaluatie haalde; kies een datum op of na die dag, of pas eerst de funded datum aan',
    beforeLatest:
        'De datum {eventOn} van de gebeurtenis ligt voor de laatst vastgelegde gebeurtenis op {latestOn}; leg gebeurtenissen vast op volgorde van datum',
    beforePurchase:
        'De datum {eventOn} van de gebeurtenis ligt voor de aankoopdatum {purchasedOn}; pas eerst de aankoopdatum aan',
    notSuspended:
        'Account "{account}" ({id}) is niet een van de accounts die de firm volgens het geverifieerde beleid opschort als een account live gaat',
    suspensionLeftOut:
        'Account "{account}" ({id}) is een van de accounts die de firm volgens het geverifieerde beleid opschort als een account live gaat; bevestig dit account ook, of leg de overgang naar live niet vast',
};

export const dutchNotOwnedErrorMessages: Translated<
    typeof notOwnedErrorMessages
> = {
    confirmedAccount:
        'Een account dat je hebt bevestigd is niet een van jouw accounts',
    copyGroup: 'De gekozen copy group is niet een van jouw copy groups',
    decision:
        'De beslissing over de omvang bij deze overtreding is niet een van jouw beslissingen',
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
        'Te veel wijzigingen in korte tijd; wacht een minuut en probeer het opnieuw',
    requests:
        'Te veel verzoeken in korte tijd; wacht een minuut en probeer het opnieuw',
};

export const dutchRoundErrorMessages: Translated<typeof roundErrorMessages> = {
    alreadyClosed: 'Ronde "{round}" is al gesloten op {closedOn}',
    budgetSpent:
        'Ronde "{round}" heeft al {spent, number, ::currency/USD unit-width-narrow .00} van het budget van {budget, number, ::currency/USD unit-width-narrow .00} uitgegeven; zet overrideRoundBudget aan om toch nog een account toe te voegen',
    closed: 'Ronde "{round}" is gesloten; open een nieuwe ronde of kies een andere',
    closesBeforeOpening:
        'Ronde "{round}" zou op {closedOn} sluiten, voordat die op {openedOn} opent; kies datums op volgorde',
    firmInUse:
        'Firm "{firm}" wordt nog gebruikt door een account, een ronde, een firmstatus of een overzicht van de firm; verplaats of verwijder die eerst',
    inUse: 'Ronde "{round}" heeft nog accounts; verplaats ze eerst naar een andere ronde of haal ze uit de ronde',
};

export const dutchSnapshotErrorMessages: Translated<
    typeof snapshotErrorMessages
> = {
    accountFix:
        '{problem} Dit staat ingesteld op het account, dus bewerk het account om het op te lossen; een snapshot kan het niet wijzigen.',
    alreadyStored:
        'Er is al een snapshot opgeslagen voor "{account}" op {asOf}; verwijder die eerst of gebruik een andere datum',
    eitherField:
        'Vul {field, select, dashboardFloorCents {de drawdown-ondergrens op het dashboard of het hoogste saldo tijdens een dag} other {het hoogste saldo tijdens een dag of de drawdown-ondergrens op het dashboard}} in: de ondergrens van dit plan loopt daarin mee',
    fieldEither: '{first} of {second}',
    fieldRequired: '{field} is verplicht',
    implausible:
        'De snapshot voor "{account}" op {asOf} past niet bij het account in de fase {stage}: {problems}{others, select, none {} other { (en nog {others} onwaarschijnlijke snapshots)}}{remedy, select, upgrade {; verwijder die snapshot voordat je het account omzet en voer een nieuwe in zodra het account het plan volgt} other {}}',
    missingFields:
        'De snapshot voor "{account}" op {asOf} mist wat het plan in de fase {stage} vereist: {fields}{others, select, none {} other { (en nog {others} snapshots met ontbrekende velden)}}{remedy, select, upgrade {; verwijder die snapshot voordat je het account omzet en voer een nieuwe in zodra het account het plan volgt} other {}}',
};

export const dutchViolationErrorMessages: Translated<
    typeof violationErrorMessages
> = {
    beforeDecision:
        'De datum {violationOn} van de overtreding ligt voor de gekoppelde beslissing over de omvang van {decidedOn}; kies een datum op of na die dag, of koppel geen beslissing',
    beforePurchase:
        'De datum {violationOn} van de overtreding ligt voor de aankoop van het account op {purchasedOn}; kies een datum op of na die dag',
    duplicate:
        'Voor deze beslissing over de omvang is al een andere overtreding van dit type vastgelegd ({kind}); bewerk die, of kies een ander type of een andere beslissing',
    inFuture:
        'De datum {violationOn} van de overtreding ligt in de toekomst; leg een overtreding vast zodra die is gebeurd',
    otherAccount:
        'De gekoppelde beslissing over de omvang hoort bij een ander account; koppel een beslissing van dit account, of geen',
};
