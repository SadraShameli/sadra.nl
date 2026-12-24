import { type CSSProperties } from 'react';

import { AtmosphereCanvas } from '~/components/atmosphere/AtmosphereCanvas';
import { cn } from '~/lib/utilities';

const LIT_CELLS = [
    [3, 2, 7, 0],
    [6, 5, 9, 2.4],
    [9, 1, 8, 4.1],
    [12, 4, 11, 1.2],
    [14, 7, 7, 5.6],
    [17, 2, 10, 3.3],
    [19, 5, 8, 0.7],
    [22, 3, 9, 4.8],
    [24, 6, 12, 2],
    [27, 1, 8, 6.2],
] as const;

export function MeshBackground() {
    return (
        <div
            aria-hidden
            className={cn(
                'app-shell__mesh',
                'pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden',
            )}
        >
            <div className="atmosphere-grid">
                {LIT_CELLS.map(([column, row, seconds, delay]) => (
                    <span
                        key={`${column} ${row}`}
                        style={
                            {
                                '--cell-column': column,
                                '--cell-delay': `${delay}s`,
                                '--cell-row': row,
                                '--cell-time': `${seconds}s`,
                            } as CSSProperties
                        }
                    />
                ))}
            </div>
            <AtmosphereCanvas />
        </div>
    );
}
