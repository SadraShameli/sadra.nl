'use client';

import {
    type ComponentProps,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

import { watchPageTitle } from './pageTitleStore';

export function PageTitle({
    children,
    ref,
    ...properties
}: ComponentProps<'h1'>) {
    const title = useRef<HTMLHeadingElement>(null);
    useImperativeHandle<HTMLHeadingElement | null, HTMLHeadingElement | null>(
        ref,
        () => title.current,
    );
    useEffect(
        () =>
            title.current === null ? undefined : watchPageTitle(title.current),
        [],
    );
    return (
        <h1 {...properties} ref={title}>
            {children}
        </h1>
    );
}
