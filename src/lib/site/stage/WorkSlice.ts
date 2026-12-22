const SLICE_MS = 6;

export class WorkSlice {
    private startedAt = 0;

    async breathe(): Promise<void> {
        if (performance.now() - this.startedAt < SLICE_MS) return;
        await nextTask();
        this.startedAt = performance.now();
    }
}

function nextTask(): Promise<void> {
    return new Promise((resolve) => {
        const { port1, port2 } = new MessageChannel();
        port1.addEventListener(
            'message',
            () => {
                port1.close();
                resolve();
            },
            { once: true },
        );
        port1.start();
        port2.postMessage(null);
    });
}
