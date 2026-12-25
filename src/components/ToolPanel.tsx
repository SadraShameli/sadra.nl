import { useTranslations } from 'next-intl';
import { type ComponentProps, type ReactNode, type Ref } from 'react';

import { ComputingIndicator } from '~/components/ComputingIndicator';
import { NotPrintedYet } from '~/components/NotPrintedYet';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Card, CardContent, CardHeader } from '~/components/ui/card';
import InfoPopover, { INFO_ROOM_CLASS } from '~/components/ui/info-popover';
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
            <CardHeader className="gap-x-4 gap-y-1.5">
                <div
                    className={cn(
                        'min-w-0',
                        actions !== undefined &&
                            'max-md:max-w-[calc(100%-3.5rem)]',
                    )}
                >
                    <ToolSectionHeading
                        as={titleAs}
                        className={cn(
                            'inline',
                            info !== undefined && INFO_ROOM_CLASS,
                        )}
                        id={titleId}
                        ref={titleReference}
                    >
                        {title}
                    </ToolSectionHeading>
                    {info === undefined ? null : (
                        <InfoPopover
                            isAfterText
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
                {description === undefined ? null : (
                    <p
                        className={cn(
                            'order-1 m-0 basis-full text-sm text-pretty text-ink-muted',
                            isComputing && 'print:hidden',
                        )}
                    >
                        {description}
                    </p>
                )}
                {actions === undefined ? null : (
                    <div className="flex flex-wrap items-center gap-2 empty:hidden max-md:has-[>:not([data-size^=icon])]:order-2 max-md:has-[>:not([data-size^=icon])]:mt-1.5 max-md:has-[>[data-slot=columns-menu-place]:only-child]:hidden">
                        {actions}
                    </div>
                )}
            </CardHeader>
            {isComputing && <NotPrintedYet className="px-4 md:px-6" />}
            <CardContent
                className={cn(
                    'flex flex-col gap-5',
                    contentClassName,
                    isComputing && 'print:hidden',
                )}
            >
                {children}
            </CardContent>
        </Card>
    );
}
