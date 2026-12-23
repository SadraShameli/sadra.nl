import { Locale } from '~/lib/i18n/Locale';

import { type Messages } from '.';
import { commonMessages } from './en/common';
import { navigationMessages } from './en/navigation';
import { dutchCommonMessages } from './nl/common';
import { dutchNavigationMessages } from './nl/navigation';
import { type Translated } from './Translated';

type ShellMessages = Pick<Messages, 'common' | 'navigation'>;

const SHELL_MESSAGES: Readonly<Record<Locale, Translated<ShellMessages>>> = {
    [Locale.Dutch]: {
        common: dutchCommonMessages,
        navigation: dutchNavigationMessages,
    },
    [Locale.English]: {
        common: commonMessages,
        navigation: navigationMessages,
    },
};

export function shellMessagesIn(locale: Locale): ShellMessages {
    return SHELL_MESSAGES[locale] as ShellMessages;
}
