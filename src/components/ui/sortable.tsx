'use client';

import { useIsHydrated } from '@base-ui/utils/hydration';
import { useMergedRefs } from '@base-ui/utils/useMergedRefs';
import {
    type Active,
    type Announcements,
    closestCenter,
    closestCorners,
    defaultDropAnimationSideEffects,
    DndContext,
    type DndContextProps,
    type DragCancelEvent,
    type DragEndEvent,
    type DraggableAttributes,
    type DraggableSyntheticListeners,
    DragOverlay,
    type DragStartEvent,
    type DropAnimation,
    KeyboardSensor,
    MouseSensor,
    type Over,
    type ScreenReaderInstructions,
    TouchSensor,
    type UniqueIdentifier,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    restrictToHorizontalAxis,
    restrictToParentElement,
    restrictToVerticalAxis,
} from '@dnd-kit/modifiers';
import {
    arrayMove,
    hasSortableData,
    horizontalListSortingStrategy,
    SortableContext,
    type SortableContextProps,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS, isKeyboardEvent } from '@dnd-kit/utilities';
import { Slot } from '@radix-ui/react-slot';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import * as ReactDOM from 'react-dom';

import { cn } from '~/lib/utilities';

const orientationConfig = {
    horizontal: {
        collisionDetection: closestCenter,
        modifiers: [restrictToHorizontalAxis, restrictToParentElement],
        strategy: horizontalListSortingStrategy,
    },
    mixed: {
        collisionDetection: closestCorners,
        modifiers: [restrictToParentElement],
        strategy: undefined,
    },
    vertical: {
        collisionDetection: closestCenter,
        modifiers: [restrictToVerticalAxis, restrictToParentElement],
        strategy: verticalListSortingStrategy,
    },
};

const ROOT_NAME = 'Sortable';
const CONTENT_NAME = 'SortableContent';
const ITEM_NAME = 'SortableItem';
const ITEM_HANDLE_NAME = 'SortableItemHandle';
const OVERLAY_NAME = 'SortableOverlay';

interface SortableRootContextValue {
    activeId: null | UniqueIdentifier;
    flatCursor: boolean;
    id: string;
    items: UniqueIdentifier[];
    modifiers: DndContextProps['modifiers'];
    setActiveId: (id: null | UniqueIdentifier) => void;
    strategy: SortableContextProps['strategy'];
}

const SortableRootContext =
    React.createContext<null | SortableRootContextValue>(null);

interface GetItemValue<T> {
    getItemValue: (item: T) => UniqueIdentifier;
}

type SortableProps<T> = Omit<
    DndContextProps,
    'onDragCancel' | 'onDragEnd' | 'onDragStart'
> &
    (T extends object ? GetItemValue<T> : Partial<GetItemValue<T>>) & {
        flatCursor?: boolean;
        getItemLabel?: (item: T) => string;
        onDragCancel?: (event: DragCancelEvent) => void;
        onDragEnd?: (event: DragEndEvent) => void;
        onDragStart?: (event: DragStartEvent) => void;
        onMove?: (
            event: DragEndEvent & { activeIndex: number; overIndex: number },
        ) => void;
        onValueChange?: (items: T[]) => void;
        orientation?: 'horizontal' | 'mixed' | 'vertical';
        strategy?: SortableContextProps['strategy'];
        value: T[];
    };

function Sortable<T>(props: SortableProps<T>) {
    const {
        accessibility,
        collisionDetection,
        flatCursor = false,
        getItemLabel: getItemLabelProp,
        getItemValue: getItemValueProp,
        modifiers,
        onDragCancel: onDragCancelProp,
        onDragEnd: onDragEndProp,
        onDragStart: onDragStartProp,
        onMove,
        onValueChange,
        orientation = 'vertical',
        strategy,
        value,
        ...sortableProps
    } = props;

    const id = React.useId();
    const [activeId, setActiveId] = React.useState<null | UniqueIdentifier>(
        null,
    );
    const t = useTranslations('common.sortable');
    const isKeyboardDragRef = React.useRef(false);
    const overIndexRef = React.useRef<number | undefined>(undefined);

    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: { distance: 4 },
        }),
        useSensor(TouchSensor, {
            activationConstraint: { delay: 250, tolerance: 5 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );
    const config = React.useMemo(
        () => orientationConfig[orientation],
        [orientation],
    );

    const getItemValue = React.useCallback(
        (item: T): UniqueIdentifier => {
            if (getItemValueProp) return getItemValueProp(item);
            if (typeof item === 'string' || typeof item === 'number')
                return item;
            throw new Error(
                '`getItemValue` is required when using array of objects',
            );
        },
        [getItemValueProp],
    );

    const items = React.useMemo(() => {
        return value.map((item) => getItemValue(item));
    }, [value, getItemValue]);

    const onDragStart = React.useCallback(
        (event: DragStartEvent) => {
            onDragStartProp?.(event);

            isKeyboardDragRef.current = isKeyboardEvent(event.activatorEvent);
            setActiveId(event.active.id);
        },
        [onDragStartProp],
    );

    const onDragEnd = React.useCallback(
        (event: DragEndEvent) => {
            onDragEndProp?.(event);
            setActiveId(null);

            const { active, over } = event;
            if (!over || active.id === over.id) return;

            const activeIndex = value.findIndex(
                (item) => getItemValue(item) === active.id,
            );
            const overIndex = value.findIndex(
                (item) => getItemValue(item) === over.id,
            );
            if (activeIndex === -1 || overIndex === -1) return;

            if (onMove) {
                onMove({ ...event, activeIndex, overIndex });
            } else {
                onValueChange?.(arrayMove(value, activeIndex, overIndex));
            }
        },
        [value, onValueChange, onMove, getItemValue, onDragEndProp],
    );

    const onDragCancel = React.useCallback(
        (event: DragEndEvent) => {
            onDragCancelProp?.(event);
            setActiveId(null);
        },
        [onDragCancelProp],
    );

    const announcements: Announcements = React.useMemo(() => {
        const total = value.length;

        function getLabel(id: UniqueIdentifier) {
            const item = value.find((item) => getItemValue(item) === id);
            return item === undefined || !getItemLabelProp
                ? String(id)
                : getItemLabelProp(item);
        }

        function getIndex(entry: Active | null | Over): number | undefined {
            return hasSortableData(entry)
                ? entry.data.current.sortable.index
                : undefined;
        }

        return {
            onDragCancel({ active }) {
                return t('cancelled', {
                    label: getLabel(active.id),
                    position: (getIndex(active) ?? 0) + 1,
                    total,
                });
            },
            onDragEnd({ active, over }) {
                const overIndex = getIndex(over);
                return overIndex === undefined
                    ? t('droppedInPlace', {
                          label: getLabel(active.id),
                          position: (getIndex(active) ?? 0) + 1,
                          total,
                      })
                    : t('dropped', {
                          label: getLabel(active.id),
                          position: overIndex + 1,
                          total,
                      });
            },
            onDragOver({ active, over }) {
                const overIndex = getIndex(over);
                if (overIndex === overIndexRef.current) return;
                overIndexRef.current = overIndex;
                return overIndex === undefined
                    ? t('outside', { label: getLabel(active.id) })
                    : t('over', {
                          label: getLabel(active.id),
                          position: overIndex + 1,
                          total,
                      });
            },
            onDragStart({ active }) {
                const index = getIndex(active) ?? 0;
                overIndexRef.current = index;
                const grabbed = {
                    label: getLabel(active.id),
                    position: index + 1,
                    total,
                };
                return isKeyboardDragRef.current
                    ? t('grabbedByKeyboard', { ...grabbed, orientation })
                    : t('grabbed', grabbed);
            },
        };
    }, [value, getItemValue, getItemLabelProp, orientation, t]);

    const screenReaderInstructions: ScreenReaderInstructions = React.useMemo(
        () => ({
            draggable: t('instructions', { orientation }),
        }),
        [orientation, t],
    );

    const contextValue = React.useMemo<SortableRootContextValue>(
        () => ({
            activeId,
            flatCursor,
            id,
            items,
            modifiers: modifiers ?? config.modifiers,
            setActiveId,
            strategy: strategy ?? config.strategy,
        }),
        [
            id,
            items,
            modifiers,
            strategy,
            config.modifiers,
            config.strategy,
            activeId,
            flatCursor,
        ],
    );

    return (
        <SortableRootContext.Provider value={contextValue}>
            <DndContext
                collisionDetection={
                    collisionDetection ?? config.collisionDetection
                }
                modifiers={modifiers ?? config.modifiers}
                sensors={sensors}
                {...sortableProps}
                accessibility={{
                    announcements,
                    screenReaderInstructions,
                    ...accessibility,
                }}
                id={id}
                onDragCancel={onDragCancel}
                onDragEnd={onDragEnd}
                onDragStart={onDragStart}
            />
        </SortableRootContext.Provider>
    );
}

function useSortableContext(consumerName: string) {
    const context = React.useContext(SortableRootContext);
    if (!context) {
        throw new Error(
            `\`${consumerName}\` must be used within \`${ROOT_NAME}\``,
        );
    }
    return context;
}

const SortableContentContext = React.createContext<boolean>(false);

interface SortableContentProps extends React.ComponentProps<'div'> {
    asChild?: boolean;
    children: React.ReactNode;
    strategy?: SortableContextProps['strategy'];
    withoutSlot?: boolean;
}

interface SortableItemContextValue {
    attributes: DraggableAttributes;
    disabled?: boolean;
    id: string;
    isDragging?: boolean;
    listeners: DraggableSyntheticListeners | undefined;
    setActivatorNodeRef: (node: HTMLElement | null) => void;
}

function SortableContent(props: SortableContentProps) {
    const {
        asChild,
        children,
        ref,
        strategy: strategyProp,
        withoutSlot,
        ...contentProps
    } = props;

    const context = useSortableContext(CONTENT_NAME);

    const ContentPrimitive = asChild ? Slot : 'div';

    return (
        <SortableContentContext.Provider value={true}>
            <SortableContext
                items={context.items}
                strategy={strategyProp ?? context.strategy}
            >
                {withoutSlot ? (
                    children
                ) : (
                    <ContentPrimitive
                        data-slot="sortable-content"
                        {...contentProps}
                        ref={ref}
                    >
                        {children}
                    </ContentPrimitive>
                )}
            </SortableContext>
        </SortableContentContext.Provider>
    );
}

const SortableItemContext =
    React.createContext<null | SortableItemContextValue>(null);

interface SortableItemHandleProps extends React.ComponentProps<'button'> {
    asChild?: boolean;
}

interface SortableItemProps extends React.ComponentProps<'div'> {
    asChild?: boolean;
    asHandle?: boolean;
    disabled?: boolean;
    value: UniqueIdentifier;
}

function SortableItem(props: SortableItemProps) {
    const {
        asChild,
        asHandle,
        className,
        disabled,
        id: idProp,
        ref,
        style,
        value,
        ...itemProps
    } = props;

    const isInSortableContent = React.useContext(SortableContentContext);
    const isInSortableOverlay = React.useContext(SortableOverlayContext);

    if (!isInSortableContent && !isInSortableOverlay) {
        throw new Error(
            `\`${ITEM_NAME}\` must be used within \`${CONTENT_NAME}\` or \`${OVERLAY_NAME}\``,
        );
    }

    if (value === '') {
        throw new Error(`\`${ITEM_NAME}\` value cannot be an empty string`);
    }

    const context = useSortableContext(ITEM_NAME);
    const t = useTranslations('common.sortable');
    const instanceId = React.useId();
    const id = idProp ?? instanceId;
    const {
        attributes,
        isDragging,
        listeners,
        setActivatorNodeRef,
        setNodeRef,
        transform,
        transition,
    } = useSortable({
        attributes: { roleDescription: t('roleDescription') },
        disabled,
        id: value,
    });

    const onNodeRefChange = React.useCallback(
        (node: HTMLElement | null) => {
            setNodeRef(node);
            if (asHandle && !disabled) setActivatorNodeRef(node);
        },
        [disabled, asHandle, setNodeRef, setActivatorNodeRef],
    );

    const composedRef = useMergedRefs(ref, onNodeRefChange);

    const composedStyle = React.useMemo<React.CSSProperties>(() => {
        return {
            transform: CSS.Translate.toString(transform),
            transition,
            ...style,
        };
    }, [transform, transition, style]);

    const itemContext = React.useMemo<SortableItemContextValue>(
        () => ({
            attributes,
            disabled,
            id,
            isDragging,
            listeners,
            setActivatorNodeRef,
        }),
        [id, attributes, listeners, setActivatorNodeRef, isDragging, disabled],
    );

    const handleProps =
        asHandle && !disabled ? { ...attributes, ...listeners } : undefined;

    const ItemPrimitive = asChild ? Slot : 'div';

    return (
        <SortableItemContext.Provider value={itemContext}>
            <ItemPrimitive
                data-disabled={disabled ? '' : undefined}
                data-dragging={isDragging ? '' : undefined}
                data-slot="sortable-item"
                id={id}
                {...itemProps}
                {...handleProps}
                className={cn(
                    'focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-hidden',
                    {
                        'cursor-default': context.flatCursor,
                        'cursor-grab':
                            !isDragging && asHandle && !context.flatCursor,
                        'data-dragging:cursor-grabbing': !context.flatCursor,
                        'pointer-events-none opacity-50': disabled,
                        'relative z-10 bg-card shadow-float ring-1 ring-ink':
                            isDragging,
                        'touch-none select-none': asHandle,
                    },
                    className,
                )}
                ref={composedRef}
                style={composedStyle}
            />
        </SortableItemContext.Provider>
    );
}

function SortableItemHandle(props: SortableItemHandleProps) {
    const { asChild, className, disabled, ref, ...itemHandleProps } = props;

    const context = useSortableContext(ITEM_HANDLE_NAME);
    const itemContext = useSortableItemContext(ITEM_HANDLE_NAME);

    const isDisabled = disabled ?? itemContext.disabled;

    const { setActivatorNodeRef } = itemContext;

    const onActivatorNodeRef = React.useCallback(
        (node: HTMLElement | null) => {
            if (isDisabled) return;
            setActivatorNodeRef(node);
        },
        [isDisabled, setActivatorNodeRef],
    );

    const composedRef = useMergedRefs(ref, onActivatorNodeRef);

    const handleProps = isDisabled
        ? undefined
        : { ...itemContext.attributes, ...itemContext.listeners };

    const HandlePrimitive = asChild ? Slot : 'button';

    return (
        <HandlePrimitive
            aria-controls={itemContext.id}
            data-disabled={isDisabled ? '' : undefined}
            data-dragging={itemContext.isDragging ? '' : undefined}
            data-slot="sortable-item-handle"
            type="button"
            {...itemHandleProps}
            {...handleProps}
            className={cn(
                'select-none disabled:pointer-events-none disabled:opacity-50',
                context.flatCursor
                    ? 'cursor-default'
                    : 'cursor-grab data-dragging:cursor-grabbing',
                className,
            )}
            disabled={isDisabled}
            ref={composedRef}
        />
    );
}

function useSortableItemContext(consumerName: string) {
    const context = React.useContext(SortableItemContext);
    if (!context) {
        throw new Error(
            `\`${consumerName}\` must be used within \`${ITEM_NAME}\``,
        );
    }
    return context;
}

const SortableOverlayContext = React.createContext(false);

const dropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.4',
            },
        },
    }),
};

interface SortableOverlayProps extends Omit<
    React.ComponentProps<typeof DragOverlay>,
    'children'
> {
    children?:
        | ((params: { value: UniqueIdentifier }) => React.ReactNode)
        | React.ReactNode;
    container?: DocumentFragment | Element | null;
}

function SortableOverlay(props: SortableOverlayProps) {
    const { children, container: containerProp, ...overlayProps } = props;

    const context = useSortableContext(OVERLAY_NAME);

    const isMounted = useIsHydrated();

    const container = containerProp ?? (isMounted ? document.body : null);

    if (!container) return null;

    return ReactDOM.createPortal(
        <DragOverlay
            className={cn(!context.flatCursor && 'cursor-grabbing')}
            dropAnimation={dropAnimation}
            modifiers={context.modifiers}
            {...overlayProps}
        >
            <SortableOverlayContext.Provider value={true}>
                {context.activeId
                    ? typeof children === 'function'
                        ? children({ value: context.activeId })
                        : children
                    : null}
            </SortableOverlayContext.Provider>
        </DragOverlay>,
        container,
    );
}

export {
    Sortable,
    SortableContent,
    SortableItem,
    SortableItemHandle,
    SortableOverlay,
    type SortableProps,
};
