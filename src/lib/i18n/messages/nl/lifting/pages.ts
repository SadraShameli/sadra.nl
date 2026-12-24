import { type liftingPagesMessages } from '~/lib/i18n/messages/en/lifting/pages';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingPagesMessages: Translated<
    typeof liftingPagesMessages
> = {
    analytics: {
        lead: 'Volume, frequentie en krachtcurves.',
        metaDescription: 'Grafieken, PR’s, volume en frequentie.',
        metaTitle: 'Analyse van je krachttraining',
        title: 'Analyse',
    },
    body: {
        lead: 'Houd je lichaamsgewicht en omtrekmaten bij.',
        title: 'Lichaam',
    },
    exercise: {
        metaDescription: 'Details van de oefening met geschiedenis en PR’s.',
        metaTitle: 'Krachttraining · {slug}',
    },
    exercises: {
        lead: 'Blader door de bibliotheek of maak je eigen oefeningen.',
        metaDescription: 'Blader door oefeningen en voeg je eigen toe.',
        title: 'Oefeningen',
    },
    goals: {
        lead: 'Stel doelen, volg je voortgang en vier wat je haalt.',
        metaDescription: 'Stel doelen voor je krachttraining en volg ze.',
        title: 'Doelen',
    },
    history: {
        lead: 'Het bewijs. Tik op een training om die terug te zien.',
        metaDescription: 'Je trainingsgeschiedenis.',
        metaTitle: 'Geschiedenis van je krachttraining',
        title: 'Geschiedenis',
    },
    log: {
        lead: 'Eén tik per set. Snel vastgelegd, zonder gedoe.',
        metaDescription: 'Log een training, één tik per set.',
        title: 'Loggen',
    },
    program: {
        metaDescription: 'Details van het programma en inschrijving.',
        metaTitle: 'Programma · {slug}',
    },
    programs: {
        lead: 'Volg een bewezen programma of maak je eigen programma.',
        metaDescription: 'Kies een programma of maak er zelf een.',
        title: 'Programma’s',
    },
    routines: {
        lead: 'Bewaar je favoriete trainingen en doe ze opnieuw.',
        metaDescription: 'Trainingssjablonen om snel te starten.',
        title: 'Routines',
    },
    section: 'De krachttraining',
    today: {
        lead: 'Trainingen bijhouden zonder gedoe.',
        metaDescription:
            'Houd je trainingen bij, log sets, volg programma’s en zie je krachtcurve stijgen.',
        title: 'Krachttraining',
    },
    workout: {
        metaDescription: 'Details en geschiedenis van de training.',
        metaTitle: 'Training · {id}',
    },
};
