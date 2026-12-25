'use client';

import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { Button } from '~/components/ui/button';
import { SortableItemHandle } from '~/components/ui/sortable';
import { cn } from '~/lib/utilities';

const UNDO_MS = 10_000;
const UNDO_TOAST_ID = 'cv-removal';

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

export function dismissUndo(): void {
    toast.dismiss(UNDO_TOAST_ID);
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
    onRemove: () => () => void;
}) {
    const t = useTranslations('resume.editor.list');
    return (
        <Button
            aria-label={t('remove', { item: label })}
            className={cn('shrink-0', className)}
            onClick={() => {
                const restore = onRemove();
                toast(t('removed', { item: label }), {
                    action: { label: t('undo'), onClick: restore },
                    className: 'pointer-events-auto',
                    duration: UNDO_MS,
                    id: UNDO_TOAST_ID,
                });
            }}
            size="icon"
            type="button"
            variant="destructive-ghost"
        >
            <Trash2 />
        </Button>
    );
}
