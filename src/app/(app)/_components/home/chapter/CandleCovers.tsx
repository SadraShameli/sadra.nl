import { type CSSProperties } from 'react';

import { CandleShutter } from '~/lib/site/CandleShutter';
import { cn } from '~/lib/utilities';

const SHUTTER = new CandleShutter(31, 14);

export function CandleCovers({ className }: { readonly className: string }) {
    return (
        <span aria-hidden className="pointer-events-none absolute inset-0 flex">
            {SHUTTER.strips.map(({ delay, split }, index) => (
                <span
                    className="relative -mr-px flex-1"
                    key={index}
                    style={
                        {
                            '--strip-delay': delay,
                            '--strip-split': split,
                        } as CSSProperties
                    }
                >
                    <span
                        className={cn(
                            'candle-cover candle-cover--upper',
                            className,
                        )}
                    />
                    <span
                        className={cn(
                            'candle-cover candle-cover--lower',
                            className,
                        )}
                    />
                </span>
            ))}
        </span>
    );
}
