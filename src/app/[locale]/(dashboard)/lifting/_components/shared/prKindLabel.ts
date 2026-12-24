import { type Translator } from '~/lib/i18n/Translator';
import { PR_KIND_VALUES } from '~/lib/lifting/types';

export function prKindLabel(t: Translator<'lifting'>, kind: string): string {
    const known = PR_KIND_VALUES.find((value) => value === kind);
    return known === undefined ? kind : t(`labels.prKinds.${known}`);
}
