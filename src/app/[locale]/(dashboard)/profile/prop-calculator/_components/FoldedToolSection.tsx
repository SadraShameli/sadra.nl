'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useState } from 'react';

import { Button } from '~/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '~/components/ui/collapsible';
import { type ToolSectionId } from '~/lib/site/toolSectionIds';

import { ToolSection } from './ToolSection';

export function FoldedToolSection({
    children,
    description,
    id,
    isComputing,
    title,
}: {
    readonly children: ReactNode;
    readonly description: string;
    readonly id: ToolSectionId;
    readonly isComputing: boolean;
    readonly title: string;
}) {
    const t = useTranslations('propTools.foldedSection');
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const openLinkedSection = () => {
            if (window.location.hash === `#${id}`) setIsOpen(true);
        };
        openLinkedSection();
        window.addEventListener('hashchange', openLinkedSection);
        return () =>
            window.removeEventListener('hashchange', openLinkedSection);
    }, [id]);

    return (
        <Collapsible onOpenChange={setIsOpen} open={isOpen}>
            <ToolSection
                actions={
                    <CollapsibleTrigger asChild>
                        <Button
                            aria-label={t(isOpen ? 'hideNamed' : 'showNamed', {
                                title,
                            })}
                            className="group/fold"
                            size="sm"
                            variant="outline"
                        >
                            {t(isOpen ? 'hide' : 'show')}
                            <ChevronDown
                                aria-hidden
                                className="transition-transform group-data-[state=open]/fold:rotate-180"
                            />
                        </Button>
                    </CollapsibleTrigger>
                }
                contentClassName={isOpen ? undefined : 'hidden'}
                description={description}
                id={id}
                isComputing={isComputing}
                isPanel
                title={title}
            >
                <CollapsibleContent>{children}</CollapsibleContent>
            </ToolSection>
        </Collapsible>
    );
}
