import { type emailMessages } from '~/lib/i18n/messages/en/email';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchEmailMessages: Translated<typeof emailMessages> = {
    accountDeletion: {
        body: 'Klik op de knop hieronder om je account en alle bijbehorende gegevens definitief te verwijderen. Open de link in de browser waarin je bent ingelogd. Deze link verloopt over {lifetime}.',
        button: 'Mijn account verwijderen',
        ignore: 'Heb je hier niet om gevraagd? Negeer deze e-mail dan en wijzig je wachtwoord. Je account blijft zoals het is.',
        subject: 'Bevestig het verwijderen van je {site}-account',
        title: 'Je account verwijderen',
    },
    device: {
        id: 'Apparaatnummer',
        name: 'Naam',
        preview: 'Nieuw apparaat geregistreerd: {device}',
        subject: 'Nieuw apparaat',
        title: 'Nieuw apparaat geregistreerd',
    },
    emailChange: {
        body: 'Iemand die op je account is ingelogd, heeft gevraagd het e-mailadres te wijzigen in {newEmail}. Klik op de knop hieronder om dit goed te keuren; daarna sturen we een bevestigingslink naar het nieuwe adres. Deze link verloopt over {lifetime}.',
        button: 'Wijziging goedkeuren',
        ignore: 'Was jij dit niet? Klik dan niet op de link en wijzig meteen je wachtwoord.',
        preview:
            'Keur de wijziging van het e-mailadres van je {site}-account goed',
        subject: 'Bevestig je nieuwe e-mailadres voor {site}',
        title: 'Keur de wijziging van je e-mailadres goed',
    },
    labels: {
        device: 'Apparaat',
        location: 'Locatie',
    },
    layout: {
        codeExpiry:
            'De code verloopt over {lifetime} en werkt één keer. Deel hem nooit met iemand.',
        ignore: 'Heb je dit niet aangevraagd? Dan kun je deze e-mail gerust negeren.',
        manageNotifications: 'Meldingen beheren',
    },
    location: {
        id: 'Locatienummer',
        name: 'Naam',
        preview: 'Nieuwe locatie toegevoegd: {location}',
        subject: 'Nieuwe locatie',
        title: 'Nieuwe locatie toegevoegd',
    },
    loudness: {
        alert: '⚠ Waarschuwing',
        measured: 'Gemeten waarde',
        preview:
            'Geluidswaarschuwing: {value} ligt boven de drempel {threshold}',
        subject: 'Geluidswaarschuwing',
        threshold: 'Drempel',
        title: 'Geluidsdrempel overschreden',
    },
    magicLink: {
        body: 'Klik op de knop hieronder om in te loggen. Deze link verloopt over {lifetime}.',
        button: 'Inloggen',
        codePrompt: 'Of vul deze code in om in te loggen:',
        preview: 'Je inloglink voor {site}',
        subject: 'Inloggen bij {site}',
    },
    passwordReset: {
        body: 'Klik op de knop hieronder om je wachtwoord opnieuw in te stellen. Deze link verloopt over {lifetime}.',
        button: 'Wachtwoord opnieuw instellen',
        preview: 'Stel je wachtwoord voor {site} opnieuw in',
        subject: 'Stel je wachtwoord opnieuw in',
    },
    reading: {
        preview: 'Nieuwe sensormeting ontvangen',
        readings: 'Metingen',
        subject: 'Nieuwe meting',
        title: 'Nieuwe sensormeting',
    },
    recording: {
        file: 'Bestand',
        preview: 'Nieuwe opname: {file}',
        subject: 'Nieuwe opname',
    },
    verification: {
        body: 'Klik op de knop hieronder om je e-mailadres te bevestigen. Deze link verloopt over {lifetime}.',
        button: 'E-mailadres bevestigen',
        codePrompt: 'Of vul deze code in om je e-mailadres te bevestigen:',
        notMe: 'Was jij dit niet? Gebruik de link en de code dan niet: wie het account heeft aangemaakt, kan anders met jouw adres inloggen. Je kunt deze e-mail negeren. Wil je het account zelf gebruiken, <link>vraag dan een inloglink aan</link>; daarmee vervalt de toegang van die ander.',
        preview: 'Bevestig je e-mailadres voor {site}',
        signUpBody:
            'Was jij dat? Klik dan op de knop hieronder om je e-mailadres te bevestigen. Deze link verloopt over {lifetime}.',
        signUpNotice:
            'Op {time} UTC is op {site} een account aangemaakt voor {email}.',
        subject: 'Bevestig je e-mailadres',
    },
};
