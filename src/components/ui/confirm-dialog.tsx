'use client';

import { useTranslations } from 'next-intl';
import { type MouseEvent, type ReactNode } from 'react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '~/components/ui/alert-dialog';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';

export enum ConfirmTone {
    Default = 'default',
    Destructive = 'destructive',
}

export function ConfirmDialog({
    cancelLabel,
    children,
    confirmLabel,
    description,
    isBlocked = false,
    isPending = false,
    onCloseAutoFocus,
    onConfirm,
    onOpenChange,
    open,
    title,
    tone = ConfirmTone.Destructive,
    tooltip,
}: {
    readonly cancelLabel?: string;
    readonly children?: ReactNode;
    readonly confirmLabel: ReactNode;
    readonly description: ReactNode;
    readonly isBlocked?: boolean;
    readonly isPending?: boolean;
    readonly onCloseAutoFocus?: (event: Event) => void;
    readonly onConfirm: (event: MouseEvent<HTMLButtonElement>) => void;
    readonly onOpenChange?: (isOpen: boolean) => void;
    readonly open?: boolean;
    readonly title: ReactNode;
    readonly tone?: ConfirmTone;
    readonly tooltip?: string;
}) {
    const t = useTranslations('common.actions');
    const trigger =
        children === undefined ? null : (
            <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        );
    return (
        <AlertDialog onOpenChange={onOpenChange} open={open}>
            {tooltip === undefined || trigger === null ? (
                trigger
            ) : (
                <Tooltip>
                    <TooltipTrigger asChild>{trigger}</TooltipTrigger>
                    <TooltipContent>{tooltip}</TooltipContent>
                </Tooltip>
            )}
            <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>
                        {cancelLabel ?? t('cancel')}
                    </AlertDialogCancel>
                    <AlertDialogAction
                        className={
                            tone === ConfirmTone.Destructive
                                ? 'border-0 bg-destructive text-destructive-foreground hover:bg-destructive/85'
                                : undefined
                        }
                        disabled={isPending || isBlocked}
                        onClick={onConfirm}
                        variant={
                            tone === ConfirmTone.Destructive
                                ? 'destructive'
                                : 'default'
                        }
                    >
                        {confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
