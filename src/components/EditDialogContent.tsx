'use client';

import { useTranslations } from 'next-intl';
import {
    type ComponentProps,
    createContext,
    type ReactNode,
    use,
    useRef,
    useState,
} from 'react';

import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { DialogContent } from '~/components/ui/dialog';

interface EditDialogState {
    readonly askToClose: () => void;
    readonly isSaving: boolean;
}

class EditDialogMissingError extends Error {
    constructor() {
        super('Edit dialog button used outside an EditDialogContent');
        this.name = 'EditDialogMissingError';
    }
}

const EditDialogContext = createContext<EditDialogState | null>(null);

export function EditDialogCancel({
    children,
}: {
    readonly children?: ReactNode;
}) {
    const t = useTranslations('common.actions');
    const dialog = use(EditDialogContext);
    if (dialog === null) throw new EditDialogMissingError();
    return (
        <Button
            disabled={dialog.isSaving}
            onClick={dialog.askToClose}
            type="button"
            variant="outline"
        >
            {children ?? t('cancel')}
        </Button>
    );
}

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
    const t = useTranslations('common.discardChanges');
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
            <EditDialogContext
                value={{
                    askToClose: () => {
                        if (isDirty) setIsAsking(true);
                        else onDiscard();
                    },
                    isSaving,
                }}
            >
                {children}
            </EditDialogContext>
            <ConfirmDialog
                cancelLabel={t('keepEditing')}
                confirmLabel={t('confirm')}
                description={t('description')}
                onCloseAutoFocus={(event) => {
                    if (lastFocused.current?.isConnected !== true) return;
                    event.preventDefault();
                    lastFocused.current.focus();
                }}
                onConfirm={onDiscard}
                onOpenChange={setIsAsking}
                open={isAsking}
                title={t('title')}
            />
        </DialogContent>
    );
}
