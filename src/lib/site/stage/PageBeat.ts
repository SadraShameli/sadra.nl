import { hasFinePointer } from '~/lib/site/finePointer';

const NUDGE_STYLE: Partial<CSSStyleDeclaration> = {
    height: '2px',
    left: '0',
    opacity: '0.01',
    pointerEvents: 'none',
    position: 'fixed',
    top: '50%',
    width: '2px',
};

const NUDGE_MOVE: Keyframe[] = [
    { transform: 'translateY(0)' },
    { transform: 'translateY(40px)' },
];

const NUDGE_TIMING: KeyframeAnimationOptions = {
    direction: 'alternate',
    duration: 900,
    iterations: Infinity,
};

export class PageBeat {
    private isRunning = false;
    private readonly nudge = document.createElement('div');
    private request = 0;

    constructor(private readonly onBeat: (time: number) => void) {
        this.nudge.setAttribute('aria-hidden', 'true');
        Object.assign(this.nudge.style, NUDGE_STYLE);
    }

    start(): void {
        if (this.isRunning) return;
        this.isRunning = true;
        const step = (timestamp: number) => {
            this.request = requestAnimationFrame(step);
            this.onBeat(performance.timeOrigin + timestamp);
        };
        this.request = requestAnimationFrame(step);
        document.body.append(this.nudge);
        this.nudge.animate(NUDGE_MOVE, NUDGE_TIMING);
    }

    stop(): void {
        this.isRunning = false;
        cancelAnimationFrame(this.request);
        this.nudge.remove();
    }
}

export function isPageHeldAtSixty(): boolean {
    return 'GestureEvent' in window && !hasFinePointer();
}
