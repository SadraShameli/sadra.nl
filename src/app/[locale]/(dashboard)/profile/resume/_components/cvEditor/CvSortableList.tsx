'use client';

import { type ReactNode } from 'react';

import { numberedItemLabel } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import {
    Sortable,
    SortableContent,
    SortableItem,
} from '~/components/ui/sortable';
import { cn } from '~/lib/utilities';

import {
    AddItemButton,
    dismissUndo,
    DragHandle,
    RemoveItemButton,
} from './CvListControls';

export enum CvSortableVariant {
    Card = 'card',
    Plain = 'plain',
    TitledCard = 'titled-card',
}

interface CvSortableVariantClasses {
    readonly controls: string;
    readonly item: string;
    readonly list: string;
}

export const CV_CARD_HEADER_CLASS = 'min-h-11';

const CARD_CLASS = 'rounded-lg border border-border bg-card p-4';

const CARD_CONTROLS_CLASS = 'md:self-center';

const INLINE_ITEM_CLASS = 'items-start gap-y-2';

const LIST_GAP_CLASS = 'gap-3';

export function CvSortableList<Item extends { id: string }>({
    addLabel,
    fields,
    itemNoun,
    onAdd,
    onMove,
    onRemove,
    renderActions,
    renderItem,
    variant,
}: {
    addLabel: string;
    fields: Item[];
    itemNoun: string;
    onAdd: () => void;
    onMove: (from: number, to: number) => void;
    onRemove: (index: number) => () => void;
    renderActions?: (index: number) => ReactNode;
    renderItem: (field: Item, index: number) => ReactNode;
    variant: CvSortableVariant;
}) {
    const isTitled = variant === CvSortableVariant.TitledCard;
    const classes = variantClasses(variant);
    return (
        <div className="flex flex-col gap-3">
            {fields.length > 0 && (
                <Sortable
                    getItemLabel={(id) =>
                        numberedItemLabel(
                            itemNoun,
                            fields.findIndex((field) => field.id === id),
                        )
                    }
                    onMove={({ activeIndex, overIndex }) => {
                        dismissUndo();
                        onMove(activeIndex, overIndex);
                    }}
                    value={fields.map((field) => field.id)}
                >
                    <SortableContent asChild>
                        <ol
                            className={cn(
                                'm-0 flex list-none flex-col p-0',
                                classes.list,
                            )}
                        >
                            {fields.map((field, index) => (
                                <SortableItem
                                    asChild
                                    key={field.id}
                                    value={field.id}
                                >
                                    <li
                                        className={cn(
                                            'grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2',
                                            classes.item,
                                        )}
                                    >
                                        <DragHandle
                                            className={classes.controls}
                                            label={numberedItemLabel(
                                                itemNoun,
                                                index,
                                            )}
                                        />
                                        <span
                                            aria-hidden
                                            className={cn(
                                                'col-start-2 row-start-1 self-center truncate text-sm text-ink-muted',
                                                !isTitled && 'md:hidden',
                                            )}
                                        >
                                            {numberedItemLabel(itemNoun, index)}
                                        </span>
                                        <div
                                            className={cn(
                                                'col-span-full row-start-2 min-w-0',
                                                !isTitled &&
                                                    'md:col-span-1 md:col-start-2 md:row-start-1',
                                            )}
                                        >
                                            {renderItem(field, index)}
                                        </div>
                                        <div
                                            className={cn(
                                                'col-start-3 row-start-1 flex items-center gap-1',
                                                classes.controls,
                                            )}
                                        >
                                            {renderActions?.(index)}
                                            <RemoveItemButton
                                                label={numberedItemLabel(
                                                    itemNoun,
                                                    index,
                                                )}
                                                onRemove={() => onRemove(index)}
                                            />
                                        </div>
                                    </li>
                                </SortableItem>
                            ))}
                        </ol>
                    </SortableContent>
                </Sortable>
            )}
            <AddItemButton label={addLabel} onAdd={onAdd} />
        </div>
    );
}

function variantClasses(variant: CvSortableVariant): CvSortableVariantClasses {
    switch (variant) {
        case CvSortableVariant.Card: {
            return {
                controls: CARD_CONTROLS_CLASS,
                item: cn(INLINE_ITEM_CLASS, CARD_CLASS),
                list: LIST_GAP_CLASS,
            };
        }
        case CvSortableVariant.Plain: {
            return {
                controls: '',
                item: INLINE_ITEM_CLASS,
                list: LIST_GAP_CLASS,
            };
        }
        case CvSortableVariant.TitledCard: {
            return {
                controls: '',
                item: cn('items-center gap-y-4', CARD_CLASS),
                list: LIST_GAP_CLASS,
            };
        }
    }
}
