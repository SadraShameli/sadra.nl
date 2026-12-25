import { type tradeChecklistPrepMessages } from '~/lib/i18n/messages/en/tradeChecklist/prep';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchTradeChecklistPrepMessages: Translated<
    typeof tradeChecklistPrepMessages
> = {
    backToToday: 'Terug naar vandaag',
    checks: {
        accountRiskReset: 'Risico voor vandaag bepaald',
        economicEventsChecked: 'Economische agenda bekeken',
        htfBiasConfirmed: 'Richting op de hogere grafieken bekeken',
        journalReviewed: 'Journal doorgenomen',
        keyLevelsMarked: 'Belangrijke prijsniveaus gemarkeerd',
        mentalCheckIn: 'Gemoedstoestand bekeken',
        setupPlanWritten: 'Plan voor de setup uitgeschreven',
    },
    dayOver: 'Er is een nieuwe dag begonnen',
    dayOverDetail:
        'Deze voorbereiding kan niet meer worden opgeslagen. Kopieer wat je wilt bewaren voordat je aan die van vandaag begint.',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    delete: 'Verwijderen',
    deleteDescription:
        'De vinkjes en de notities van deze dag worden definitief verwijderd.',
    deleteFailed: 'De voorbereiding kon niet worden verwijderd.',
    deleteTitle: 'De voorbereiding van {date} verwijderen?',
    done: '{done, number} van {total, number} gedaan',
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
    historyHint: 'Kies een dag om te zien wat je deed.',
    isDone: 'Gedaan',
    isNotDone: 'Niet gedaan',
    last30Days: 'Laatste 30 dagen',
    less: 'Minder gedaan',
    more: 'Alles gedaan',
    noPrep: 'Geen voorbereiding',
    noPrepOn: 'Geen voorbereiding op {date}',
    notesPlaceholder: 'Eén ding waar je vandaag op let.',
    prepFor: 'Voorbereiding voor {date}',
    readOnly: 'Een eerdere dag kun je alleen bekijken.',
    save: 'Opslaan',
    saveFailed:
        'De voorbereiding kon niet worden opgeslagen. Je wijzigingen staan er nog.',
    startToday: 'Voorbereiding van vandaag starten',
    today: 'Voorbereiding van vandaag',
    unreadableDetail:
        'Ze staan als niet gedaan. De opgeslagen score blijft staan tot je opnieuw opslaat.',
    unreadableTitle: 'Sommige controles van deze dag zijn niet te lezen',
    unsaved: 'Niet opgeslagen',
};
