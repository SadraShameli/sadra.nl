import { type csvFailureMessages } from '~/lib/i18n/messages/en/propAccounts/csv';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchCsvFailureMessages: Translated<typeof csvFailureMessages> = {
    'duplicate-columns': 'De kopregel herhaalt deze kolommen: {columns}',
    empty: 'De CSV heeft geen rijen met gegevens',
    'missing-columns': 'In de kopregel ontbreken deze kolommen: {columns}',
    'too-large':
        'De CSV is {actual, number} bytes; de limiet is {limit, number} bytes ({kilobytes, number} KB)',
    'too-many-rows':
        'De CSV heeft {actual, number} rijen met gegevens; je kunt er maximaal {limit, number} tegelijk importeren',
    'unknown-columns': 'De kopregel heeft onbekende kolommen: {columns}',
    unnamedColumn: '(leeg)',
};
