interface CandleMarkProps {
    readonly isLit?: boolean;
    readonly scale?: number;
    readonly x: number;
    readonly y: number;
}

export function CandleMark({
    isLit = false,
    scale = 1,
    x,
    y,
}: CandleMarkProps) {
    return (
        <g
            className="stroke-current"
            strokeWidth="2"
            transform={`translate(${x} ${y}) scale(${scale})`}
        >
            <path d="M0-20V20" />
            <rect
                className={isLit ? 'fill-current' : 'fill-none'}
                height="22"
                rx="1.5"
                width="14"
                x="-7"
                y="-11"
            />
        </g>
    );
}
