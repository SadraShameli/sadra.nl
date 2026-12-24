import { CandleMark } from './CandleMark';
import {
    ObjectPaint,
    paintId,
    type PaintProps,
    paintUrl,
} from './ObjectPaints';
import { ObjectPart } from './ObjectPart';

export function BrokenWaxSeal({ base }: PaintProps) {
    return (
        <g fill={paintUrl(base, ObjectPaint.Wax)}>
            <path
                d="M-3-37l-9 20 8 14-9 14 7 26c-9 1-14-1-21-6S-41 24-42 15s-5-13-2-21 2-15 9-20 11-8 17-10 9-2 15-1z"
                data-part={ObjectPart.SealLeft}
            />
            <path
                d="M5-37c9 1 12 6 19 8s14 5 16 13 4 12 1 20-3 14-10 19-11 11-20 12L2 38l-7-26 9-14-8-14z"
                data-part={ObjectPart.SealRight}
            />
        </g>
    );
}

export function WaxPaint({ base }: PaintProps) {
    return (
        <radialGradient
            cx="0.35"
            cy="0.28"
            id={paintId(base, ObjectPaint.Wax)}
            r="0.9"
        >
            <stop offset="0" stopColor="var(--object-brass-light)" />
            <stop offset="0.4" stopColor="var(--object-brass)" />
            <stop offset="1" stopColor="var(--object-brass-dark)" />
        </radialGradient>
    );
}

export function WaxSeal({ base }: PaintProps) {
    return (
        <g className="text-object-leather-dark" data-part={ObjectPart.Seal}>
            <path
                d="M0-37c9 0 12 6 20 8s14 5 16 13 4 12 1 20-3 14-10 19-11 11-20 12-15 3-23-2-15-6-18-14-6-13-4-21 1-15 8-21 12-7 17-11 8-3 13-3z"
                fill={paintUrl(base, ObjectPaint.Wax)}
            />
            <circle
                className="fill-none stroke-object-leather-dark/45"
                r="25"
                strokeWidth="1.5"
            />
            <CandleMark isLit scale={0.62} x={-9} y={0} />
            <CandleMark scale={0.62} x={9} y={-4} />
        </g>
    );
}
