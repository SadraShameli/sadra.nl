import { type accountFormMessages } from '~/lib/i18n/messages/en/errors/propAccounts/form';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountFormMessages: Translated<typeof accountFormMessages> =
    {
        accountLabelRequired:
            'Vul een naam voor dit account in, zoals “Apex 50K 1”',
        actualRisk: 'Vul een geldig risicobedrag in',
        eventKind: 'Kies de gebeurtenis die je wilt vastleggen.',
        feeAmount: 'Vul het bedrag in dat je hebt betaald',
        firmListed: '{firm} staat al in de lijst; kies hem daar.',
        firmNameRequired: 'Vul de naam van de firm in.',
        firmNameTaken: 'Een van je firms heeft deze naam al.',
        firmNameTooLong:
            'Gebruik voor de naam van de firm hoogstens {max} tekens.',
        grossAmount: 'Vul het brutobedrag in',
        groupNameRequired: 'Vul een groepsnaam in.',
        groupNameTooLong: 'Gebruik voor de groepsnaam hoogstens {max} tekens.',
        ledgerSize: 'Vul de accountgrootte in hele dollars in',
        textTooLong: 'Gebruik hoogstens {max} tekens.',
        violationKind: 'Kies wat er misging.',
    };
