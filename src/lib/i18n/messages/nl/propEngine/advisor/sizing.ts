import { type propEngineAdvisorSizingMessages } from '~/lib/i18n/messages/en/propEngine/advisor/sizing';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropEngineAdvisorSizingMessages: Translated<
    typeof propEngineAdvisorSizingMessages
> = {
    consistencyCeilingNote: {
        'already-pushed-out':
            'Vandaag geldt geen consistency-plafond: de payout is al opgeschoven door de beste dag van deze cyclus.',
        'fresh-cycle':
            'Vandaag geldt geen consistency-plafond: deze cyclus heeft nog geen winst, dus op de eerste winstdag is de beste dag alle cycluswinst, en de regel wordt gecontroleerd bij de payout-aanvraag.',
    },
    constraint: {
        'ceiling-cap': 'Beperkt door het winstplafond van vandaag.',
        'consistency-cap': 'Beperkt door de funded consistency-regel.',
        'cushion-cap': 'Beperkt zodat de behouden cushion intact blijft.',
        'daily-loss-cap': 'Beperkt door de daily loss limit.',
        'daily-profit-cap': 'Beperkt door de daily profit cap.',
        'no-cushion':
            'Er is geen behouden cushion ingesteld, dus er geldt geen cushionlimiet.',
        'personal-cap': 'Beperkt door een persoonlijke risicolimiet.',
        'remaining-target-cap':
            'Beperkt door de winst die nog rest tot het doel.',
    },
    dayStopReason: {
        'ceiling-reached': 'Gestopt: het winstplafond van vandaag is bereikt.',
        'ladder-exhausted': 'Gestopt: elke rung van de ladder is gebruikt.',
        'max-trades':
            'Gestopt: het maximale aantal trades voor vandaag is bereikt.',
        'no-loss-room': 'Gestopt: er is vandaag geen verliesruimte meer.',
        'stop-rule': 'Gestopt: de stopregel van vandaag is geactiveerd.',
    },
    provenance: {
        'Fixed funded risk and take profit':
            'Vast funded risico en take profit',
        'from the MFF Rapid EOD 50K search, extrapolated to this plan':
            'uit de zoekopdracht voor MFF Rapid EOD 50K, doorgetrokken naar dit plan',
        'General derivation for any plan': 'Algemene afleiding voor elk plan',
        'Live account percent of cushion':
            'Percentage van de cushion voor een live account',
        'Maximum eval risk the plan allows, with a daily cap':
            'Maximaal evalrisico dat het plan toelaat, met een daily profit cap',
    },
    retainedCushionBasis: {
        'hard-rule-2-default': 'de standaard minimale cushion',
        'live-one-drawdown': 'één live-drawdown',
        'personal-override': 'je persoonlijke instelling',
        'rulebook-size': 'de behouden cushion uit je regelboek',
    },
};
