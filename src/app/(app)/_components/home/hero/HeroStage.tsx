'use client';

import {
    motion,
    type MotionStyle,
    type MotionValue,
    useMotionTemplate,
    useMotionValueEvent,
    useTransform,
} from 'framer-motion';
import { type ReactNode, useRef, useState } from 'react';

import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/(app)/_components/home/stage/useStage';
import { useStageProgress } from '~/app/(app)/_components/home/stage/useStageProgress';
import { Toggle } from '~/components/ui/toggle';
import { HeroMode, homepageContent, siteContent } from '~/lib/site/content';
import { cn } from '~/lib/utilities';

import { HeroBackdrop } from './HeroBackdrop';
import { HeroWatchFallback } from './HeroWatchFallback';
import { HeroLetters } from './HeroWord';

const ENGINEER_FROM = 0.5;
const MODE_PROGRESS: Readonly<Record<HeroMode, number>> = {
    [HeroMode.Engineer]: 0.84,
    [HeroMode.Trader]: 0,
};
const LEAD_GONE_AT = 0.21;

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

export function HeroStage({
    figures,
    lead,
}: {
    readonly figures: ReactNode;
    readonly lead: ReactNode;
}) {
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

    const leadOpacity = useTransform(progress, [0.06, 0.2], [1, 0]);
    const leadShift = useTransform(progress, [0.04, 0.22], [0, -60]);
    const leadVisibility = useTransform(progress, (value) =>
        value > LEAD_GONE_AT ? 'hidden' : 'visible',
    );
    const reverseOpacity = useTransform(
        progress,
        [0.68, 0.8, 0.9, 0.96],
        [0, 1, 1, 0],
    );
    const reverseShift = useTransform(progress, [0.66, 0.84], [70, 0]);
    const figuresShift = useTransform(progress, [0.08, 0.26], ['0%', '110%']);
    const veil = useTransform(progress, [0.9, 1], [0, 1]);

    return (
        <section
            className={cn(
                'app-home__hero',
                'relative -mt-header h-[340svh] motion-reduce:h-svh',
            )}
            ref={section}
        >
            <div className="sticky top-0 h-svh min-h-150 overflow-clip wide-stage:min-h-80">
                <HeroBackdrop progress={progress} />
                <HeroWords
                    isFront={false}
                    mode={mode}
                    onPick={show}
                    progress={progress}
                />
                <canvas
                    aria-hidden
                    className={cn(
                        'pointer-events-none absolute inset-0 size-full transition-opacity duration-700',
                        status === StageStatus.Ready
                            ? 'opacity-100'
                            : 'opacity-0',
                    )}
                    ref={canvas}
                />
                {status === StageStatus.Unavailable ? (
                    <HeroWatchFallback progress={progress} />
                ) : null}
                <HeroWords
                    isFront
                    mode={mode}
                    onPick={show}
                    progress={progress}
                />
                <motion.div
                    className="absolute inset-x-0 bottom-34 mx-auto max-w-site px-6 wide-stage:top-[max(41svh,10rem)] wide-stage:bottom-auto"
                    style={{
                        opacity: leadOpacity,
                        visibility: leadVisibility,
                        x: leadShift,
                    }}
                >
                    {lead}
                </motion.div>
                <motion.p
                    className="absolute bottom-[max(14svh,7rem)] left-0 m-0 max-w-85 px-6 type-body text-ink-soft wide-stage:top-[max(30svh,8rem)] wide-stage:right-[3vw] wide-stage:bottom-auto wide-stage:left-auto wide-stage:max-w-70 xl:wide-stage:right-[6vw] xl:wide-stage:max-w-85"
                    style={{ opacity: reverseOpacity, x: reverseShift }}
                >
                    {homepageContent.hero.reverse}
                </motion.p>
                <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-ground"
                    style={{ opacity: veil }}
                >
                    <div className="size-full bg-ground-alt/85" />
                </motion.div>
                <motion.div
                    className="absolute inset-x-0 bottom-0"
                    style={{ visibility: leadVisibility, y: figuresShift }}
                >
                    {figures}
                </motion.div>
            </div>
        </section>
    );
}

function HeroWord({
    isActive,
    isFront,
    mode,
    onPick,
}: {
    readonly isActive: boolean;
    readonly isFront: boolean;
    readonly mode: HeroMode;
    readonly onPick: (mode: HeroMode) => void;
}) {
    if (isFront)
        return (
            <span
                className={cn(
                    'hero-word',
                    isActive ? 'hero-word--traced' : 'hero-word--outline',
                )}
            >
                <HeroLetters mode={mode} />
            </span>
        );
    return (
        <Toggle
            aria-label={homepageContent.hero.modes[mode].word}
            className={cn(
                'hero-word h-auto min-w-0 justify-start gap-0 rounded-none bg-transparent p-0 text-left font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit] hover:bg-transparent hover:text-inherit focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-camel',
                isActive ? 'hero-word--solid' : 'hero-word--outline',
            )}
            onPressedChange={() => onPick(mode)}
            pressed={isActive}
            variant="bare"
        >
            <HeroLetters mode={mode} />
        </Toggle>
    );
}

function HeroWords({
    isFront,
    mode,
    onPick,
    progress,
}: {
    readonly isFront: boolean;
    readonly mode: HeroMode;
    readonly onPick: (mode: HeroMode) => void;
    readonly progress: MotionValue<number>;
}) {
    const traderX = useTransform(
        progress,
        [0.1, 0.46, 0.84, 1],
        ['0vw', '-2vw', '-9vw', '-20vw'],
    );
    const engineerX = useTransform(
        progress,
        [0, 0.46, 0.84, 1],
        ['0vw', '-3vw', '0vw', '-6vw'],
    );
    const traderSpread = useTransform(progress, [0.1, 0.5, 0.8], [0, 0.11, 0]);
    const engineerSpread = useTransform(
        progress,
        [0.1, 0.46, 0.8],
        [0, 0.1, 0],
    );
    const words = (
        <>
            <motion.span
                className="absolute top-[max(13.5svh,6.5rem)] left-0 block px-6 wide-stage:top-[max(11.5svh,4.5rem)] wide-stage:pl-[3vw]"
                style={
                    {
                        '--letter-spread': useMotionTemplate`${traderSpread}em`,
                        x: traderX,
                    } as MotionStyle
                }
            >
                <HeroWord
                    isActive={mode === HeroMode.Trader}
                    isFront={isFront}
                    mode={HeroMode.Trader}
                    onPick={onPick}
                />
            </motion.span>
            <motion.span
                className="absolute right-0 bottom-[max(35svh,19.5rem)] block px-6 italic wide-stage:bottom-[13.5svh] wide-stage:pr-[3vw]"
                style={
                    {
                        '--letter-spread': useMotionTemplate`${engineerSpread}em`,
                        x: engineerX,
                    } as MotionStyle
                }
            >
                <HeroWord
                    isActive={mode === HeroMode.Engineer}
                    isFront={isFront}
                    mode={HeroMode.Engineer}
                    onPick={onPick}
                />
            </motion.span>
        </>
    );
    if (isFront)
        return (
            <div
                aria-hidden
                className="hero-words pointer-events-none absolute inset-0 m-0"
            >
                {words}
            </div>
        );
    return (
        <h1 className="hero-words absolute inset-0 m-0">
            <span className="sr-only">{siteContent.manifest.name}: </span>
            {words}
        </h1>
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
