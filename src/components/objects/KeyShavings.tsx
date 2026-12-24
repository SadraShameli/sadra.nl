import type { CSSProperties } from 'react';

import { ObjectPart } from './ObjectPart';

const PIECES = [0, 1, 2, 3];
const PIECE_SPREAD = 13;
const SPIN_PER_UNIT = 14;
const FLIGHTS = [
    { duration: 610, fall: 88, sway: -11 },
    { duration: 820, fall: 104, sway: 6 },
    { duration: 540, fall: 70, sway: 15 },
    { duration: 700, fall: 116, sway: -4 },
    { duration: 880, fall: 78, sway: 9 },
    { duration: 500, fall: 97, sway: -16 },
    { duration: 760, fall: 64, sway: 2 },
] as const;

interface KeyShavingsProps {
    readonly cut: number;
    readonly x: number;
    readonly y: number;
}

export function KeyShavings({ cut, x, y }: KeyShavingsProps) {
    return (
        <g
            className="fill-object-brass-light"
            transform={`translate(${x} ${y})`}
        >
            {PIECES.map((piece) => (
                <path
                    d="M0 0l5 2-2 4z"
                    data-part={ObjectPart.Shaving}
                    key={piece}
                    style={flightStyle(cut, piece)}
                />
            ))}
        </g>
    );
}

function flightStyle(cut: number, piece: number): CSSProperties {
    const flight =
        FLIGHTS[(cut * 3 + piece * 5) % FLIGHTS.length] ?? FLIGHTS[0];
    const drift =
        (piece - (PIECES.length - 1) / 2) * PIECE_SPREAD + flight.sway;
    return {
        '--object-shaving-drift': `${drift}px`,
        '--object-shaving-fall': `${flight.fall}px`,
        '--object-shaving-spin': `${drift * SPIN_PER_UNIT}deg`,
        '--object-shaving-time': `${flight.duration}ms`,
    } as CSSProperties;
}
