const MOST_WAITING_FRAMES = 2;

export class GpuQueue {
    private readonly fences: WebGLSync[] = [];

    constructor(private readonly context: WebGL2RenderingContext) {}

    private isFinished(fence: WebGLSync): boolean {
        const { context } = this;
        const status: unknown = context.getSyncParameter(
            fence,
            context.SYNC_STATUS,
        );
        return status === context.SIGNALED;
    }

    hasRoom(): boolean {
        const { context, fences } = this;
        const waiting = fences.findIndex((fence) => !this.isFinished(fence));
        const finished = waiting === -1 ? fences.length : waiting;
        for (const fence of fences.splice(0, finished))
            context.deleteSync(fence);
        return fences.length < MOST_WAITING_FRAMES;
    }

    enter(): void {
        const fence = this.context.fenceSync(
            this.context.SYNC_GPU_COMMANDS_COMPLETE,
            0,
        );
        if (fence !== null) this.fences.push(fence);
        this.context.flush();
    }
}
