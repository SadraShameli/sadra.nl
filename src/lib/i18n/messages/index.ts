import { Locale } from '~/lib/i18n/Locale';

import { englishMessages } from './en';
import { dutchMessages } from './nl';
import { type Translated } from './Translated';

export type Messages = typeof englishMessages;

const MESSAGES: Readonly<Record<Locale, Translated<Messages>>> = {
    [Locale.Dutch]: dutchMessages,
    [Locale.English]: englishMessages,
};

export function messagesIn(locale: Locale): Messages {
    return MESSAGES[locale] as Messages;
}
