'use client';

import { useMotionValueEvent } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';

import { Magnetic } from '~/app/(app)/_components/home/chapter/Magnetic';
import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/(app)/_components/home/stage/useStageProgress';
import { Button } from '~/components/ui/button';
import { Toggle } from '~/components/ui/toggle';
import { HeroMode, homepageContent, siteContent } from '~/lib/site/content';
import { homeSectionHref, HomeSectionId } from '~/lib/site/homeSections';
import { cn } from '~/lib/utilities';

import { HeroWatchFallback } from './HeroWatchFallback';
import { HeroWatchPoster } from './HeroWatchPoster';
import { HeroLetters } from './HeroWord';

const ENGINEER_FROM = 0.5;
const MODE_PROGRESS: Readonly<Record<HeroMode, number>> = {
    [HeroMode.Engineer]: 0.84,
    [HeroMode.Trader]: 0,
};

const loadWatch: StageLoader = async () => {
    const [{ WatchScene }, fonts] = await Promise.all([
        import('~/lib/site/stage/WatchScene'),
        loadDialFonts(),
    ]);
    return async (options) => {
        const scene = new WatchScene(options, fonts);
        await scene.compile();
        return scene;
    };
};

export function HeroStage() {
    const section = useRef<HTMLElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [mode, setMode] = useState(HeroMode.Trader);
    const {
        exact,
        isStill,
        smooth: progress,
    } = useStageProgress(section, MODE_PROGRESS[HeroMode.Trader]);
    const status = useStage(canvas, loadWatch, exact);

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
                <div className="hero-watch pointer-events-none absolute inset-0">
                    <HeroWatchPoster
                        isReplaced={status !== StageStatus.Loading}
                    />
                    <canvas
                        aria-hidden
                        className={cn(
                            'pointer-events-none absolute inset-0 size-full',
                            status === StageStatus.Ready
                                ? 'opacity-100'
                                : 'opacity-0',
                        )}
                        ref={canvas}
                    />
                    {status === StageStatus.Unavailable ? (
                        <HeroWatchFallback progress={progress} />
                    ) : null}
                </div>
                <div className="absolute inset-x-0 top-0 bottom-(--stage-overhang) mx-auto flex max-w-site flex-col justify-end gap-6 px-6 pb-[11svh] wide-stage:justify-center wide-stage:gap-8 wide-stage:pt-header wide-stage:pb-0 short-stage:pb-[9svh] flat-stage:gap-4">
                    <h1 className="hero-words m-0 flex flex-col items-start">
                        <span className="sr-only">
                            {siteContent.manifest.name}:{' '}
                        </span>
                        <HeroWord
                            isActive={mode === HeroMode.Trader}
                            mode={HeroMode.Trader}
                            onPick={show}
                        />
                        <HeroWord
                            className="italic"
                            isActive={mode === HeroMode.Engineer}
                            mode={HeroMode.Engineer}
                            onPick={show}
                        />
                    </h1>
                    <Magnetic className="hero-action self-start">
                        <Button asChild>
                            <Link href={homeSectionHref(HomeSectionId.Tools)}>
                                {homepageContent.hero.toolsLabel}
                                <ArrowDown aria-hidden data-icon="inline-end" />
                            </Link>
                        </Button>
                    </Magnetic>
                </div>
            </div>
        </section>
    );
}

function HeroWord({
    className,
    isActive,
    mode,
    onPick,
}: {
    readonly className?: string;
    readonly isActive: boolean;
    readonly mode: HeroMode;
    readonly onPick: (mode: HeroMode) => void;
}) {
    return (
        <Toggle
            aria-label={homepageContent.hero.modes[mode].word}
            className={cn(
                'hero-word h-auto min-w-0 justify-start gap-0 rounded-none bg-transparent p-0 text-left font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit] hover:bg-transparent hover:text-ink focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-camel',
                isActive ? 'text-ink' : 'text-ink-soft',
                className,
            )}
            onPressedChange={() => onPick(mode)}
            pressed={isActive}
            variant="bare"
        >
            <HeroLetters mode={mode} />
        </Toggle>
    );
}

async function loadDialFonts() {
    const styles = getComputedStyle(document.documentElement);
    const serif = styles.getPropertyValue('--font-bodoni-moda').trim();
    const mono = styles.getPropertyValue('--font-jetbrains-mono').trim();
    await Promise.all([
        document.fonts.load(`italic 500 64px ${serif}`),
        document.fonts.load(`500 32px ${mono}`),
    ]);
    return { mono, serif };
}
