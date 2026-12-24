import { ObjectPaint, type PaintProps, paintUrl } from './ObjectPaints';

const BEVEL_INSET = 8;
const BEVEL_RADIUS_CUT = 7;
const SHINE_INSET = 9;

interface BrassBodyProps extends PaintProps {
    readonly height: number;
    readonly radius: number;
    readonly shineMargin: number;
    readonly width: number;
    readonly x: number;
    readonly y: number;
}

export function BrassBody({
    base,
    height,
    radius,
    shineMargin,
    width,
    x,
    y,
}: BrassBodyProps) {
    return (
        <>
            <g filter={paintUrl(base, ObjectPaint.Cast)}>
                <rect
                    fill={paintUrl(base, ObjectPaint.Brass)}
                    height={height}
                    rx={radius}
                    width={width}
                    x={x}
                    y={y}
                />
            </g>
            <rect
                className="fill-none stroke-object-brass-light/55"
                height={height - 2 * BEVEL_INSET}
                rx={radius - BEVEL_RADIUS_CUT}
                strokeWidth="1.5"
                width={width - 2 * BEVEL_INSET}
                x={x + BEVEL_INSET}
                y={y + BEVEL_INSET}
            />
            <path
                className="fill-none stroke-object-glint/55"
                d={`M${x + shineMargin} ${y + SHINE_INSET}h${width - 2 * shineMargin}`}
                strokeLinecap="round"
                strokeWidth="2"
            />
        </>
    );
}
