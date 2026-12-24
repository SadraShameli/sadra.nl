import { pickKeys } from '~/lib/utilities';

import { type Messages } from './messages';
import { type ScopedCatalog, SHARED_ERRORS } from './sectionCatalog';

export function sharedCatalog(messages: Messages): ScopedCatalog {
    return {
        ...pickKeys(messages, ['common', 'navigation']),
        errors: pickKeys(messages.errors, SHARED_ERRORS),
    };
}
