import { ObjectPaint, type PaintProps, paintUrl } from './ObjectPaints';

interface EnamelPlateProps extends PaintProps {
    readonly radius: number;
    readonly y: number;
}

export function EnamelPlate({ base, radius, y }: EnamelPlateProps) {
    return (
        <circle
            cx="200"
            cy={y}
            fill={paintUrl(base, ObjectPaint.Enamel)}
            r={radius}
            stroke="var(--object-brass-dark)"
            strokeWidth="2.5"
        />
    );
}
