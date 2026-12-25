'use client';

import { type RowData } from '@tanstack/react-table';
import { type LucideIcon, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, type RefObject, useRef, useState } from 'react';

import { Button } from '~/components/ui/button';
import {
    ConfirmDialog,
    type ConfirmTone,
} from '~/components/ui/confirm-dialog';
import {
    DataTableAlign,
    type DataTableColumn,
    type DataTableCore,
} from '~/components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';
import { type Translator } from '~/lib/i18n/Translator';
import { cn } from '~/lib/utilities';

export enum RowActionKind {
    Download = 'download',
    Link = 'link',
    Select = 'select',
}

export enum StandardRowAction {
    Delete = 'delete',
    Edit = 'edit',
}

export type RowAction = RowDownloadAction | RowLinkAction | RowSelectAction;

export interface RowSelectAction extends RowActionBase {
    readonly confirm?: RowActionConfirm;
    readonly isDestructive?: boolean;
    readonly kind: RowActionKind.Select;
    readonly onSelect: () => void;
}

interface RowActionBase {
    readonly hasVisibleLabel?: boolean;
    readonly icon?: LucideIcon;
    readonly isDisabled?: boolean;
    readonly label: RowActionLabel;
}

interface RowActionConfirm {
    readonly confirmLabel: RowActionLabel;
    readonly description: ReactNode;
    readonly isBlocked?: boolean;
    readonly title: ReactNode;
    readonly tone?: ConfirmTone;
}

type RowActionLabel = string | { readonly standard: StandardRowAction };

interface RowDownloadAction extends RowActionBase {
    readonly fileName?: string;
    readonly href: string;
    readonly kind: RowActionKind.Download;
}

interface RowLinkAction extends RowActionBase {
    readonly kind: RowActionKind.Link;
    readonly link: (content: ReactNode) => ReactNode;
}

const ROW_ACTIONS_COLUMN_ID = 'actions';
const CARD_LAYOUT_END_PX = 768;
const MENU_GAP_PX = 4;
const TALLEST_COVERED_ROW_PX = 240;

const EDIT_LABEL = { standard: StandardRowAction.Edit } as const;

const DELETE_LABEL = { standard: StandardRowAction.Delete } as const;

export function deleteRowAction({
    description,
    isBlocked,
    isDisabled,
    onDelete,
    title,
}: {
    readonly description: ReactNode;
    readonly isBlocked?: boolean;
    readonly isDisabled?: boolean;
    readonly onDelete: () => void;
    readonly title: ReactNode;
}): RowSelectAction {
    return {
        confirm: {
            confirmLabel: DELETE_LABEL,
            description,
            isBlocked,
            title,
        },
        icon: Trash2,
        isDestructive: true,
        isDisabled,
        kind: RowActionKind.Select,
        label: DELETE_LABEL,
        onSelect: onDelete,
    };
}

export function downloadRowAction(
    action: RowActionBase & {
        readonly fileName?: string;
        readonly href: string;
    },
): RowAction {
    return { ...action, kind: RowActionKind.Download };
}

export function editRowAction(
    onEdit: () => void,
    isDisabled?: boolean,
): RowSelectAction {
    return {
        icon: Pencil,
        isDisabled,
        kind: RowActionKind.Select,
        label: EDIT_LABEL,
        onSelect: onEdit,
    };
}

export function linkRowAction({
    href,
    ...action
}: RowActionBase & { readonly href: AppRoute }): RowAction {
    return {
        ...action,
        kind: RowActionKind.Link,
        link: (content) => <Link href={href}>{content}</Link>,
    };
}

export function newTabRowAction({
    href,
    ...action
}: RowActionBase & { readonly href: string }): RowAction {
    return {
        ...action,
        kind: RowActionKind.Link,
        link: (content) => (
            <a href={href} rel="noopener noreferrer" target="_blank">
                {content}
            </a>
        ),
    };
}

export function rowActionsColumn<TData extends RowData>({
    actionsOf,
    isPendingOf,
    labelOf,
}: {
    readonly actionsOf: (
        row: TData,
        table: DataTableCore<TData>,
    ) => readonly RowAction[];
    readonly isPendingOf?: (row: TData) => boolean;
    readonly labelOf: (row: TData) => string;
}): DataTableColumn<TData> {
    return {
        cell: ({ row, table }) => (
            <RowActionsMenu
                actions={actionsOf(row.original, table)}
                isPending={isPendingOf?.(row.original)}
                label={labelOf(row.original)}
            />
        ),
        enableSorting: false,
        header: RowActionsHeader,
        id: ROW_ACTIONS_COLUMN_ID,
        meta: { align: DataTableAlign.End, isRowActions: true },
    };
}

export function RowActionsMenu({
    actions,
    isPending = false,
    label,
}: {
    readonly actions: readonly RowAction[];
    readonly isPending?: boolean;
    readonly label: string;
}) {
    const t = useTranslations('common');
    const triggerReference = useRef<HTMLButtonElement>(null);
    const [confirming, setConfirming] = useState<null | RowSelectAction>(null);
    const [menuOffset, setMenuOffset] = useState(MENU_GAP_PX);
    if (actions.length === 0) return null;
    const select = (action: RowSelectAction) => {
        triggerReference.current?.focus();
        if (action.confirm === undefined) {
            action.onSelect();
            return;
        }
        setConfirming(action);
    };
    const [onlyAction, ...others] = actions;
    return (
        <>
            {onlyAction !== undefined && others.length === 0 ? (
                <SingleRowAction
                    action={onlyAction}
                    buttonReference={triggerReference}
                    isPending={isPending}
                    onSelect={select}
                    rowLabel={label}
                />
            ) : (
                <DropdownMenu
                    modal={false}
                    onOpenChange={(isOpen) => {
                        if (isOpen)
                            setMenuOffset(
                                offsetBelowRow(triggerReference.current),
                            );
                    }}
                >
                    <DropdownMenuTrigger asChild>
                        <Button
                            aria-label={t('rowActions.menu', { label })}
                            className="app-row-actions"
                            disabled={isPending}
                            ref={triggerReference}
                            size="icon-sm"
                            type="button"
                            variant="ghost"
                        >
                            <MoreHorizontal />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="min-w-36"
                        sideOffset={menuOffset}
                    >
                        <DropdownMenuGroup>
                            {actions.map((action) => (
                                <RowActionItem
                                    action={action}
                                    key={labelText(t, action.label)}
                                    onSelect={select}
                                />
                            ))}
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
            {confirming?.confirm !== undefined && (
                <ConfirmDialog
                    confirmLabel={labelText(t, confirming.confirm.confirmLabel)}
                    description={confirming.confirm.description}
                    isBlocked={confirming.confirm.isBlocked}
                    isPending={isPending}
                    onConfirm={() => {
                        confirming.onSelect();
                        setConfirming(null);
                    }}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) setConfirming(null);
                    }}
                    open
                    title={confirming.confirm.title}
                    tone={confirming.confirm.tone}
                />
            )}
        </>
    );
}

function labelText(t: Translator<'common'>, label: RowActionLabel): string {
    return typeof label === 'string' ? label : t(`actions.${label.standard}`);
}

function offsetBelowRow(trigger: HTMLElement | null): number {
    const row = trigger?.closest('tr');
    if (trigger === null || !row || window.innerWidth >= CARD_LAYOUT_END_PX)
        return MENU_GAP_PX;
    const { bottom, height } = row.getBoundingClientRect();
    return height > TALLEST_COVERED_ROW_PX
        ? MENU_GAP_PX
        : bottom - trigger.getBoundingClientRect().bottom + MENU_GAP_PX;
}

function RowActionItem({
    action,
    onSelect,
}: {
    readonly action: RowAction;
    readonly onSelect: (action: RowSelectAction) => void;
}) {
    const t = useTranslations('common');
    const content = (
        <>
            {action.icon === undefined ? null : <action.icon aria-hidden />}
            {labelText(t, action.label)}
        </>
    );
    switch (action.kind) {
        case RowActionKind.Download: {
            return (
                <DropdownMenuItem asChild disabled={action.isDisabled}>
                    <a download={action.fileName ?? ''} href={action.href}>
                        {content}
                    </a>
                </DropdownMenuItem>
            );
        }
        case RowActionKind.Link: {
            return (
                <DropdownMenuItem asChild disabled={action.isDisabled}>
                    {action.link(content)}
                </DropdownMenuItem>
            );
        }
        case RowActionKind.Select: {
            return (
                <DropdownMenuItem
                    disabled={action.isDisabled}
                    onSelect={() => onSelect(action)}
                    variant={
                        action.isDestructive === true
                            ? 'destructive'
                            : 'default'
                    }
                >
                    {content}
                </DropdownMenuItem>
            );
        }
    }
}

function RowActionsHeader() {
    const t = useTranslations('common.rowActions');
    return <span className="sr-only">{t('column')}</span>;
}

function SingleRowAction({
    action,
    buttonReference,
    isPending,
    onSelect,
    rowLabel,
}: {
    readonly action: RowAction;
    readonly buttonReference: RefObject<HTMLButtonElement | null>;
    readonly isPending: boolean;
    readonly onSelect: (action: RowSelectAction) => void;
    readonly rowLabel: string;
}) {
    const t = useTranslations('common');
    const text = labelText(t, action.label);
    const isIconOnly =
        action.icon !== undefined && action.hasVisibleLabel !== true;
    const content = (
        <>
            {action.icon === undefined ? null : <action.icon aria-hidden />}
            {isIconOnly ? null : text}
        </>
    );
    const isDisabled = isPending || action.isDisabled === true;
    const isDestructive =
        action.kind === RowActionKind.Select && action.isDestructive === true;
    const shared = {
        'aria-label': t('rowActions.single', { action: text, label: rowLabel }),
        className: cn(
            'app-row-actions',
            isDestructive && isIconOnly && 'border-transparent',
        ),
        size: isIconOnly ? 'icon-sm' : 'sm',
        variant: isDestructive
            ? 'destructive'
            : isIconOnly
              ? 'ghost'
              : 'outline',
    } as const;
    const button =
        isDisabled || action.kind === RowActionKind.Select ? (
            <Button
                {...shared}
                disabled={isDisabled}
                onClick={() => {
                    if (action.kind === RowActionKind.Select) onSelect(action);
                }}
                ref={buttonReference}
                type="button"
            >
                {content}
            </Button>
        ) : (
            <Button {...shared} asChild>
                {action.kind === RowActionKind.Link ? (
                    action.link(content)
                ) : (
                    <a download={action.fileName ?? ''} href={action.href}>
                        {content}
                    </a>
                )}
            </Button>
        );
    if (!isIconOnly) return button;
    return (
        <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>{text}</TooltipContent>
        </Tooltip>
    );
}
