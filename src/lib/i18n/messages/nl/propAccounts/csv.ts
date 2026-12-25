import { type csvFailureMessages } from '~/lib/i18n/messages/en/propAccounts/csv';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCsvFailureMessages: Translated<typeof csvFailureMessages> = {
    'duplicate-columns': 'Deze kolommen staan er dubbel in: {columns}',
    empty: 'Het bestand heeft geen rijen',
    'missing-columns': 'Deze kolommen ontbreken: {columns}',
    'too-large':
        'Het bestand heeft {actual, number} bytes; hoogstens {limit, number} mag ({kilobytes, number} KB)',
    'too-many-rows':
        'Het bestand heeft {actual, number} rijen; hoogstens {limit, number} mag',
    'unknown-columns':
        'Deze kolommen zijn niet bekend: {columns}. Je kunt gebruiken: {known}',
    unnamedColumn: '(leeg)',
};
