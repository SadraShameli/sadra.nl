import { type Locale } from './Locale';
import { type Messages } from './messages';

declare module 'next-intl' {
    interface AppConfig {
        Locale: Locale;
        Messages: Messages;
    }
}
