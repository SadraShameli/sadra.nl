import { Fragment } from 'react';

import { SkeletonText } from '~/components/ui/skeleton';

const CHARACTERS_PER_WORD = 10;

export function PendingText({ characters }: { readonly characters: number }) {
    return Array.from(
        { length: Math.max(1, Math.round(characters / CHARACTERS_PER_WORD)) },
        (_, index) => (
            <Fragment key={index}>
                {index > 0 && ' '}
                <SkeletonText className="w-[4.5em]" />
            </Fragment>
        ),
    );
}
