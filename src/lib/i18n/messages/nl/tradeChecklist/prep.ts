import { type tradeChecklistPrepMessages } from '~/lib/i18n/messages/en/tradeChecklist/prep';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPrepMessages: Translated<
    typeof tradeChecklistPrepMessages
> = {
    checks: {
        accountRiskReset: 'Risico voor vandaag bepaald',
        economicEventsChecked: 'Economische agenda bekeken',
        htfBiasConfirmed: 'Richting op de hogere grafieken bekeken',
        journalReviewed: 'Journal doorgenomen',
        keyLevelsMarked: 'Belangrijke prijsniveaus gemarkeerd',
        mentalCheckIn: 'Gemoedstoestand bekeken',
        setupPlanWritten: 'Plan voor de setup uitgeschreven',
    },
    clearDay: 'Deze dag verwijderen',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    deleteFailed: 'De voorbereiding kon niet worden verwijderd.',
    disciplineScore: 'Vandaag gedaan',
    hints: {
        accountRiskReset:
            'Je weet je risico per trade en hoeveel trades je mag nemen.',
        economicEventsChecked: 'Je weet op welke tijden je beter niet handelt.',
        htfBiasConfirmed:
            'De richting per week en per dag is nog dezelfde als gisteren.',
        journalReviewed:
            'Je hebt de trades van gisteren gelezen en genoteerd wat je wilt herhalen of vermijden.',
        keyLevelsMarked: 'Toppen, bodems en prijszones staan op elke grafiek.',
        mentalCheckIn:
            'Uitgerust, met aandacht en niets anders dat je afleidt.',
        setupPlanWritten:
            'Koersdoel, wat je laat instappen en wanneer het idee niet meer klopt.',
    },
    last30Days: 'Laatste 30 dagen',
    noPrep: 'Geen voorbereiding',
    notesPlaceholder: 'Eén ding waar je vandaag op let.',
    prepFor: 'Voorbereiding voor {date}',
    readOnly: 'Een eerdere dag kun je alleen bekijken.',
    save: 'Voorbereiding opslaan',
    saveFailed:
        'De voorbereiding kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    today: 'Voorbereiding van vandaag',
    unreadableDetail:
        'Ze staan als niet gedaan. De opgeslagen score blijft staan tot je opnieuw opslaat.',
    unreadableTitle: 'Sommige controles van deze dag zijn niet te lezen',
    update: 'Wijzigingen opslaan',
};
