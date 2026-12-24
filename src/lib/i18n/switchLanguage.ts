import { languageSwitchUrl } from './languageSwitchUrl';
import { type Locale } from './Locale';

export function switchLanguage(current: Locale, next: Locale): void {
    if (next === current) return;
    window.location.assign(languageSwitchUrl(window.location, next));
}
