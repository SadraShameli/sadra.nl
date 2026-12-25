import { type ClipboardEvent, useRef, useState } from 'react';

import { type Locale } from './Locale';
import {
    editTypedNumber,
    shownNumberDraft,
    type TypedNumberDraft,
    type TypedNumberShape,
} from './typedNumber';

export function useTypedNumberDraft(locale: Locale, shape?: TypedNumberShape) {
    const [draft, setDraft] = useState<null | TypedNumberDraft>(null);
    const pasted = useRef<null | string>(null);
    return {
        draft,
        forget: () => setDraft(null),
        notePaste: ({ clipboardData }: ClipboardEvent) => {
            pasted.current = clipboardData.getData('text');
        },
        readEdit: (
            typed: string,
            shown: string,
            canonical: string,
        ): TypedNumberDraft => {
            const before =
                draft?.typed === shown
                    ? draft
                    : shownNumberDraft(locale, shown, canonical);
            const next = editTypedNumber(
                locale,
                before,
                typed,
                pasted.current,
                shape,
            );
            pasted.current = null;
            setDraft(next);
            return next;
        },
    };
}
