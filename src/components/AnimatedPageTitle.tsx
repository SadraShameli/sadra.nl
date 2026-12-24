import { type Ref } from 'react';

import { type EmphasisHeading } from '~/lib/site/content';

import { HeadingWords } from './HeadingWords';

export function AnimatedPageTitle({
    className,
    heading,
    ref,
}: {
    readonly className?: string;
    readonly heading: EmphasisHeading;
    readonly ref?: Ref<HTMLHeadingElement>;
}) {
    return (
        <h1
            className={className}
            data-reveal="playing"
            ref={ref}
            tabIndex={ref === undefined ? undefined : -1}
        >
            <HeadingWords heading={heading} />
        </h1>
    );
}
