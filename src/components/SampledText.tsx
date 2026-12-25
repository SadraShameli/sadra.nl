import { Fragment, type ReactNode } from 'react';

const EDGE = '\u{FFFC}';

export function SampledSentence({
    write,
}: {
    readonly write: (sampled: (sample: string) => string) => string;
}) {
    return write((sample) => `${EDGE}${sample}${EDGE}`)
        .split(EDGE)
        .map((part, index) => (
            <Fragment key={index}>
                {index % 2 === 1 ? <SampledText>{part}</SampledText> : part}
            </Fragment>
        ));
}

export function SampledText({ children }: { readonly children: ReactNode }) {
    return (
        <span
            aria-hidden
            className="animate-pulse bg-linear-to-r from-ink/10 to-ink/10 box-decoration-clone bg-size-[100%_0.75em] bg-center bg-no-repeat text-transparent select-none print:invisible"
            data-slot="skeleton"
        >
            {children}
        </span>
    );
}
