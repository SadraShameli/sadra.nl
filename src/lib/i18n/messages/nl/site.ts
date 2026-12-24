import { type siteMessages } from '~/lib/i18n/messages/en/site';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchSiteMessages: Translated<typeof siteMessages> = {
    contact: {
        email: 'E-mail',
        emailPlaceholder: 'jij@voorbeeld.nl',
        heading: {
            before: 'Neem',
            emphasis: 'contact op.',
        },
        lead: 'Stuur een berichtje voor een samenwerking, een vraag of gewoon om hallo te zeggen.',
        leaveEmpty: 'Laat dit leeg',
        message: 'Bericht',
        messagePlaceholder: 'Waar gaat het over?',
        metaDescription:
            'Neem contact op met {name} over trading, tradingtools, ontwikkelprojecten of een samenwerking.',
        metaTitle: 'Contact',
        name: 'Naam',
        namePlaceholder: 'Je naam',
        send: 'Versturen',
        sending: 'Versturen…',
        sent: 'Bedankt, ik reageer snel.',
        sentHeading: {
            before: 'Bericht',
            emphasis: 'verstuurd.',
        },
        social: 'Of vind me op',
        writeAnother: 'Nog een bericht schrijven',
    },
    footer: {
        body: 'Markten hebben openingstijden. Ik niet. Een vraag over een tool, een plek voor een Sensor Hub of gewoon iets te vertellen.',
        contact: 'Contact',
        contactMe: 'Neem contact op',
        desk: 'De desk',
        directMessage: 'Stuur een DM',
        elsewhere: 'Elders',
        eyebrow: 'Na de slotbel',
        finePrint: 'Kleine lettertjes',
        index: 'Index',
        madeBy: 'Door mij ontworpen en gebouwd in Nederland',
        marqueeEngineer: 'Engineer',
        marqueeTrader: 'Trader',
        privacy: 'Privacy',
        terms: 'Voorwaarden',
        tools: 'Tools',
    },
    headings: {
        about: { before: 'Wie ik ben,', emphasis: 'en wat fotografie' },
        closing: { before: 'Laten we', emphasis: 'praten.' },
        portfolio: { before: 'Uitgelichte', emphasis: 'projecten.' },
        readings: { before: 'Live', emphasis: 'metingen' },
        record: { before: 'Op', emphasis: 'repeat.' },
        recordings: { before: 'Opgenomen', emphasis: 'geluid.' },
        sensorHub: { before: 'Sensor', emphasis: 'Hub.' },
        tools: { before: 'De', emphasis: 'toolkit' },
    },
    home: {
        gallery: 'Persoonlijke fotogalerij',
        hero: {
            engineer: 'engineer',
            trader: 'Trader',
        },
        metaTitle: '{name} | Trader & Engineer',
        metrics: {
            humidity: 'Vochtigheid',
            loudness: 'Geluid',
            temperature: 'Temperatuur',
        },
        photos: {
            church: {
                alt: 'Een kerk in Spanje',
                caption: 'De kerk',
                tag: 'Spanje',
            },
            coast: {
                alt: 'De zonsondergang boven de kust, gezien vanaf een terras',
                caption: 'Zonsondergang aan zee',
                tag: 'Kust',
            },
            desk: {
                alt: 'De bureauopstelling met tradingschermen',
                caption: 'De setup',
                tag: 'Bureau',
            },
            evening: {
                alt: '’s Avonds ontspannen met drankjes op een loungebank',
                caption: 'Een avondje uit',
                tag: 'Avond',
            },
            garage: {
                alt: 'De Porsche in de garage',
                caption: 'De Porsche',
                tag: 'Garage',
            },
            outdoors: {
                alt: 'Zittend op een houten bank in de zon',
                caption: 'Even in de zon',
                tag: 'Buiten',
            },
            pool: {
                alt: 'Een zwembad in Spanje',
                caption: 'Het zwembad',
                tag: 'Spanje',
            },
            rooftop: {
                alt: 'Zittend op een dakterras met uitzicht op de stad en de bergen',
                caption: 'Drankjes op het dak',
                tag: 'Dakterras',
            },
        },
        projects: {
            'mino-markt': {
                alt: 'Minimalistisch woordmerk van Mino Markt & Grill in warm koper en crème',
                line: 'De webshop die ik bouwde voor de zaak van mijn broer in Alkmaar.',
                role: 'E-commerceplatform',
            },
            'project-ai': {
                alt: 'Zelfrijdende robot van Project A.I. op zijn eigen chassis',
                line: 'Volgt een parcours en ontwijkt obstakels, helemaal zelfstandig.',
                role: 'Zelfrijdende robot',
            },
            'sensor-hub': {
                alt: 'Sensor Hub-apparaten voor omgevingsmetingen in hun eigen behuizing',
                line: 'Drie apparaten verspreid over Nederland die dag en nacht streamen.',
                role: 'IoT-systeem voor omgevingsmonitoring',
            },
            'trading-bot': {
                alt: 'Illustratie van TradingBot die marktdata, een strategie-engine en uitvoering met risicobeheer verbindt',
                line: 'Onderzoekt strategieën en tradet er live mee, met echt kapitaal.',
                role: 'Geautomatiseerd tradingplatform',
            },
        },
        readingsBody:
            'Ooit benieuwd geweest naar de temperatuur, vochtigheid en geluidssterkte op verschillende plekken, realtime gemeten door Sensor Hub?',
        sensorHubBody:
            'Door mij gemaakte apparaten, ontworpen om klimaatgegevens en geluidsoverlast te meten en vast te leggen.',
        songOnRepeat: 'Het nummer op repeat, op Spotify',
        watch: {
            closed: 'DICHT',
            open: 'OPEN',
        },
    },
    identity: {
        description:
            '{name} is futurestrader en software-engineer in Nederland. Ontdek zijn tradingtools, prop firm-calculators en persoonlijke projecten.',
        jobTitle: 'Trader, engineer',
    },
    legalLabel: 'Juridisch',
    notFound: {
        heading: {
            before: 'Pagina',
            emphasis: 'niet gevonden.',
        },
        lead: 'Dit adres bestaat niet of de pagina is verplaatst. Controleer het adres of ga terug naar de homepage.',
    },
    privacy: {
        collect: {
            account: {
                name: 'Accountgegevens',
                text: 'E-mailadres, weergavenaam en een gehasht wachtwoord als je een account met wachtwoord aanmaakt.',
            },
            analytics: {
                name: 'Statistieken',
                text: 'Paginaweergaven en prestatiemetingen via Vercel Analytics en Speed Insights.',
            },
            contactMessages: {
                name: 'Contactberichten',
                text: 'De naam, het e-mailadres en het bericht die je via het contactformulier verstuurt, samen met je IP-adres. Ze bereiken ons per e-mail en worden niet in de database opgeslagen.',
            },
            errorReports: {
                name: 'Foutmeldingen en logs',
                text: 'Als er iets misgaat, gaat er een melding naar Sentry met de fout, de pagina, je browser en mogelijk je IP-adres en account-ID. Sentry krijgt ook de laadtijden van een steekproef van bezoeken. In onze serverlogs staan fouten, inlogmomenten en accountwijzigingen met je account-ID.',
            },
            lifting: {
                name: 'Trainingslog',
                text: 'De trainingen, routines, programma’s, records, doelen en lichaamsmetingen, zoals gewicht en vetpercentage, die je in de trainingstracker opslaat.',
            },
            oauth: {
                name: 'Inloggen met Google en GitHub',
                text: 'Als je een van deze gebruikt, bewaren we de naam, het e-mailadres, de link naar de profielfoto, de account-ID en de inlogtokens die we van ze krijgen.',
            },
            propAccounts: {
                name: 'Prop-accounts',
                text: 'De accounts bij prop firms, saldo’s, payouts, kosten, notities en scenario’s die je in de prop-calculator opslaat.',
            },
            requestLimits: {
                name: 'Limieten op verzoeken',
                text: 'Om misbruik tegen te gaan tellen we verzoeken per IP-adres, account, sessie of e-mailadres. Sessies en e-mailadressen worden als hash opgeslagen.',
            },
            sensorHub: {
                name: 'Sensor Hub',
                text: 'IoT-apparaten sturen sensormetingen en geluidsopnames in, waarvan sommige thuis zijn gemaakt. Deze zijn openbaar: iedereen kan de metingen bekijken en de opnames afspelen op deze site.',
            },
            session: {
                name: 'Sessiegegevens',
                text: 'Een ondoorzichtig sessietoken, je IP-adres en je user-agent, gebruikt om je ingelogd te houden en om je je actieve sessies te laten bekijken en intrekken.',
            },
            title: 'Wat we verzamelen',
            tradingJournal: {
                name: 'Tradingjournal',
                text: 'De tradingplannen, beoordelingen en pre-marketchecklists die je maakt.',
            },
        },
        contact: {
            body: 'Vragen over dit beleid: neem contact op via de <link>contactpagina</link>.',
            title: 'Contact',
        },
        dataLocation: {
            body: 'De applicatie wordt gehost op Vercel. De database draait bij Neon en wordt gehost in de EU (Frankfurt).',
            title: 'Locatie van de gegevens',
        },
        heading: {
            before: 'Ons',
            emphasis: 'privacybeleid.',
        },
        metaDescription: 'Hoe {site} met persoonsgegevens omgaat.',
        notCollected: {
            body: 'Geen advertentietrackers die je over websites heen volgen. Geen eigen fingerprintingscripts. Geen verkoop van persoonsgegevens.',
            title: 'Wat we niet verzamelen',
        },
        recipients: {
            body: 'Vercel host de site en meet bezoeken, Neon host de database en Sentry ontvangt foutmeldingen. Lettermint verstuurt onze e-mails en Resend neemt het over als dat bij Lettermint mislukt. Google of GitHub is alleen betrokken als je daarmee inlogt.',
            spotify:
                'Op de homepage staat een Spotify-speler. Die wordt bij Spotify geladen als je ernaartoe scrolt, dus Spotify ziet je IP-adres en browser, ook als je niet op afspelen drukt.',
            title: 'Wie gegevens ontvangt',
        },
        retention: {
            body: 'Een sessie duurt 30 dagen en wordt verlengd zolang je de site gebruikt. Een inloglink werkt {signInLink}; links om je e-mailadres te bevestigen, je wachtwoord opnieuw in te stellen of je account te verwijderen werken {otherLinks}. Wat je in je account opslaat, blijft staan tot je het verwijdert.',
            title: 'Hoelang het bewaard blijft',
        },
        rights: {
            body: 'Je kunt op elk moment via de contactpagina een kopie van je gegevens of de verwijdering ervan aanvragen. Je account verwijderen kan ook vanaf je profielpagina; dat is definitief en verwijdert je account, sessies, tradingjournal, prop-accounts en trainingslog.',
            notRemoved:
                'Al verstuurde e-mails, ongebruikte inloglinks, foutmeldingen, serverlogs en tellingen van verzoeken worden daarmee niet verwijderd.',
            title: 'Je rechten (AVG)',
        },
        storage: {
            body: 'Als je inlogt, worden cookies geplaatst die je ingelogd houden en het inloggen zelf beveiligen. Een cookie onthoudt een jaar lang je taal. Je browser onthoudt ook je kleurthema, menu-indeling, recente tools en opgeslagen scenario’s. Tot je het tabblad sluit, bewaart hij je laatste berekening en het e-mailadres waarvoor je een link hebt aangevraagd.',
            title: 'Cookies en browseropslag',
        },
        title: 'Privacybeleid',
        updated: 'Laatst bijgewerkt: {date}',
    },
    terms: {
        acceptableUse: {
            body: 'Doe geen pogingen om de authenticatie te omzeilen, gegevens te scrapen die niet van jou zijn of content te uploaden waarvan je de rechten niet hebt.',
            title: 'Toegestaan gebruik',
        },
        disclaimer: {
            body: 'De site wordt aangeboden “zoals deze is”, zonder garantie. Er wordt geen aansprakelijkheid aanvaard voor tradingverliezen, gemiste metingen of downtime.',
            title: 'Disclaimer',
        },
        heading: { before: 'Onze', emphasis: 'voorwaarden.' },
        metaDescription: 'Gebruiksvoorwaarden van {site}.',
        personalUse: {
            body: '{site} is een persoonlijke site. De Trade-checklist en de Prop-calculator worden aangeboden als analysetools voor persoonlijk onderzoek; ze zijn geen financieel advies. Elke beslissing die je neemt op basis van de uitkomst van deze tools is je eigen beslissing.',
            title: 'Persoonlijk gebruik',
        },
        sensorHub: {
            body: 'Apparaten die gegevens naar de Sensor Hub-backend sturen, moeten een token gebruiken dat in de beheerinterface is uitgegeven. Anoniem insturen wordt niet ondersteund.',
            title: 'Sensor Hub',
        },
        title: 'Gebruiksvoorwaarden',
    },
};
