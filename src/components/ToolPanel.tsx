import { useTranslations } from 'next-intl';
import { type ComponentProps, type ReactNode, type Ref } from 'react';

import { ComputingIndicator } from '~/components/ComputingIndicator';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Card, CardContent, CardHeader } from '~/components/ui/card';
import InfoPopover from '~/components/ui/info-popover';
import { type TitleTag } from '~/components/ui/title-tag';
import { cn } from '~/lib/utilities';

type ToolPanelProperties = Omit<ComponentProps<typeof Card>, 'title'> & {
    readonly actions?: ReactNode;
    readonly children: ReactNode;
    readonly contentClassName?: string;
    readonly description?: ReactNode;
    readonly info?: ReactNode;
    readonly isComputing?: boolean;
    readonly title: ReactNode;
    readonly titleAs?: TitleTag;
    readonly titleId?: string;
    readonly titleReference?: Ref<HTMLHeadingElement>;
};

export function ToolPanel({
    actions,
    children,
    className,
    contentClassName,
    description,
    info,
    isComputing = false,
    title,
    titleAs = 'h2',
    titleId,
    titleReference,
    ...properties
}: ToolPanelProperties) {
    const t = useTranslations('common.info');
    return (
        <Card
            aria-busy={isComputing || undefined}
            className={cn('app-tool__panel', 'min-w-0', className)}
            {...properties}
        >
            <CardHeader className="flex-col items-stretch gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                        <ToolSectionHeading
                            as={titleAs}
                            className="inline"
                            id={titleId}
                            ref={titleReference}
                        >
                            {title}
                        </ToolSectionHeading>
                        {info === undefined ? null : (
                            <InfoPopover
                                className="ml-2 align-[-0.15em]"
                                title={
                                    typeof title === 'string'
                                        ? title
                                        : t('aboutPanel')
                                }
                            >
                                {info}
                            </InfoPopover>
                        )}
                        {isComputing ? (
                            <span className="ml-2 inline-flex align-middle">
                                <ComputingIndicator />
                            </span>
                        ) : null}
                    </div>
                    {actions === undefined ? null : (
                        <div className="flex flex-wrap items-center gap-2 empty:hidden">
                            {actions}
                        </div>
                    )}
                </div>
                {description === undefined ? null : (
                    <p className="m-0 text-sm text-pretty text-ink-muted">
                        {description}
                    </p>
                )}
            </CardHeader>
            <CardContent
                className={cn('flex flex-col gap-5', contentClassName)}
            >
                {children}
            </CardContent>
        </Card>
    );
}
