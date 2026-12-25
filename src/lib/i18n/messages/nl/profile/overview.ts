import { type profileOverviewMessages } from '~/lib/i18n/messages/en/profile/overview';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchProfileOverviewMessages: Translated<
    typeof profileOverviewMessages
> = {
    attention: {
        accountAndMore: '{account} en nog {count}',
        accounts: '{count, plural, one {# account} other {# accounts}}',
        assessmentAt:
            '{count, plural, one {Trade met {grade} om {time}} other {Laatste: trade met {grade} om {time}}}',
        emptyHint: 'Er is nu niets wat je hoeft te doen.',
        emptyTitle: 'Niets te doen',
        finishWorkout: 'Training afronden',
        planRulesChanged: 'Nieuwe planregels bekijken',
        recordOutcomes:
            '{count, plural, one {Resultaat vastleggen} other {{total} resultaten vastleggen}}',
        starterPlan: 'Kijk je startplan na',
        starterPlanHint: 'De checklist beoordeelt elke trade met dit plan.',
        stillOpen: '{name} staat nog open',
        title: 'Te doen',
    },
    calendar: {
        day: '{date}: {result}',
        description:
            'Altijd de laatste vijf weken. Verliesdagen zijn gestreept en vandaag heeft een duidelijkere rand. Kies een dag om de trades te zien.',
        noResult:
            '{date}: {count, plural, one {# trade} other {# trades}} zonder resultaat in R',
        noTrades: '{date}: geen trades',
        title: 'Resultaat per dag',
    },
    chart: {
        deviated: 'Afgeweken',
        empty: {
            'plan-followed':
                'Beoordeel een trade in de checklist om te zien hoe vaak je het plan volgt.',
            result: 'Beoordeel een trade in de checklist om je resultaat te zien.',
            workouts: 'Rond een training af om die hier te zien.',
        },
        emptyAction: {
            'plan-followed': 'Checklist starten',
            result: 'Checklist starten',
            workouts: 'Training starten',
        },
        emptyTitle: 'Niets in deze periode',
        emptyWorkoutsNote: 'De trainingen die je hebt afgerond.',
        followed: 'Gevolgd',
        measures: {
            'plan-followed': 'Plan gevolgd',
            result: 'Resultaat',
            workouts: 'Trainingen',
        },
        noDeviation: 'Geen afwijkingen in deze periode.',
        planNote: 'Hoe vaak je je plan hebt gevolgd.',
        resultNote: 'Je trades bij elkaar opgeteld. R is je risico per trade.',
        show: 'Tonen',
        title: 'Voortgang',
        topDeviation: 'Meest voorkomende afwijking: {deviation}.',
        total: 'Totaal',
        weekOf: 'Week van {date}',
        workoutsNote:
            '{count, plural, one {# set} other {# sets}} in deze periode.',
    },
    lead: '{date}: je trading en training.',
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
        start: 'Training starten',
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
        finish: 'Voorbereiding afmaken',
        progress: '{done} van {total} gedaan',
    },
    stats: {
        lastPayout: 'Laatste op {date} van {account}',
        noAccounts: 'Nog geen toegevoegd',
        noPayout: 'Geen payout in deze periode',
        noTrades: 'Geen trades in deze periode',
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
        grade: 'Beoordeling',
        notJudged: 'Nog niet beoordeeld',
        open: 'Open',
        plan: 'Plan',
        result: 'Resultaat',
        start: 'Checklist starten',
        title: 'Laatste trades',
        when: 'Wanneer',
    },
    welcome: 'Welkom. Begin met de eerste stap onder Te doen.',
};
