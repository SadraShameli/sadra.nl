import { type siteMessages } from '~/lib/i18n/messages/en/site';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchSiteMessages: Translated<typeof siteMessages> = {
    contact: {
        email: 'E-mail',
        eyebrow: 'Contact',
        lead: 'Stuur een berichtje voor een samenwerking, een vraag of gewoon om hallo te zeggen.',
        leaveEmpty: 'Laat dit leeg',
        message: 'Bericht',
        metaDescription:
            'Neem contact op met {name} over trading, tradingtools, ontwikkelprojecten of een samenwerking.',
        metaTitle: 'Contact',
        name: 'Naam',
        send: 'Versturen',
        sending: 'Versturen…',
        sent: 'Bedankt, ik reageer snel.',
        title: 'Neem contact op',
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
    notFound: {
        lead: 'De URL die je zoekt bestaat niet, is verplaatst of is hier nooit geweest.',
        title: 'Deze pagina is tussen wal en schip geraakt.',
    },
    privacy: {
        collect: {
            account:
                '<strong>Accountgegevens:</strong> e-mailadres, weergavenaam en een gehasht wachtwoord als je een account met wachtwoord aanmaakt.',
            analytics:
                '<strong>Statistieken:</strong> samengevoegde, anonieme cijfers over paginaweergaven en prestaties via Vercel Analytics en Speed Insights.',
            sensorHub:
                '<strong>Sensor Hub:</strong> IoT-apparaten die aan je account zijn gekoppeld, sturen sensormetingen en geluidsopnames in.',
            session:
                '<strong>Sessiegegevens:</strong> een ondoorzichtig sessietoken, je IP-adres en je user-agent, gebruikt om je ingelogd te houden en om je actieve sessies te kunnen tonen, zodat jij ze kunt bekijken en intrekken.',
            title: 'Wat we verzamelen',
            tradingJournal:
                '<strong>Tradingjournal:</strong> de tradingplannen, beoordelingen en pre-marketchecklists die je maakt.',
        },
        contact: {
            body: 'Vragen over dit beleid: neem contact op via de <link>contactpagina</link>.',
            title: 'Contact',
        },
        dataLocation: {
            body: 'De applicatie wordt gehost op Vercel. De database draait bij Aiven en wordt gehost in de EU.',
            title: 'Locatie van de gegevens',
        },
        metaDescription: 'Hoe {site} met persoonsgegevens omgaat.',
        notCollected: {
            body: 'Geen advertentietrackers die je over websites heen volgen. Geen fingerprinting. Geen verkoop van persoonsgegevens.',
            title: 'Wat we niet verzamelen',
        },
        rights: {
            body: 'Je kunt op elk moment een kopie van je gegevens of verwijdering ervan aanvragen door het adres op de contactpagina te mailen. Je account verwijderen kan ook vanaf je profielpagina; dat is definitief en verwijdert je sessies, plannen en tradebeoordelingen.',
            title: 'Je rechten (AVG)',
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
