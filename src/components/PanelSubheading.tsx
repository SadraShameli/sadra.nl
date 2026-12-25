import { useTranslations } from 'next-intl';
import { type ReactNode } from 'react';

import InfoPopover from '~/components/ui/info-popover';
import { type TitleTag } from '~/components/ui/title-tag';
import { cn } from '~/lib/utilities';

export function PanelSubheading({
    as: Tag = 'h3',
    children,
    className,
    id,
    info,
}: {
    readonly as?: TitleTag;
    readonly children: ReactNode;
    readonly className?: string;
    readonly id?: string;
    readonly info?: ReactNode;
}) {
    const t = useTranslations('common.info');
    const heading = (
        <Tag
            className={cn(
                'm-0 text-sm font-medium text-ink',
                info === undefined ? className : 'inline',
            )}
            id={id}
        >
            {children}
        </Tag>
    );
    if (info === undefined) return heading;
    return (
        <div className={cn('min-w-0', className)}>
            {heading}
            <InfoPopover
                className="ml-2 align-[-0.15em]"
                title={typeof children === 'string' ? children : t('aboutPart')}
            >
                {info}
            </InfoPopover>
        </div>
    );
}
