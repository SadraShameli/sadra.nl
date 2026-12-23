import { type resumeErrorMessages } from '~/lib/i18n/messages/en/errors/resume';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchResumeErrorMessages: Translated<typeof resumeErrorMessages> =
    {
        bulletRequired: 'Schrijf het opsommingspunt of verwijder het',
        cvTitleRequired: 'Geef het cv een titel',
        entryTitleRequired: 'Geef het onderdeel een titel',
        groupNameRequired: 'Geef de groep een naam',
        headlineRequired: 'Schrijf een kopregel',
        languageRequired: 'Kies een taal',
        languageTaken:
            '{document, select, cv {Dit cv} other {Deze motivatiebrief}} bestaat al in het {language, select, nl {Nederlands} other {Engels}}',
        letterRequired: 'Schrijf de brief',
        letterTitleRequired: 'Geef de brief een titel',
        letterTooLong: 'Houd de brief onder {max, number} tekens',
        levelRequired: 'Kies een niveau',
        linkNameRequired: 'Geef de link een naam',
        linkProtocol: 'Gebruik een web- of e-maillink',
        monthRequired: 'Kies een maand',
        notFound:
            '{document, select, cv {Cv} other {Motivatiebrief}} niet gevonden',
        periodOrder: 'Laat de periode eindigen nadat die begint',
        sectionIdRequired: 'Geef de sectie een ID',
        sectionIdUnique: 'Elke sectie heeft een unieke ID nodig',
        sectionKindLimit:
            'Neem hooguit één sectie met vaardigheden en één met talen op',
        sectionTitleRequired: 'Geef de sectie een titel',
        skillNameRequired: 'Geef de vaardigheid een naam of verwijder die',
        skillRequired: 'Noem minstens één vaardigheid',
        summaryTooLong: 'Houd de samenvatting onder {max, number} tekens',
        yearMax: 'Vul een jaar tot en met {year} in',
        yearMin: 'Vul een jaar vanaf {year} in',
        yearRequired: 'Vul een jaar in',
        yearWhole: 'Vul een heel jaartal in',
    };
