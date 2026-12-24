import { type LucideIcon } from 'lucide-react';
import { type CSSProperties } from 'react';

export interface CoinListItem {
    readonly icon: LucideIcon;
    readonly name: string;
    readonly text: string;
}

export function CoinList({
    items,
}: {
    readonly items: readonly CoinListItem[];
}) {
    return (
        <ul className="legal-list">
            {items.map(({ icon: Icon, name, text }, index) => (
                <li key={name}>
                    <span
                        className="legal-coin"
                        style={{ '--coin-index': index } as CSSProperties}
                    >
                        <Icon aria-hidden />
                    </span>
                    <p>
                        <strong>{name}</strong> {text}
                    </p>
                </li>
            ))}
        </ul>
    );
}
