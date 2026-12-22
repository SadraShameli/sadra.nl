export type DrawFrame = (timestamp: number) => void;

export interface StagePulse {
    start: (context: WebGL2RenderingContext, draw: DrawFrame) => void;
    stop: () => void;
}

export class ScreenPulse implements StagePulse {
    private request = 0;

    start(_context: WebGL2RenderingContext, draw: DrawFrame): void {
        const step = (timestamp: number) => {
            this.request = requestAnimationFrame(step);
            draw(timestamp);
        };
        this.request = requestAnimationFrame(step);
    }

    stop(): void {
        cancelAnimationFrame(this.request);
    }
}
