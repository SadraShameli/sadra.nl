import { type accountFormMessages } from '~/lib/i18n/messages/en/errors/propAccounts/form';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountFormMessages: Translated<typeof accountFormMessages> =
    {
        accountLabelRequired:
            'Vul een naam voor dit account in, zoals “Apex 50K 1”',
        actualRisk: 'Vul een bedrag van 0 of meer in',
        eventKind: 'Kies de gebeurtenis die je wilt vastleggen.',
        feeAmount: 'Vul het bedrag in dat je hebt betaald',
        feeKind: 'Kies waarvoor je betaalde.',
        firmListed: '{firm} staat al in de lijst. Kies hem daar.',
        firmNameRequired: 'Vul de naam van de firm in.',
        firmNameTaken: 'Een van je firms heeft deze naam al.',
        firmNameTooLong:
            'Gebruik voor de naam van de firm hoogstens {max} tekens.',
        grossAmount: 'Vul het brutobedrag in',
        groupNameRequired: 'Vul een groepsnaam in.',
        groupNameTooLong:
            'Gebruik voor de naam van de groep hoogstens {max} tekens.',
        ledgerSize: 'Vul de accountgrootte in hele dollars in',
        pickFirm: 'Kies een firm.',
        pickPlan: 'Kies een plan.',
        pickSize: 'Kies een grootte.',
        pickStage: 'Kies een fase.',
        planNameRequired: 'Vul de naam van het plan in.',
        textTooLong: 'Gebruik hoogstens {max} tekens.',
        violationKind: 'Kies wat er misging.',
    };
