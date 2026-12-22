'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

import { DetailList, DetailListLayout } from '~/components/DetailList';
import { Button } from '~/components/ui/button';
import { homepageContent } from '~/lib/site/content';
import { type HeroShowcaseView } from '~/lib/site/HeroShowcase';
import { cn } from '~/lib/utilities';

export function HeroFigures({
    showcase,
}: {
    readonly showcase: HeroShowcaseView;
}) {
    const [isRevealed, setIsRevealed] = useState(false);
    const { averageLabel, payoutLabel, profitAndLossLabel, winRateLabel } =
        homepageContent.hero;
    const figures = [
        { label: profitAndLossLabel, value: showcase.today },
        { label: winRateLabel, value: showcase.winRate },
        { label: averageLabel, value: showcase.averageR },
        { label: payoutLabel, value: showcase.totalPayout },
    ];
    const Icon = isRevealed ? EyeOff : Eye;

    return (
        <div className="hero-figures mx-auto flex max-w-site items-center gap-4 px-6 pb-5 md:gap-8">
            <DetailList
                className="flex-1 grid-cols-2 gap-x-4 border-t border-line pt-4 md:grid-cols-4 md:gap-x-8 wide-stage:grid-cols-4 [&_dt]:text-xs [&_dt]:whitespace-nowrap md:[&_dt]:text-sm [&>div]:flex-row [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-3 md:[&>div]:justify-start"
                items={figures.map(({ label, value }) => ({
                    id: label,
                    label,
                    value: (
                        <span
                            aria-hidden={!isRevealed}
                            className={cn(
                                'block font-serif text-base whitespace-nowrap tabular-nums transition-[filter] duration-350 md:text-xl',
                                !isRevealed && 'money-hidden',
                            )}
                        >
                            {value}
                        </span>
                    ),
                }))}
                layout={DetailListLayout.Stacked}
            />
            <Button
                aria-label="Show or hide numbers"
                aria-pressed={isRevealed}
                onClick={() => setIsRevealed((current) => !current)}
                size="icon-tap"
                type="button"
                variant="outline"
            >
                <Icon aria-hidden className="size-4.5" strokeWidth={1.6} />
            </Button>
        </div>
    );
}
