import type { csvIssueErrorMessages } from '~/lib/i18n/messages/en/errors/propAccounts/csv';

import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCsvIssueErrorMessages: Translated<
    typeof csvIssueErrorMessages
> = {
    accountLabelTaken: 'er is al een actief account met het label "{label}"',
    accountUnknown: 'er is geen actief account met het label "{label}"',
    atPath: '{path}: {problem}',
    choice: 'moet een van deze waarden zijn: {options}',
    count: 'moet een heel getal van 0 of meer zijn',
    date: 'moet een echte datum zijn in de vorm YYYY-MM-DD, in de jaren {firstYear} tot en met {lastYear}',
    fieldCount:
        'heeft {actual, plural, one {{actual, number} veld} other {{actual, number} velden}}, de kopregel heeft er {expected}',
    firmUnknown:
        'geen firm uit de lijst en geen van je eigen firms heet "{name}"; voeg de firm eerst toe',
    flag: 'moet yes of no zijn',
    invalidQuotes:
        'heeft een veld tussen aanhalingstekens met tekst na het laatste aanhalingsteken',
    labelRepeated: 'herhaalt het label "{label}" van rij {row}',
    ledgerOnlyField:
        'een kasboekaccount accepteert alleen {fields}; dit veld is voor planregels die het account niet heeft',
    ledgerOnlyOptIn:
        'opties gelden alleen voor gemodelleerde plannen; laat dit leeg op een rij met een kasboekaccount',
    missingQuotes: 'heeft een aanhalingsteken dat nooit wordt gesloten',
    money: 'moet een dollarbedrag zijn zoals 1234.56 met maximaal 2 decimalen, van {min} tot en met {max}',
    planUnresolved:
        'het plan kan niet worden herleid, dus de saldo’s kunnen niet worden gecontroleerd: {problem}',
    required: 'is verplicht',
    roundAmbiguous:
        'meer dan een van je rondes heet "{label}" (hoofdletters tellen niet mee); geef een ervan een andere naam voordat je importeert',
    roundUnknown: 'geen van je rondes heet "{label}"; voeg de ronde eerst toe',
    snapshotStored:
        'er is al een snapshot opgeslagen voor dit account op deze datum; verwijder die eerst of gebruik een andere datum',
};
