'use client';

import { useLayoutEffect } from 'react';

import { type CrumbParent, publishCrumb } from './pageCrumbStore';

export function PageCrumb({
    name,
    parent,
}: {
    readonly name: string;
    readonly parent?: CrumbParent;
}) {
    const parentHref = parent?.href;
    const parentName = parent?.name;
    useLayoutEffect(
        () =>
            publishCrumb({
                name,
                parent:
                    parentHref === undefined || parentName === undefined
                        ? null
                        : { href: parentHref, name: parentName },
            }),
        [name, parentHref, parentName],
    );
    return null;
}
