import { Fragment } from 'react';

import { SkeletonText } from '~/components/ui/skeleton';

const GAP = '\u{FFFC}';

export function PendingSentence({
    className = 'w-12',
    write,
}: {
    readonly className?: string;
    readonly write: (gap: string) => string;
}) {
    return write(GAP)
        .split(GAP)
        .map((part, index) => (
            <Fragment key={index}>
                {index > 0 && <SkeletonText className={className} />}
                {part}
            </Fragment>
        ));
}
