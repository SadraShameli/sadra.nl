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
    counting: 'Stappen controleren',
    detail: {
        budgetMissing:
            'Voeg een storting toe of vul een bankroll in je regelboek in.',
        costsMissing:
            'Voeg de kosten toe waarmee je deze accounts hebt gekocht.',
        expectedValueFailed: 'Dit kon niet worden berekend: {error}',
        expectedValueMissing: 'Nog niet berekend voor deze plannen.',
        expectedValuePending: 'Wordt berekend.',
        firmsMissing: 'De regels van deze firms zijn nog niet gecontroleerd.',
        firmsVerified: 'Gecontroleerd: {firms}',
        firmVerifiedOn: '{firm} op {date}',
        stagesMissing: 'Vul het saldo van deze accounts in.',
    },
    finish: 'Maak de eerste stappen af',
    lastBalance: 'Laatste saldo {date}',
    noBalance: 'Nog geen saldo',
    progress: '{done} van {total} stappen klaar',
    progressLabel: 'Voortgang',
    status: {
        done: 'Klaar',
        failed: 'Mislukt',
        missing: 'Ontbreekt',
        'not-applicable': 'Voeg eerst een account toe',
        'not-checked': 'Wordt berekend',
    },
    step: {
        'budget-set': 'Budget ingesteld',
        'costs-entered': 'Kosten ingevuld',
        'expected-value-computed': 'Verwacht netto berekend',
        'firm-rules-verified': 'Regels van de firms gecontroleerd',
        'stages-captured': 'Saldo’s ingevuld',
    },
    task: {
        'budget-set': 'Budget instellen',
        'costs-entered': 'Kosten invullen',
        'expected-value-computed': 'Verwacht netto berekenen',
        'firm-rules-verified': 'Regels van de firms controleren',
        'stages-captured': 'Saldo’s invullen',
    },
};
