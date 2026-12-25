import type { csvIssueErrorMessages } from '~/lib/i18n/messages/en/errors/propAccounts/csv';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCsvIssueErrorMessages: Translated<
    typeof csvIssueErrorMessages
> = {
    accountLabelTaken:
        'Je hebt al een account “{label}”. Kies een andere naam.',
    accountUnknown: 'Je hebt geen actief account “{label}”.',
    choice: 'Gebruik een van deze: {options}.',
    count: 'Vul een heel getal van 0 of meer in.',
    date: 'Vul een datum in zoals 2026-12-24, van {firstYear} tot en met {lastYear}.',
    fieldCount:
        'Deze regel heeft {actual, plural, one {{actual, number} veld} other {{actual, number} velden}}, de eerste regel heeft er {expected}.',
    firmUnknown:
        'Er is geen firm “{name}”. Controleer de naam of voeg de firm eerst toe.',
    flag: 'Vul yes of no in.',
    invalidQuotes:
        'Deze regel heeft tekst na een laatste aanhalingsteken. Zet de aanhalingstekens om het hele veld.',
    labelRepeated:
        'Regel {row} heeft al de naam “{label}”. Kies een andere naam.',
    ledgerOnlyField:
        'Laat dit leeg: voor dit account houd je alleen bij: {fields}.',
    ledgerOnlyOptIn:
        'Laat dit leeg bij een account waarvan je alleen het geld bijhoudt.',
    missingQuotes: 'Deze regel heeft een aanhalingsteken dat nergens sluit.',
    money: 'Vul een bedrag in dollars in, zoals 1234.56.',
    planUnknown:
        '{firm} heeft geen plan “{plan}” van deze grootte. Zie “Plancodes” voor de namen.',
    planUnresolved:
        'Het plan van dit account kan niet worden gelezen, dus het saldo kan niet worden gecontroleerd. {problem}',
    required: 'Vul dit in.',
    roundAmbiguous:
        'Je hebt meer dan een ronde “{label}”. Geef er eerst een een andere naam.',
    roundUnknown: 'Je hebt geen open ronde “{label}”. Voeg de ronde eerst toe.',
    snapshotStored:
        'Dit account heeft al een saldo op deze datum. Verwijder dat eerst of gebruik een andere datum.',
};
