import { type liftingPagesMessages } from '~/lib/i18n/messages/en/lifting/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingPagesMessages: Translated<
    typeof liftingPagesMessages
> = {
    analytics: {
        lead: 'Hoe vaak je traint en hoeveel je tilt.',
    },
    body: {
        lead: 'Je gewicht en lichaamsmaten in de tijd.',
    },
    exercise: {
        metaDescription: 'Je sets en records van deze oefening.',
    },
    exercises: {
        lead: 'Alle oefeningen, met je records per oefening.',
        metaDescription: 'Alle oefeningen, met je records per oefening.',
        title: 'Oefeningen',
    },
    goals: {
        lead: 'Stel een doel in en volg je voortgang.',
    },
    history: {
        lead: 'Al je trainingen, de nieuwste eerst.',
        title: 'Geschiedenis',
    },
    log: {
        lead: 'Leg de sets vast van de training die je nu doet.',
    },
    program: {
        metaDescription: 'De weken, dagen en sets van dit programma.',
    },
    programs: {
        lead: 'Volg een programma of maak je eigen programma.',
        metaDescription: 'Volg een programma of maak je eigen programma.',
        title: 'Programma’s',
    },
    routines: {
        lead: 'Trainingen die je hebt bewaard om opnieuw te doen.',
        metaDescription: 'Trainingen die je hebt bewaard om opnieuw te doen.',
    },
    section: 'Krachttraining',
    today: {
        lead: 'Je volgende training, records en voortgang.',
        metaDescription:
            'Houd je trainingen bij, volg programma’s en zie je voortgang.',
    },
    workout: {
        metaDescription: 'De oefeningen en sets van deze training.',
    },
};
