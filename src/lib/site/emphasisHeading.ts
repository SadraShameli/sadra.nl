import { type Messages } from '~/lib/i18n/messages';
import { type TextContext } from '~/lib/i18n/Translator';

import { type EmphasisHeading } from './content';

type HeadingId = keyof Messages['site']['headings'];

export function emphasisHeading(
    { t }: TextContext<'site'>,
    id: HeadingId,
): EmphasisHeading {
    return {
        before: t(`headings.${id}.before`),
        emphasis: t(`headings.${id}.emphasis`),
    };
}
