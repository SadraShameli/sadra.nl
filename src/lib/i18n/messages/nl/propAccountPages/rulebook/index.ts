import { type rulebookPageMessages } from '~/lib/i18n/messages/en/propAccountPages/rulebook';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchRulebookFieldMessages } from './fields';
import { dutchRulebookViewMessages } from './page';

export const dutchRulebookPageMessages: Translated<
    typeof rulebookPageMessages
> = {
    ...dutchRulebookViewMessages,
    field: dutchRulebookFieldMessages,
};
