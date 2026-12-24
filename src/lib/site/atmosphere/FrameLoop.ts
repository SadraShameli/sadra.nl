export class FrameLoop {
    private isRunning = false;
    private request = 0;

    constructor(
        private readonly draw: (seconds: number) => void,
        private readonly stillSeconds: null | number,
    ) {}

    private schedule(): void {
        this.request = requestAnimationFrame((milliseconds) => {
            this.draw(this.stillSeconds ?? milliseconds / 1000);
            if (this.stillSeconds === null) this.schedule();
        });
    }

    refresh(): void {
        if (this.isRunning) this.start();
    }

    start(): void {
        this.stop();
        this.isRunning = true;
        this.schedule();
    }

    stop(): void {
        this.isRunning = false;
        cancelAnimationFrame(this.request);
    }
}
