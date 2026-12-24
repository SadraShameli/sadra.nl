import type { ReactNode } from 'react';

import { ObjectPaint, type PaintProps, paintUrl } from './ObjectPaints';
import { ObjectPart } from './ObjectPart';

interface ShackleProps extends PaintProps {
    readonly children?: ReactNode;
    readonly legLength: number;
    readonly thickness: number;
}

export function Shackle({
    base,
    children,
    legLength,
    thickness,
}: ShackleProps) {
    return (
        <g data-part={ObjectPart.Shackle}>
            <path
                className="fill-none"
                d={`M132 214v-${legLength}a68 68 0 0 1 136 0v${legLength}`}
                stroke={paintUrl(base, ObjectPaint.Tube)}
                strokeWidth={thickness}
            />
            {children}
        </g>
    );
}
