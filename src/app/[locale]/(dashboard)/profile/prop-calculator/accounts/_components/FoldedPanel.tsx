'use client';

import { ChevronDown } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

export function FoldedPanel({
    children,
    description,
    hasProblem,
    isInitiallyOpen,
    title,
}: {
    readonly children: ReactNode;
    readonly description: string;
    readonly hasProblem: boolean;
    readonly isInitiallyOpen: boolean;
    readonly title: string;
}) {
    const { t } = useText('propAccountDetail');
    const [isChosenOpen, setIsChosenOpen] = useState(isInitiallyOpen);
    const contentId = useId();
    const isOpen = isChosenOpen || hasProblem;
    return (
        <ToolPanel
            actions={
                <Button
                    aria-controls={contentId}
                    aria-expanded={isOpen}
                    aria-label={t(
                        isOpen ? 'form.fold.hideNamed' : 'form.fold.showNamed',
                        { title },
                    )}
                    onClick={() => {
                        setIsChosenOpen(!isOpen);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {t(isOpen ? 'form.fold.hide' : 'form.fold.show')}
                    <ChevronDown
                        className={cn(
                            'transition-transform',
                            isOpen && 'rotate-180',
                        )}
                    />
                </Button>
            }
            className={cn(!isOpen && '*:data-[slot=card-content]:hidden')}
            contentClassName="gap-4"
            description={description}
            title={title}
        >
            <div className="flex flex-col gap-4" id={contentId}>
                {children}
            </div>
        </ToolPanel>
    );
}
