import { type EmphasisHeading } from '~/lib/site/content';

export function EmphasisTitle({
    heading,
}: {
    readonly heading: EmphasisHeading;
}) {
    const separator = heading.stacked ? <br /> : ' ';
    return (
        <>
            {heading.before === undefined ? null : (
                <>
                    {heading.before}
                    {separator}
                </>
            )}
            <em className="text-camel">{heading.emphasis}</em>
            {heading.after === undefined ? null : ` ${heading.after}`}
        </>
    );
}
