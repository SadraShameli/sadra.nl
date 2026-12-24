'use client';

import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import { SortableItemHandle } from '~/components/ui/sortable';
import { cn } from '~/lib/utilities';

export function AddItemButton({
    label,
    onAdd,
}: {
    label: string;
    onAdd: () => void;
}) {
    return (
        <Button
            className="w-fit"
            onClick={onAdd}
            size="sm"
            type="button"
            variant="outline"
        >
            <Plus />
            {label}
        </Button>
    );
}

export function DragHandle({
    className,
    label,
}: {
    className?: string;
    label: string;
}) {
    const t = useTranslations('resume.editor.list');
    return (
        <SortableItemHandle asChild>
            <Button
                aria-label={t('drag', { item: label })}
                className={cn('shrink-0 text-ink-muted', className)}
                size="icon"
                variant="ghost"
            >
                <GripVertical />
            </Button>
        </SortableItemHandle>
    );
}

export function RemoveItemButton({
    className,
    label,
    onRemove,
}: {
    className?: string;
    label: string;
    onRemove: () => void;
}) {
    const t = useTranslations('resume.editor.list');
    return (
        <Button
            aria-label={t('remove', { item: label })}
            className={cn('shrink-0', className)}
            onClick={onRemove}
            size="icon"
            type="button"
            variant="ghost"
        >
            <Trash2 />
        </Button>
    );
}
