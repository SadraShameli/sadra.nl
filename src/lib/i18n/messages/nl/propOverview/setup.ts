import { type propOverviewSetupMessages } from '~/lib/i18n/messages/en/propOverview/setup';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchPropOverviewSetupMessages: Translated<
    typeof propOverviewSetupMessages
> = {
    action: {
        'budget-set': 'Storting toevoegen',
        'costs-entered': 'Kosten toevoegen',
        'expected-value-computed': 'Verwacht netto bekijken',
        'firm-rules-verified': 'Regels controleren',
        'stages-captured': 'Saldo’s invullen',
    },
    counting: 'Afgeronde stappen tellen',
    detail: {
        budgetMissing:
            'Voeg een bankrollstorting toe of stel een bankrolllimiet in het regelboek in.',
        costsMissing:
            'Voor deze accounts zijn nog geen aankoop- of activatiekosten vastgelegd.',
        expectedValueFailed:
            'Het verwachte netto kon niet worden berekend: {error}',
        expectedValueMissing: 'Nog geen verwacht netto voor deze plannen.',
        expectedValuePending:
            'Wordt berekend zodra de engine antwoord geeft en telt tot dan niet mee bij de afgeronde stappen.',
        firmsMissing: 'Nog geen verificatiedatum voor deze firms.',
        firmsVerified: 'Geverifieerd: {firms}',
        firmVerifiedOn: '{firm} op {date}',
        stagesMissing: 'Vul het huidige saldo van deze accounts in.',
    },
    finish: 'Maak de setup af',
    lastBalance: 'Laatste saldo {date}',
    noBalance: 'Nog geen saldo',
    progress: '{done} van {total} stappen klaar',
    progressLabel: 'Voortgang van de setup',
    status: {
        done: 'Klaar',
        failed: 'De engine is mislukt',
        missing: 'Ontbreekt',
        'not-applicable': 'Voeg eerst een account toe',
        'not-checked': 'Wacht op de engine',
    },
    step: {
        'budget-set': 'Budget ingesteld',
        'costs-entered': 'Kosten ingevuld',
        'expected-value-computed': 'Verwachte waarde berekend',
        'firm-rules-verified': 'Regels van de firms geverifieerd',
        'stages-captured': 'Fases vastgelegd',
    },
    table: {
        allFirms: 'Alle firms',
        allPlans: 'Alle plannen',
        allStages: 'Alle fases',
        balance: 'Saldo',
        purchased: 'Gekocht',
        search: 'Accounts zoeken',
    },
};
