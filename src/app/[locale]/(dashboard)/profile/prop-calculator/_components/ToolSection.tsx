'use client';

import {
    createContext,
    type ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import { HEADER_SCROLL_MARGIN } from '~/app/[locale]/(app)/_components/headerHeight';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import InfoPopover, { INFO_ROOM_CLASS } from '~/components/ui/info-popover';
import { type ToolSectionId } from '~/lib/site/toolSectionIds';
import { cn } from '~/lib/utilities';

type SectionComputingReporter = (isComputing: boolean) => void;

const SectionComputingContext = createContext<null | SectionComputingReporter>(
    null,
);

interface ToolSectionProperties {
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    contentClassName?: string;
    description?: ReactNode;
    id: ToolSectionId;
    info?: ReactNode;
    isComputing?: boolean;
    isPanel?: boolean;
    srOnlyHeading?: boolean;
    title: string;
}

export function ToolSection({
    actions,
    children,
    className,
    contentClassName,
    description,
    id,
    info,
    isComputing = false,
    isPanel = false,
    srOnlyHeading = false,
    title,
}: ToolSectionProperties) {
    const [isContentComputing, setIsContentComputing] = useState(false);
    const headingId = `${id}-heading`;
    const heading = (
        <ToolSectionHeading
            className={cn(
                srOnlyHeading && 'sr-only',
                !isPanel && info !== undefined && ['inline', INFO_ROOM_CLASS],
            )}
            id={headingId}
        >
            {title}
        </ToolSectionHeading>
    );
    return (
        <section
            aria-labelledby={headingId}
            className={cn(
                `app-prop-calculator__section-${id}`,
                'flex flex-col gap-4',
                HEADER_SCROLL_MARGIN,
                className,
            )}
            id={id}
        >
            {isPanel ? (
                <ToolPanel
                    actions={actions}
                    contentClassName={contentClassName}
                    description={description}
                    info={info}
                    isComputing={isComputing || isContentComputing}
                    title={title}
                    titleId={headingId}
                >
                    <SectionComputingContext value={setIsContentComputing}>
                        {children}
                    </SectionComputingContext>
                </ToolPanel>
            ) : (
                <>
                    {info === undefined ? (
                        heading
                    ) : (
                        <div>
                            {heading}
                            <InfoPopover isAfterText title={title}>
                                {info}
                            </InfoPopover>
                        </div>
                    )}
                    {children}
                </>
            )}
        </section>
    );
}

export function useSectionComputing(isComputing: boolean): void {
    const report = useContext(SectionComputingContext);
    useEffect(() => {
        if (report === null) return;
        report(isComputing);
        return () => {
            report(false);
        };
    }, [isComputing, report]);
}
