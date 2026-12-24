import { ATMOSPHERE_FLOOR_PROPS } from '~/lib/site/atmosphere/AtmosphereFloor';

interface MarqueeWord {
    readonly isHighlighted: boolean;
    readonly text: string;
}

export function Marquee({ words }: { readonly words: readonly MarqueeWord[] }) {
    const loop = [...words, ...words, ...words, ...words];
    return (
        <div
            aria-hidden
            className="relative overflow-hidden border-t border-line-faint text-[clamp(88px,15vw,240px)]"
            {...ATMOSPHERE_FLOOR_PROPS}
        >
            <div className="flex w-max animate-marquee pt-[0.06em] pb-[0.24em] font-serif leading-none font-medium tracking-[-0.03em] whitespace-nowrap italic">
                {loop.map(({ isHighlighted, text }, index) => (
                    <span
                        className="flex items-center gap-[0.3em] pr-[0.3em]"
                        key={`${text}-${String(index)}`}
                    >
                        <span
                            className={
                                isHighlighted
                                    ? 'text-ink'
                                    : 'text-transparent [-webkit-text-stroke:1px_var(--line-strong)]'
                            }
                        >
                            {text}
                        </span>
                        <span className="type-display-page text-camel not-italic">
                            ✦
                        </span>
                    </span>
                ))}
            </div>
        </div>
    );
}
