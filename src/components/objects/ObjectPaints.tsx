export enum ObjectPaint {
    Bar = 'bar',
    Barrel = 'barrel',
    Brass = 'brass',
    CardClip = 'card-clip',
    Cast = 'cast',
    Enamel = 'enamel',
    Flap = 'flap',
    Floor = 'floor',
    Glow = 'glow',
    Leather = 'leather',
    Paper = 'paper',
    PocketClip = 'pocket-clip',
    Sheen = 'sheen',
    Smoke = 'smoke',
    Tube = 'tube',
    Wax = 'wax',
    WaxShade = 'wax-shade',
    WheelClip = 'wheel-clip',
    WheelShade = 'wheel-shade',
}

export interface PaintProps {
    readonly base: string;
}

export function BrassPaint({
    base,
    isUpright = false,
}: PaintProps & { readonly isUpright?: boolean }) {
    return (
        <linearGradient
            id={paintId(base, isUpright ? ObjectPaint.Bar : ObjectPaint.Brass)}
            x1="0"
            x2={isUpright ? 0 : 1}
            y1="0"
            y2="1"
        >
            <stop offset="0" stopColor="var(--object-brass)" />
            <stop offset="0.2" stopColor="var(--object-brass-light)" />
            <stop offset="0.48" stopColor="var(--object-brass)" />
            <stop offset="0.78" stopColor="var(--object-brass-dark)" />
            <stop offset="1" stopColor="var(--object-brass)" />
        </linearGradient>
    );
}

export function CastPaint({ base }: PaintProps) {
    return (
        <>
            <filter
                height="170%"
                id={paintId(base, ObjectPaint.Cast)}
                width="160%"
                x="-30%"
                y="-30%"
            >
                <feDropShadow
                    dx="0"
                    dy="14"
                    floodColor="var(--object-shadow)"
                    floodOpacity="0.38"
                    stdDeviation="12"
                />
            </filter>
            <radialGradient id={paintId(base, ObjectPaint.Floor)}>
                <stop
                    offset="0"
                    stopColor="var(--object-shadow)"
                    stopOpacity="0.42"
                />
                <stop
                    offset="1"
                    stopColor="var(--object-shadow)"
                    stopOpacity="0"
                />
            </radialGradient>
        </>
    );
}

export function EnamelPaint({ base }: PaintProps) {
    return (
        <radialGradient
            cx="0.5"
            cy="0.3"
            id={paintId(base, ObjectPaint.Enamel)}
            r="0.8"
        >
            <stop offset="0" stopColor="var(--object-glint)" />
            <stop offset="1" stopColor="var(--object-paper-light)" />
        </radialGradient>
    );
}

export function LeatherPaint({ base }: PaintProps) {
    return (
        <linearGradient
            id={paintId(base, ObjectPaint.Leather)}
            x1="0"
            x2="0.6"
            y1="0"
            y2="1"
        >
            <stop offset="0" stopColor="var(--object-leather-light)" />
            <stop offset="0.55" stopColor="var(--object-leather)" />
            <stop offset="1" stopColor="var(--object-leather-dark)" />
        </linearGradient>
    );
}

export function paintId(base: string, paint: ObjectPaint): string {
    return `${base}-${paint}`;
}

export function paintUrl(base: string, paint: ObjectPaint): string {
    return `url(#${paintId(base, paint)})`;
}

export function PaperPaint({ base }: PaintProps) {
    return (
        <linearGradient
            id={paintId(base, ObjectPaint.Paper)}
            x1="0"
            x2="0"
            y1="0"
            y2="1"
        >
            <stop offset="0" stopColor="var(--object-paper-light)" />
            <stop offset="1" stopColor="var(--object-paper)" />
        </linearGradient>
    );
}

export function TubePaint({ base }: PaintProps) {
    return (
        <linearGradient
            gradientUnits="userSpaceOnUse"
            id={paintId(base, ObjectPaint.Tube)}
            x1="112"
            x2="288"
            y1="0"
            y2="0"
        >
            <stop offset="0" stopColor="var(--object-brass-dark)" />
            <stop offset="0.07" stopColor="var(--object-brass-light)" />
            <stop offset="0.17" stopColor="var(--object-brass-dark)" />
            <stop offset="0.5" stopColor="var(--object-brass)" />
            <stop offset="0.83" stopColor="var(--object-brass-dark)" />
            <stop offset="0.92" stopColor="var(--object-brass-light)" />
            <stop offset="1" stopColor="var(--object-brass-dark)" />
        </linearGradient>
    );
}
