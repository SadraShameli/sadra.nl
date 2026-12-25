import { type ReactNode } from 'react';

import InfoPopover from '~/components/ui/info-popover';

export function TextWithInfo({
    children,
    info,
    title,
}: {
    readonly children: ReactNode;
    readonly info?: ReactNode;
    readonly title: string;
}) {
    if (info === undefined) return <span>{children}</span>;
    return (
        <>
            <span className="after:content-['\00a0']">{children}</span>
            <InfoPopover className="align-[-0.15em]" title={title}>
                {info}
            </InfoPopover>
        </>
    );
}
