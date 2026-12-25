import { type resumeErrorMessages } from '~/lib/i18n/messages/en/errors/resume';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchResumeErrorMessages: Translated<typeof resumeErrorMessages> =
    {
        bulletRequired: 'Schrijf dit punt of verwijder het',
        cvTitleRequired: 'Vul een titel voor het cv in',
        entryTitleRequired: 'Vul een titel voor dit onderdeel in',
        groupNameRequired: 'Vul een naam voor deze groep in',
        headlineRequired: 'Vul een functietitel in',
        languageRequired: 'Kies een taal',
        languageTaken:
            '{document, select, cv {Dit cv} other {Deze motivatiebrief}} bestaat al in het {language, select, nl {Nederlands} other {Engels}}',
        letterRequired: 'Schrijf de brief',
        letterTitleRequired: 'Vul een titel voor de brief in',
        letterTooLong: 'Houd de brief onder {max, number} tekens',
        levelRequired: 'Kies een niveau',
        linkNameRequired: 'Vul een naam voor deze link in',
        linkProtocol:
            'Vul een link in die met https:// begint, of een e-mailadres',
        monthRequired: 'Kies een maand',
        notFound:
            '{document, select, cv {Dit cv} other {Deze motivatiebrief}} is niet gevonden.',
        periodOrder: 'Kies een einde na het begin',
        sectionIdRequired:
            'Dit hoofdstuk is niet herkend. Verwijder het en voeg het opnieuw toe.',
        sectionIdUnique:
            'Een hoofdstuk staat twee keer in het cv. Verwijder er een.',
        sectionKindLimit:
            'Gebruik hoogstens één hoofdstuk met vaardigheden en één met talen',
        sectionTitleRequired: 'Vul een titel voor dit hoofdstuk in',
        skillNameRequired:
            'Vul een naam voor deze vaardigheid in of verwijder die',
        skillRequired: 'Vul minstens één vaardigheid in',
        summaryTooLong: 'Houd de samenvatting onder {max, number} tekens',
        yearMax: 'Vul een jaar tot en met {year} in',
        yearMin: 'Vul een jaar vanaf {year} in',
        yearRequired: 'Vul een jaar in',
        yearWhole: 'Vul een heel jaartal in',
    };
