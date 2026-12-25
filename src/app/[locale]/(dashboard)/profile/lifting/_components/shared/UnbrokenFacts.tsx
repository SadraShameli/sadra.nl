import { Fragment } from 'react';

const FACT_SEPARATOR = ' · ';

export function UnbrokenFacts({
    facts,
}: {
    readonly facts: readonly (null | string)[];
}) {
    return facts
        .filter((fact) => fact !== null)
        .map((fact, index) => (
            <Fragment key={fact}>
                {index > 0 && FACT_SEPARATOR}
                <span className="whitespace-nowrap">{fact}</span>
            </Fragment>
        ));
}
