import { type profileOverviewMessages } from '~/lib/i18n/messages/en/profile/overview';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileOverviewMessages: Translated<
    typeof profileOverviewMessages
> = {
    activeSessions:
        '{count, plural, one {# actieve sessie} other {# actieve sessies}}',
    activity: {
        assessmentGraded: 'Beoordeling met cijfer {grade}',
        deviatedFromPlan: 'Afgeweken van het plan',
        emptyHint: 'Trades, trainingen en payouts verschijnen hier.',
        emptyTitle: 'Nog geen activiteit',
        exerciseRecord: 'PR {exercise}',
        feeds: {
            recent: 'Recent',
            records: 'PR’s',
        },
        followedPlan: 'Het plan gevolgd',
        journal: 'Journal',
        ledger: 'Kasboek',
        liftingHistory: 'Trainingsgeschiedenis',
        noRecords: 'Nog geen PR’s',
        noRecordsHint: 'Je persoonlijke records verschijnen hier.',
        outcomeRecorded: 'Resultaat vastgelegd',
        payoutReceived: 'Payout ontvangen',
        personalRecord: 'Persoonlijk record',
        reps: '{count, plural, one {# rep} other {# reps}}',
        setsAndDuration:
            '{count, plural, one {# set} other {# sets}}, {duration}',
        title: 'Activiteit',
        weightForReps:
            '{weight} voor {count, plural, one {# rep} other {# reps}}',
    },
    attention: {
        accountAndMore: '{account} en nog {count}',
        assessmentAt:
            '{count, plural, one {Beoordeling {grade} om {time}} other {Laatste: beoordeling {grade} om {time}}}',
        emptyHint: 'Er is nu niets wat je hoeft te doen.',
        emptyTitle: 'Alles bijgewerkt',
        finishWorkout: 'Training afronden',
        planRulesChanged: 'Planregels gewijzigd',
        recordOutcomes:
            '{count, plural, one {Resultaat vastleggen} other {{total} resultaten vastleggen}}',
        stillOpen: '{name} staat nog open',
        title: 'Vraagt aandacht',
    },
    emailSubscriptions: 'E-mailabonnementen',
    greetings: {
        afternoon: 'Goedemiddag',
        evening: 'Goedenavond',
        morning: 'Goedemorgen',
    },
    greetingsByName: {
        afternoon: 'Goedemiddag, <emphasis>{name}</emphasis>',
        evening: 'Goedenavond, <emphasis>{name}</emphasis>',
        morning: 'Goedemorgen, <emphasis>{name}</emphasis>',
    },
    loading: 'Je overzicht laden',
    planFollowed: {
        dayFollowed: '{date}: bij {followed} van de {total} het plan gevolgd',
        dayWithoutTrades: '{date}: geen trades',
        deviations: 'Meest voorkomende afwijkingen',
        emptyHint:
            'Leg een resultaat vast om te zien hoe vaak je het plan volgt.',
        emptyTitle: 'Geen trades in deze periode',
        followedOf:
            'Bij {followed} van de {total, plural, one {# trade} other {# trades}} het plan gevolgd',
        noDeviations: 'Geen afwijkingen vastgelegd.',
        range: 'Periode',
        ranges: {
            '7-days': '7 dagen',
            '28-days': '28 dagen',
            '90-days': '90 dagen',
        },
        title: 'Plan gevolgd',
        trades: '{count, plural, one {# trade} other {# trades}}',
        weekFollowed:
            'Week vanaf {date}: bij {followed} van de {total} het plan gevolgd',
        weekWithoutTrades: 'Week vanaf {date}: geen trades',
    },
    planResult: {
        deviated: 'Afgeweken',
        followed: 'Gevolgd',
        noOutcome: 'Geen resultaat',
    },
    prep: {
        checksLeft: 'Nog {count, plural, one {# check} other {# checks}}',
        createPlan: 'Plan maken',
        finish: 'Afronden',
        noPlan: 'Nog geen tradingplan',
        noPlanHint: 'Je dagelijkse voorbereiding begint met een tradingplan.',
        open: 'Open',
        progressOn: 'Voor {date}: {done} van de {total} gedaan.',
        progressToday: 'Vandaag {done} van de {total} gedaan.',
        ready: 'Klaar voor de open',
        title: 'Pre-marketvoorbereiding',
        view: 'Bekijken',
    },
    runChecklist: 'Checklist doorlopen',
    sets: '{count, plural, one {# set} other {# sets}}',
    today: 'Vandaag',
    totals: {
        devices: 'Apparaten',
        propAccounts: 'Prop-accounts',
        title: 'Totalen',
        tradingPlans: 'Tradingplannen',
        workouts: 'Trainingen',
    },
    week: {
        assessmentAt: 'Beoordeling, {time}',
        calendar: 'Kalender',
        chooseAnotherDay: 'Kies een andere dag.',
        day: 'Dag',
        emptyTitles: {
            all: 'Niets gelogd',
            lifting: 'Geen trainingen op deze dag',
            trading: 'Geen trades op deze dag',
        },
        entry: 'Item',
        filters: {
            all: 'Alles',
            lifting: 'Krachttraining',
            trading: 'Trading',
        },
        graded: 'Cijfer {grade}',
        hiddenByFilter: 'Verborgen door het filter: {hidden}.',
        openSpan: '{start}, niet afgerond',
        result: 'Resultaat',
        show: 'Tonen',
        span: '{start} tot {end}',
        title: 'Laatste 7 dagen',
        tradesAssessed:
            '{count, plural, one {# trade beoordeeld} other {# trades beoordeeld}}',
        workoutCount: '{count, plural, one {# training} other {# trainingen}}',
    },
};
