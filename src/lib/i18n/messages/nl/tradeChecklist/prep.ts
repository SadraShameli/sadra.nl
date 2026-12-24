import { type tradeChecklistPrepMessages } from '~/lib/i18n/messages/en/tradeChecklist/prep';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPrepMessages: Translated<
    typeof tradeChecklistPrepMessages
> = {
    checks: {
        accountRiskReset: 'Accountrisico opnieuw ingesteld',
        economicEventsChecked: 'Economische agenda bekeken',
        htfBiasConfirmed: 'HTF-bias bevestigd',
        journalReviewed: 'Journal doorgenomen',
        keyLevelsMarked: 'Belangrijke niveaus gemarkeerd',
        mentalCheckIn: 'Mentale check-in',
        setupPlanWritten: 'Plan voor de setup uitgeschreven',
    },
    clearDay: 'Dag wissen',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    deleteFailed: 'De voorbereiding kon niet worden verwijderd.',
    disciplineScore: 'Disciplinescore',
    hints: {
        accountRiskReset:
            'Risico per trade opnieuw ingesteld, maximum aantal trades voor vandaag bepaald.',
        economicEventsChecked:
            'De nieuwskalender van vandaag bekeken en de tijden gemarkeerd die je wilt vermijden.',
        htfBiasConfirmed:
            'De weekly en daily bias kloppen nog met wat er gisteren op de chart stond.',
        journalReviewed:
            'De beoordelingen van gisteren gelezen en genoteerd wat je wilt herhalen of vermijden.',
        keyLevelsMarked:
            'PD arrays, swing points en liquidity pools getekend op elk timeframe.',
        mentalCheckIn:
            'Uitgerust, gefocust en geen afleiding buiten het scherm.',
        setupPlanWritten:
            'Concreet plan opgeschreven: DOL, trigger voor de entry, invalidatie.',
    },
    last30Days: 'Laatste 30 dagen',
    noPrep: 'geen voorbereiding',
    notesPlaceholder: 'Eén concreet punt waar je vandaag op let.',
    prepFor: 'Voorbereiding voor {date}',
    readOnly: 'Een eerdere dag kun je alleen bekijken.',
    save: 'Voorbereiding opslaan',
    saveFailed:
        'De voorbereiding kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    today: 'Voorbereiding van vandaag',
    unreadableDetail:
        'Een controle die niet te lezen is, staat als niet gedaan. De opgeslagen score blijft gelijk tot je opnieuw opslaat.',
    unreadableTitle: 'Sommige controles van deze dag zijn niet te lezen',
    update: 'Voorbereiding bijwerken',
};
