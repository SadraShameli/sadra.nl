'use client';

import { type ComponentProps, useRef, useState } from 'react';

import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { DialogContent } from '~/components/ui/dialog';

export function EditDialogContent({
    children,
    isDirty,
    isSaving,
    onDiscard,
    ...properties
}: ComponentProps<typeof DialogContent> & {
    readonly isDirty: boolean;
    readonly isSaving: boolean;
    readonly onDiscard: () => void;
}) {
    const [isAsking, setIsAsking] = useState(false);
    const lastFocused = useRef<HTMLElement | null>(null);
    const holdClose = (event: { preventDefault: () => void }) => {
        if (!isDirty && !isSaving) return;
        event.preventDefault();
        if (!isSaving) setIsAsking(true);
    };
    return (
        <DialogContent
            {...properties}
            onCloseClick={holdClose}
            onEscapeKeyDown={holdClose}
            onFocusCapture={({ currentTarget, target }) => {
                if (
                    target instanceof HTMLElement &&
                    currentTarget.contains(target)
                ) {
                    lastFocused.current = target;
                }
            }}
            onPointerDownOutside={holdClose}
        >
            {children}
            <ConfirmDialog
                cancelLabel="Keep editing"
                confirmLabel="Discard"
                description="What you changed in this window is not saved."
                onCloseAutoFocus={(event) => {
                    if (lastFocused.current?.isConnected !== true) return;
                    event.preventDefault();
                    lastFocused.current.focus();
                }}
                onConfirm={onDiscard}
                onOpenChange={setIsAsking}
                open={isAsking}
                title="Discard your changes?"
            />
        </DialogContent>
    );
}
