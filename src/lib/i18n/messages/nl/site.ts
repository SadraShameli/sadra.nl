import { type siteMessages } from '~/lib/i18n/messages/en/site';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchSiteMessages: Translated<typeof siteMessages> = {
    contact: {
        email: 'E-mail',
        emailPlaceholder: 'jij@voorbeeld.nl',
        heading: {
            before: '',
            emphasis: 'Contact',
        },
        lead: 'Voor een project, een vraag of gewoon een groet.',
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
            emphasis: 'verstuurd',
        },
        writeAnother: 'Nog een bericht schrijven',
    },
    footer: {
        contactMe: 'Neem contact op',
        elsewhere: 'Elders',
        finePrint: 'Kleine lettertjes',
        index: 'Index',
        marqueeEngineer: 'Engineer',
        marqueeTrader: 'Trader',
    },
    headings: {
        about: { before: 'Wie ik ben,', emphasis: 'en wat fotografie' },
        closing: { before: 'Even', emphasis: 'praten?' },
        portfolio: { before: 'Uitgelichte', emphasis: 'projecten' },
        readings: { before: 'Live', emphasis: 'metingen' },
        record: { before: 'Nu op', emphasis: 'herhaling' },
        recordings: { before: 'Opgenomen', emphasis: 'geluid' },
        sensorHub: { before: 'Sensor', emphasis: 'Hub' },
        tools: { before: 'Mijn', emphasis: 'gereedschap' },
    },
    home: {
        aboutBody:
            'Ik ben futurestrader en software-engineer in Nederland. Ik bouw zelf de tools waarmee ik trade, en apparaten die de wereld om me heen meten.',
        gallery: 'Persoonlijke fotogalerij',
        hero: {
            engineer: 'engineer',
            trader: 'Trader',
        },
        metaTitle: '{name} | Trader & Engineer',
        metrics: {
            humidity: 'Luchtvochtigheid',
            loudness: 'Geluidssterkte',
            temperature: 'Temperatuur',
        },
        photos: {
            church: {
                alt: 'Een kerk in Spanje',
                caption: 'De kerk',
            },
            coast: {
                alt: 'De zonsondergang boven de kust, gezien vanaf een terras',
                caption: 'Zonsondergang aan zee',
            },
            desk: {
                alt: 'De bureauopstelling met tradingschermen',
                caption: 'De setup',
            },
            evening: {
                alt: '’s Avonds ontspannen met drankjes op een loungebank',
                caption: 'Een avondje uit',
            },
            garage: {
                alt: 'De Porsche in de garage',
                caption: 'De Porsche',
            },
            outdoors: {
                alt: 'Zittend op een houten bank in de zon',
                caption: 'Even in de zon',
            },
            pool: {
                alt: 'Een zwembad in Spanje',
                caption: 'Het zwembad',
            },
            rooftop: {
                alt: 'Zittend op een dakterras met uitzicht op de stad en de bergen',
                caption: 'Drankjes op het dak',
            },
        },
        places: {
            spain: 'Spanje',
        },
        projects: {
            'iran-book': {
                alt: 'Een open boek met een opstaande kaart van Iran op de pagina’s',
                role: 'Een boek in wording',
            },
            lookInside: 'Bekijk het apparaat vanbinnen',
            'mino-markt': {
                alt: 'Minimalistisch woordmerk van Mino Markt & Grill in warm koper en crème',
                role: 'E-commerceplatform',
            },
            'project-ai': {
                alt: 'Zelfrijdende robot van Project A.I. op zijn eigen chassis',
                role: 'Zelfrijdende robot',
            },
            'sensor-hub': {
                alt: 'Sensor Hub-apparaten in hun eigen behuizing',
                role: 'Sensoren voor klimaat en geluidssterkte',
            },
            'shift-pilot': {
                alt: 'Een planbord met diensten naast een telefoon in gesprek',
                role: 'AI-platform voor uitzendbureaus',
            },
            'trading-bot': {
                alt: 'Illustratie van TradingBot met marktdata, een strategie en orders met een risicogrens',
                role: 'Geautomatiseerd tradingplatform',
            },
        },
        readingsBody: 'Gemeten door mijn apparaten in Nederland.',
        sensorHubBody:
            'Apparaten die ik bouwde om klimaat en geluidssterkte te meten.',
        songOnRepeat: 'Het nummer dat ik nu veel draai, op Spotify',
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
            emphasis: 'niet gevonden',
        },
        lead: 'Dit adres bestaat niet of de pagina is verplaatst.',
    },
    privacy: {
        collect: {
            account: {
                name: 'Accountgegevens',
                text: 'Je e-mailadres, je naam en, als je er een kiest, een wachtwoord. Daarvan wordt alleen een hash opgeslagen, waaruit het wachtwoord niet is terug te lezen.',
            },
            contactMessages: {
                name: 'Contactberichten',
                text: 'De naam, het e-mailadres en het bericht die je via het contactformulier verstuurt, samen met je IP-adres. Ze bereiken mij per e-mail en worden niet in de database opgeslagen.',
            },
            errorReports: {
                name: 'Foutmeldingen en logs',
                text: 'Als er iets misgaat, gaat er een melding naar Sentry met de fout, de pagina, je browser en mogelijk je IP-adres en account-ID. Sentry krijgt ook de laadtijden van een steekproef van bezoeken. In mijn serverlogs staan fouten, inlogmomenten en accountwijzigingen met je account-ID.',
            },
            lifting: {
                name: 'Trainingslog',
                text: 'De trainingen, routines, programma’s, records, doelen en lichaamsmetingen, zoals gewicht en vetpercentage, die je bij Krachttraining opslaat.',
            },
            oauth: {
                name: 'Inloggen met Google en GitHub',
                text: 'Als je een van deze gebruikt, bewaar ik de naam, het e-mailadres, de link naar de profielfoto, de account-ID en de inlogtokens die ik van ze krijg.',
            },
            propAccounts: {
                name: 'Prop-accounts',
                text: 'De accounts bij prop firms, saldo’s, payouts, kosten, notities en scenario’s die je in de prop-calculator opslaat.',
            },
            requestLimits: {
                name: 'Limieten op verzoeken',
                text: 'Om misbruik tegen te gaan tel ik verzoeken per IP-adres, account, sessie of e-mailadres. Sessies en e-mailadressen worden als hash opgeslagen.',
            },
            sensorHub: {
                name: 'Sensor Hub',
                text: 'IoT-apparaten sturen sensormetingen en geluidsopnames in, waarvan sommige thuis zijn gemaakt. Metingen zijn openbaar: iedereen kan ze op deze site bekijken. Alleen wie is ingelogd, kan de opnames afspelen.',
            },
            session: {
                name: 'Sessiegegevens',
                text: 'Een code die je ingelogd houdt, je IP-adres en je browser. Zo zie je ook waar je bent ingelogd.',
            },
            title: 'Wat ik verzamel',
            tradingJournal: {
                name: 'Trades en plannen',
                text: 'De tradingplannen, beoordelingen en pre-marketchecklists die je maakt.',
            },
        },
        contact: {
            body: 'Vragen over dit beleid: neem contact op via de <link>contactpagina</link>.',
            title: 'Contact',
        },
        dataLocation: {
            body: 'De site en de database draaien op een server in de EU die ik huur en zelf beheer. Versleutelde back-ups staan bij Backblaze in de EU.',
            title: 'Locatie van de gegevens',
        },
        heading: {
            before: '',
            emphasis: 'Privacybeleid',
        },
        metaDescription: 'Hoe {site} met persoonsgegevens omgaat.',
        notCollected: {
            body: 'Geen advertentietrackers die je over websites heen volgen. Geen eigen fingerprintingscripts. Geen verkoop van persoonsgegevens.',
            title: 'Wat ik niet verzamel',
        },
        recipients: {
            body: 'De site en de database staan bij het bedrijf waar ik de server huur. Sentry ontvangt foutmeldingen en Backblaze bewaart de versleutelde back-ups. Lettermint verstuurt mijn e-mails en Resend neemt het over als dat bij Lettermint mislukt. Google of GitHub is alleen betrokken als je daarmee inlogt.',
            spotify:
                'Op de homepage staat een Spotify-speler. Die wordt bij Spotify geladen als je ernaartoe scrolt, dus Spotify ziet je IP-adres en browser, ook als je niet op afspelen drukt.',
            title: 'Wie gegevens ontvangt',
        },
        retention: {
            body: 'Een sessie duurt 30 dagen en wordt verlengd zolang je de site gebruikt. Een inloglink werkt {signInLink}; links om je e-mailadres te bevestigen, je wachtwoord opnieuw in te stellen of je account te verwijderen werken {otherLinks}. Wat je in je account opslaat, blijft staan tot je het verwijdert.',
            title: 'Hoelang het bewaard blijft',
        },
        rights: {
            body: 'Je kunt op elk moment via de contactpagina een kopie van je gegevens of de verwijdering ervan aanvragen. Je account verwijderen kan ook vanaf je profielpagina; dat is definitief en verwijdert je account, sessies, trades en plannen, prop-accounts en trainingslog.',
            notRemoved:
                'Al verstuurde e-mails, ongebruikte inloglinks, foutmeldingen, serverlogs en tellingen van verzoeken worden daarmee niet verwijderd. In versleutelde back-ups blijven je gegevens nog hooguit 45 dagen staan.',
            title: 'Je rechten (AVG)',
        },
        storage: {
            body: 'Als je inlogt, worden cookies geplaatst die je ingelogd houden en het inloggen zelf beveiligen. Een cookie onthoudt een jaar lang je taal. Je browser onthoudt ook je kleurthema, menu-indeling, recente tools en opgeslagen scenario’s. Zolang je bent ingelogd, bewaart hij ook de laatst berekende cijfers van je prop-accounts, zoals risico en verwachte uitbetaling. Die worden verwijderd als je uitlogt of als je account wordt verwijderd. Tot je het tabblad sluit, bewaart hij je laatste berekening en het e-mailadres waarvoor je een link hebt aangevraagd.',
            title: 'Cookies en browseropslag',
        },
        title: 'Privacybeleid',
        updated: 'Laatst bijgewerkt: {date}',
    },
    terms: {
        acceptableUse: {
            body: 'Probeer niet om het inloggen heen te werken, kopieer geen gegevens die niet van jou zijn en upload niets waarvan je de rechten niet hebt.',
            title: 'Toegestaan gebruik',
        },
        disclaimer: {
            body: 'De site wordt aangeboden “zoals deze is”, zonder garantie. Ik ben niet aansprakelijk voor verlies bij het traden, gemiste metingen of tijd dat de site niet werkt.',
            title: 'Disclaimer',
        },
        heading: { before: '', emphasis: 'Gebruiksvoorwaarden' },
        metaDescription: 'Gebruiksvoorwaarden van {site}.',
        personalUse: {
            body: 'Dit is een persoonlijke site. De trade-checklist en de prop-calculator zijn hulpmiddelen voor je eigen onderzoek, geen financieel advies. Wat je ermee beslist, is aan jou.',
            title: 'Persoonlijk gebruik',
        },
        sensorHub: {
            body: 'Apparaten mogen alleen gegevens versturen met een token dat ik heb uitgegeven.',
            title: 'Sensor Hub',
        },
        title: 'Gebruiksvoorwaarden',
        updated: 'Laatst bijgewerkt: {date}',
    },
};
