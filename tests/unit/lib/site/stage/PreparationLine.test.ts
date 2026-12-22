import { describe, expect, it, vi } from 'vitest';

import { PreparationLine } from '~/lib/site/stage/PreparationLine';

function createGate() {
    const { promise, resolve } = Promise.withResolvers<undefined>();
    return { open: () => resolve(undefined), promise };
}

function track(order: string[], name: string, gate?: Promise<unknown>) {
    return vi.fn(async () => {
        order.push(`${name} starts`);
        await gate;
        order.push(`${name} ends`);
    });
}

describe('PreparationLine', () => {
    it('prepares one stage at a time in the order they joined', async () => {
        const line = new PreparationLine();
        const order: string[] = [];
        const last = track(order, 'drive');
        line.join(track(order, 'watch'));
        line.join(last);
        await vi.waitFor(() => expect(last).toHaveResolved());
        expect(order).toEqual([
            'watch starts',
            'watch ends',
            'drive starts',
            'drive ends',
        ]);
    });

    it('moves a hurried stage in front of the waiting ones', async () => {
        const line = new PreparationLine();
        const order: string[] = [];
        const gate = createGate();
        const waiting = track(order, 'drive');
        const hurried = track(order, 'record');
        line.join(track(order, 'watch', gate.promise));
        line.join(waiting);
        line.join(hurried);
        line.hurry(hurried);
        gate.open();
        await vi.waitFor(() => expect(waiting).toHaveResolved());
        expect(order).toEqual([
            'watch starts',
            'watch ends',
            'record starts',
            'record ends',
            'drive starts',
            'drive ends',
        ]);
    });

    it('prepares a stage once, however often it is asked for', async () => {
        const line = new PreparationLine();
        const order: string[] = [];
        const watch = track(order, 'watch');
        const after = track(order, 'after');
        line.join(watch);
        line.hurry(watch);
        line.join(watch);
        line.join(after);
        await vi.waitFor(() => expect(after).toHaveResolved());
        expect(watch).toHaveBeenCalledOnce();
    });

    it('forgets a stage that leaves before its turn', async () => {
        const line = new PreparationLine();
        const order: string[] = [];
        const gate = createGate();
        const gone = track(order, 'gone');
        const after = track(order, 'after');
        line.join(track(order, 'watch', gate.promise));
        line.join(gone);
        line.join(after);
        line.leave(gone);
        gate.open();
        await vi.waitFor(() => expect(after).toHaveResolved());
        expect(gone).not.toHaveBeenCalled();
    });

    it('does not let a stage that never finishes hold up the others', async () => {
        vi.useFakeTimers();
        const line = new PreparationLine();
        const order: string[] = [];
        const after = track(order, 'after');
        line.join(track(order, 'stuck', createGate().promise));
        line.join(after);
        await vi.advanceTimersByTimeAsync(5000);
        expect(after).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(5000);
        expect(after).toHaveBeenCalledOnce();
        vi.useRealTimers();
    });
});
