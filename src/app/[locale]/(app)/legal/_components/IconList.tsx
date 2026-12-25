import { type LucideIcon } from 'lucide-react';

import { UnbrokenText } from './UnbrokenText';

export interface IconListItem {
    readonly icon: LucideIcon;
    readonly name: string;
    readonly text: string;
}

export function IconList({
    items,
}: {
    readonly items: readonly IconListItem[];
}) {
    return (
        <ul className="legal-list">
            {items.map(({ icon: Icon, name, text }) => (
                <li key={name}>
                    <Icon aria-hidden strokeWidth={1.6} />
                    <p>
                        <strong>{name}</strong> <UnbrokenText text={text} />
                    </p>
                </li>
            ))}
        </ul>
    );
}
