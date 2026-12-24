import { ObjectPaint, type PaintProps, paintUrl } from './ObjectPaints';
import { ObjectPart } from './ObjectPart';

interface FloorShadowProps extends PaintProps {
    readonly radius: number;
    readonly y?: number;
}

export function FloorShadow({ base, radius, y = 376 }: FloorShadowProps) {
    return (
        <ellipse
            cx="200"
            cy={y}
            data-part={ObjectPart.Floor}
            fill={paintUrl(base, ObjectPaint.Floor)}
            rx={radius}
            ry="14"
        />
    );
}
