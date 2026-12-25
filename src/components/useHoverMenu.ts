'use client';

import {
    type ComponentProps,
    type PointerEvent,
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    type DropdownMenu,
    type DropdownMenuContent,
    type DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';

const OPEN_DELAY_MS = 80;
const CLOSE_DELAY_MS = 180;

interface HoverMenu {
    readonly content: Pick<
        ComponentProps<typeof DropdownMenuContent>,
        | 'onCloseAutoFocus'
        | 'onInteractOutside'
        | 'onPointerEnter'
        | 'onPointerLeave'
    >;
    readonly menu: Pick<
        ComponentProps<typeof DropdownMenu>,
        'modal' | 'onOpenChange' | 'open'
    >;
    readonly trigger: Pick<
        ComponentProps<typeof DropdownMenuTrigger>,
        'onPointerDown' | 'onPointerEnter' | 'onPointerLeave' | 'ref'
    >;
}

export function useHoverMenu(): HoverMenu {
    const [isOpen, setIsOpen] = useState(false);
    const button = useRef<HTMLButtonElement>(null);
    const isHovering = useRef(false);
    const hasLeft = useRef(false);
    const focusedBefore = useRef<Element | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    const wait = (action: () => void, milliseconds: number) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(action, milliseconds);
    };
    const enter = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(timer.current);
        if (isOpen) return;
        wait(() => {
            focusedBefore.current = document.activeElement;
            isHovering.current = true;
            hasLeft.current = false;
            setIsOpen(true);
        }, OPEN_DELAY_MS);
    };
    const leave = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(timer.current);
        if (!isHovering.current) return;
        wait(() => {
            isHovering.current = false;
            hasLeft.current = true;
            setIsOpen(false);
        }, CLOSE_DELAY_MS);
    };

    return {
        content: {
            onCloseAutoFocus: (event) => {
                if (!hasLeft.current) return;
                event.preventDefault();
                if (focusedBefore.current instanceof HTMLElement)
                    focusedBefore.current.focus({ preventScroll: true });
            },
            onInteractOutside: (event) => {
                if (
                    event.target instanceof Node &&
                    button.current?.contains(event.target)
                )
                    event.preventDefault();
            },
            onPointerEnter: enter,
            onPointerLeave: leave,
        },
        menu: {
            modal: false,
            onOpenChange: (next) => {
                clearTimeout(timer.current);
                isHovering.current = false;
                hasLeft.current = false;
                setIsOpen(next);
            },
            open: isOpen,
        },
        trigger: {
            onPointerDown: (event) => {
                if (isHovering.current) event.preventDefault();
            },
            onPointerEnter: enter,
            onPointerLeave: leave,
            ref: button,
        },
    };
}
