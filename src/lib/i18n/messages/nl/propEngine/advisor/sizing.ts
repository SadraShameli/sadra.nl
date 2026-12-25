import { type propEngineAdvisorSizingMessages } from '~/lib/i18n/messages/en/propEngine/advisor/sizing';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorSizingMessages: Translated<
    typeof propEngineAdvisorSizingMessages
> = {
    consistencyCeilingNote: {
        'already-pushed-out':
            'Je beste dag stelt de payout al uit, dus vandaag is er geen winst om bij te stoppen.',
        'fresh-cycle':
            'Er is nog geen winst sinds de laatste payout, dus vandaag is er geen winst om bij te stoppen.',
    },
    constraint: {
        'ceiling-cap': 'Vanwege de winst waarbij je vandaag stopt.',
        'consistency-cap': 'Vanwege de consistentieregel.',
        'cushion-cap':
            'Dit is alles wat er nog boven de drawdownlimiet staat; als je het verliest, is het account verloren.',
        'daily-loss-cap': 'Vanwege de limiet voor dagverlies.',
        'daily-profit-cap': 'Vanwege de winst waarbij je voor de dag stopt.',
        'no-cushion':
            'Er staat niets meer boven de drawdownlimiet, dus er is geen ruimte voor een trade.',
        'personal-cap': 'Vanwege je eigen limiet.',
        'remaining-target-cap':
            'Omdat je niet meer nodig hebt voor het winstdoel.',
    },
    dayStopReason: {
        'ceiling-reached': 'Je hebt de winst bereikt om te stoppen.',
        'ladder-exhausted': 'Alle stappen van de ladder zijn gebruikt.',
        'max-trades': 'Je hebt alle trades voor vandaag genomen.',
        'no-loss-room': 'Je mag vandaag niets meer verliezen.',
        'stop-rule': 'Je regel zegt: stop voor vandaag.',
    },
    planEnd: {
        'ceiling-reached':
            'Het plan stopt na {count, plural, one {{count, number} trade} other {{count, number} trades}}: de winstlimiet van vandaag laat geen ruimte voor nog een trade.',
        'ladder-exhausted':
            'Het plan stopt na {count, plural, one {{count, number} trade} other {{count, number} trades}}: je ladder heeft geen volgende stap.',
        'max-trades':
            'Het plan stopt na {count, plural, one {{count, number} trade} other {{count, number} trades}}, je maximum voor één dag.',
        'no-loss-room':
            'Het plan stopt na {count, plural, one {{count, number} trade} other {{count, number} trades}} als je ze allemaal verliest: er is dan geen ruimte meer voor nog een verlies.',
        'stop-rule':
            'Het plan stopt na {count, plural, one {{count, number} trade} other {{count, number} trades}} als je ze allemaal verliest: je stopregel sluit dan de dag af.',
    },
    provenance: {
        'Fixed funded risk and take profit':
            'Vast funded risico en take profit',
        'from the MFF Rapid EOD 50K search, extrapolated to this plan':
            'Stappen gevonden voor MFF Rapid 50K',
        'General derivation for any plan': 'Begint klein en gaat omhoog',
        'Live account percent of cushion':
            'Deel van de buffer op een live account',
        'Maximum eval risk the plan allows, with a daily cap':
            'Grootste risico dat het plan toestaat',
    },
    retainedCushionBasis: {
        'hard-rule-2-default': 'de standaardbuffer',
        'live-one-drawdown': 'de drawdown van het live account',
        'personal-override': 'je eigen keuze',
        'rulebook-size': 'uit je regelboek',
    },
};
