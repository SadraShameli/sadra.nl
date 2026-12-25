import { type profileOverviewMessages } from '~/lib/i18n/messages/en/profile/overview';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileOverviewMessages: Translated<
    typeof profileOverviewMessages
> = {
    attention: {
        accountAndMore: '{account} en nog {count}',
        assessmentAt:
            '{count, plural, one {Beoordeling {grade} om {time}} other {Laatste: beoordeling {grade} om {time}}}',
        emptyHint: 'Er is nu niets wat je hoeft te doen.',
        emptyTitle: 'Niets te doen',
        finishWorkout: 'Training afronden',
        planRulesChanged: 'De regels van je plan zijn gewijzigd',
        recordOutcomes:
            '{count, plural, one {Resultaat vastleggen} other {{total} resultaten vastleggen}}',
        stillOpen: '{name} staat nog open',
        title: 'Te doen',
    },
    calendar: {
        day: '{date}: {result}',
        description:
            'Je laatste vijf weken. Kies een dag om de trades te zien.',
        noTrades: '{date}: geen trades',
        title: 'Resultaat per dag',
    },
    chart: {
        deviated: 'Afgeweken',
        empty: {
            'plan-followed':
                'Leg een resultaat vast om te zien hoe vaak je het plan volgt.',
            result: 'Leg een resultaat met R vast om je resultaat te zien.',
            workouts: 'Rond een training af om die hier te zien.',
        },
        emptyTitle: 'Niets in deze periode',
        followed: 'Gevolgd',
        measures: {
            'plan-followed': 'Plan gevolgd',
            result: 'Resultaat',
            workouts: 'Trainingen',
        },
        noDeviation: 'Geen afwijkingen in deze periode.',
        resultNote: 'Je trades bij elkaar opgeteld, in R.',
        show: 'Tonen',
        topDeviation: 'Meest voorkomende afwijking: {deviation}.',
        workoutsNote:
            '{count, plural, one {# set} other {# sets}} in deze periode.',
    },
    lifting: {
        emptyHint: 'Je trainingen en records verschijnen hier.',
        emptyTitle: 'Nog geen trainingen',
        next: 'Volgende',
        personalRecord: 'Persoonlijk record',
        position: 'Week {week}, dag {day}',
        record: 'Record {exercise}',
        reps: '{count, plural, one {# herhaling} other {# herhalingen}}',
        sets: '{count, plural, one {# set} other {# sets}}',
        setsAndDuration:
            '{count, plural, one {# set} other {# sets}}, {duration}',
        title: 'Krachttraining',
        weightForReps:
            '{weight} voor {count, plural, one {# herhaling} other {# herhalingen}}',
    },
    period: 'Periode',
    periods: {
        '7-days': 'Laatste 7 dagen',
        '28-days': 'Laatste 28 dagen',
        '90-days': 'Laatste 90 dagen',
    },
    prep: {
        createPlan: 'Voeg een tradingplan toe',
        finish: 'Maak je voorbereiding af',
        noPlanHint: 'Je dagelijkse voorbereiding begint met een tradingplan.',
        progressOn: 'Voor {date}: {done} van de {total} gedaan.',
        progressToday: 'Vandaag {done} van de {total} gedaan.',
    },
    stats: {
        lastPayout: 'Laatste op {date} van {account}',
        noAccounts: 'Nog geen toegevoegd',
        noPayout: 'Geen payout in 90 dagen',
        openWorkouts: '{count, plural, one {# nog open} other {# nog open}}',
        paidOut: 'Uitbetaald',
        partOf: '{part} van de {total} trades',
        planFollowed: 'Plan gevolgd',
        propAccounts: 'Prop-accounts',
        result: 'Resultaat',
        sets: '{count, plural, one {# set} other {# sets}}',
        trades: '{count, plural, one {# trade} other {# trades}}',
        winRate: 'Winstpercentage',
        workouts: 'Trainingen',
    },
    title: 'Overzicht',
    today: 'Vandaag',
    trades: {
        deviated: 'Afgeweken',
        emptyHint:
            'Trades die je in de checklist beoordeelt, verschijnen hier.',
        emptyTitle: 'Nog geen trades',
        followed: 'Gevolgd',
        grade: 'Cijfer',
        notJudged: 'Nog niet beoordeeld',
        open: 'Open',
        plan: 'Plan',
        result: 'Resultaat',
        title: 'Laatste trades',
        when: 'Wanneer',
    },
};
