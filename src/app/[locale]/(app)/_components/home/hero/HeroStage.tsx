'use client';

import { useMotionValueEvent } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { RevealWord } from '~/app/[locale]/(app)/_components/home/chapter/RevealWord';
import { RevealState } from '~/app/[locale]/(app)/_components/home/chapter/useReveal';
import { useTitleReveal } from '~/app/[locale]/(app)/_components/home/chapter/useTitleReveal';
import {
    drawnInBackground,
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';
import { Toggle } from '~/components/ui/toggle';
import { HeroMode, siteContent } from '~/lib/site/content';
import { MarketStatus } from '~/lib/site/NyseBell';
import { StageKind, type WatchContent } from '~/lib/site/stage/StageRecipe';
import { cn } from '~/lib/utilities';

import { HeroWatchFallback } from './HeroWatchFallback';

const ENGINEER_FROM = 0.5;
const MODE_PROGRESS: Readonly<Record<HeroMode, number>> = {
    [HeroMode.Engineer]: 0.84,
    [HeroMode.Trader]: 0,
};

const PUNCTUATION: Readonly<Record<HeroMode, string>> = {
    [HeroMode.Engineer]: '.',
    [HeroMode.Trader]: ',',
};

export function HeroStage() {
    const section = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    useTitleReveal(heading);
    const t = useTranslations('site.home.watch');
    const [loadWatch] = useState(() =>
        watchLoader({
            [MarketStatus.Closed]: t('closed'),
            [MarketStatus.Open]: t('open'),
        }),
    );
    const [mode, setMode] = useState(HeroMode.Trader);
    const { exact, isStill } = useStageProgress(
        section,
        MODE_PROGRESS[HeroMode.Trader],
    );
    const { canvasKey, status } = useStage(canvas, loadWatch, exact);

    useMotionValueEvent(exact, 'change', (value) =>
        setMode(value > ENGINEER_FROM ? HeroMode.Engineer : HeroMode.Trader),
    );

    const show = (next: HeroMode) => {
        const element = section.current;
        if (element === null) return;
        if (isStill) {
            exact.set(MODE_PROGRESS[next]);
            return;
        }
        const travel = element.offsetHeight - window.innerHeight;
        window.scrollTo({
            behavior: 'smooth',
            top: element.offsetTop + travel * MODE_PROGRESS[next],
        });
    };

    return (
        <section
            className={cn(
                'app-home__hero',
                'relative -mt-header h-[340svh] motion-reduce:h-svh',
            )}
            ref={section}
        >
            <div className="sticky top-0 box-content h-svh min-h-150 overflow-clip pb-(--stage-overhang) wide-stage:min-h-80">
                <div
                    aria-hidden
                    className="hero-glow pointer-events-none absolute inset-0"
                />
                <div className="pointer-events-none absolute inset-0">
                    <canvas
                        aria-hidden
                        className={cn(
                            'pointer-events-none absolute inset-0 size-full transition-opacity duration-1000 ease-out',
                            status === StageStatus.Ready
                                ? 'opacity-100'
                                : 'opacity-0',
                        )}
                        key={canvasKey}
                        ref={canvas}
                    />
                    {status === StageStatus.Unavailable ? (
                        <HeroWatchFallback progress={exact} />
                    ) : null}
                </div>
                <div className="absolute inset-x-0 top-0 bottom-(--stage-overhang) mx-auto flex max-w-site flex-col justify-end px-6 pb-[13svh] wide-stage:justify-center wide-stage:pt-header wide-stage:pb-0">
                    <h1
                        className="hero-words m-0 flex flex-col items-start"
                        data-reveal={RevealState.Playing}
                        ref={heading}
                    >
                        <span className="sr-only">
                            {siteContent.manifest.name}:{' '}
                        </span>
                        <HeroWord
                            index={0}
                            isActive={mode === HeroMode.Trader}
                            mode={HeroMode.Trader}
                            onPick={show}
                        />
                        <HeroWord
                            className="italic"
                            index={1}
                            isActive={mode === HeroMode.Engineer}
                            mode={HeroMode.Engineer}
                            onPick={show}
                        />
                    </h1>
                </div>
            </div>
        </section>
    );
}

function HeroWord({
    className,
    index,
    isActive,
    mode,
    onPick,
}: {
    readonly className?: string;
    readonly index: number;
    readonly isActive: boolean;
    readonly mode: HeroMode;
    readonly onPick: (mode: HeroMode) => void;
}) {
    const word = useTranslations('site.home.hero')(mode);
    return (
        <Toggle
            aria-label={word}
            className={cn(
                'hero-word h-auto min-w-0 justify-start gap-0 rounded-none bg-transparent p-0 text-left font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit] hover:bg-transparent hover:text-ink focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-camel',
                isActive ? 'text-ink' : 'text-ink-soft',
                className,
            )}
            onPressedChange={() => onPick(mode)}
            pressed={isActive}
            variant="bare"
        >
            <RevealWord index={index} isEmphasis={index > 0}>
                {word}
                <span className="text-camel">{PUNCTUATION[mode]}</span>
            </RevealWord>
        </Toggle>
    );
}

function watchLoader(status: WatchContent['status']): StageLoader {
    return drawnInBackground(() => {
        const styles = getComputedStyle(document.documentElement);
        const serif = styles.getPropertyValue('--font-bodoni-moda').trim();
        const mono = styles.getPropertyValue('--font-jetbrains-mono').trim();
        return {
            content: { mono, serif, status },
            fonts: [`italic 500 64px ${serif}`, `500 32px ${mono}`],
            kind: StageKind.Watch,
        };
    });
}
