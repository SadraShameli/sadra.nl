const PATIENCE_MS = 8000;

export type Preparation = () => Promise<void>;

export class PreparationLine {
    private isBusy = false;
    private readonly known = new WeakSet<Preparation>();
    private readonly waiting: Preparation[] = [];

    private async work(): Promise<void> {
        if (this.isBusy) return;
        this.isBusy = true;
        try {
            for (
                let next = this.waiting.shift();
                next !== undefined;
                next = this.waiting.shift()
            )
                await Promise.race([next(), patience()]);
        } finally {
            this.isBusy = false;
        }
    }

    hurry(preparation: Preparation): void {
        if (this.known.has(preparation) && !this.waiting.includes(preparation))
            return;
        this.leave(preparation);
        this.known.add(preparation);
        this.waiting.unshift(preparation);
        void this.work();
    }

    join(preparation: Preparation): void {
        if (this.known.has(preparation)) return;
        this.known.add(preparation);
        this.waiting.push(preparation);
        void this.work();
    }

    leave(preparation: Preparation): void {
        const place = this.waiting.indexOf(preparation);
        if (place !== -1) this.waiting.splice(place, 1);
    }
}

function patience(): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, PATIENCE_MS);
    });
}
