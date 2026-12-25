'use client';

import { useTranslations } from 'next-intl';

import { FieldDescription, FieldLegend, FieldSet } from '~/components/ui/field';
import {
    Sortable,
    SortableContent,
    SortableItem,
} from '~/components/ui/sortable';

import { dismissUndo, DragHandle } from './CvListControls';

export function CvSectionOrder({
    onMove,
    sections,
}: {
    onMove: (from: number, to: number) => void;
    sections: readonly { id: string; title: string }[];
}) {
    const t = useTranslations('resume.editor.sections');
    if (sections.length === 0) return null;

    return (
        <FieldSet className="min-w-0 gap-2">
            <FieldLegend variant="label">{t('order')}</FieldLegend>
            <FieldDescription className="nth-last-2:mt-0">
                {t('orderDescription')}
            </FieldDescription>
            <Sortable
                getItemLabel={(id) =>
                    sections.find((section) => section.id === id)?.title ?? ''
                }
                onMove={({ activeIndex, overIndex }) => {
                    dismissUndo();
                    onMove(activeIndex, overIndex);
                }}
                value={sections.map(({ id }) => id)}
            >
                <SortableContent asChild>
                    <ol className="m-0 flex list-none flex-col gap-2 p-0">
                        {sections.map(({ id, title }) => (
                            <SortableItem asChild key={id} value={id}>
                                <li className="flex items-center gap-2 rounded-lg border border-border bg-card py-1 pr-3 pl-1">
                                    <DragHandle label={title} />
                                    <span className="min-w-0 text-sm font-medium wrap-break-word">
                                        {title}
                                    </span>
                                </li>
                            </SortableItem>
                        ))}
                    </ol>
                </SortableContent>
            </Sortable>
        </FieldSet>
    );
}
