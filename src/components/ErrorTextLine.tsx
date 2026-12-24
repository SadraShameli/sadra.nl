'use client';

import { useErrorText } from '~/lib/i18n/useText';

export function ErrorTextLine({ text }: { readonly text: string }) {
    return useErrorText()(text);
}
