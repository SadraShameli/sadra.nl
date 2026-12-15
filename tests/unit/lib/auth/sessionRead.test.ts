import { memoryAdapter } from 'better-auth/adapters/memory';
import { expect, it, vi } from 'vitest';

import { withSessionReadRetry } from '~/lib/auth/sessionRead';

function fixture() {
    const adapter = memoryAdapter({ session: [], user: [] })({});
    const find = vi.spyOn(adapter, 'findOne');
    const timeout = new Error('Failed query', {
        cause: new Error('Connection terminated due to connection timeout'),
    });
    return { adapter, find, timeout, wrapped: withSessionReadRetry(adapter) };
}

it('retries a failed session lookup once while preserving a revoked session', async () => {
    const { adapter, find, timeout, wrapped } = fixture();
    find.mockRejectedValueOnce(timeout);
    const query = {
        model: 'session',
        where: [{ field: 'token', value: 'expired' }],
    };
    await expect(wrapped.findOne(query)).resolves.toBeNull();
    expect(find).toHaveBeenCalledTimes(2);
    expect(find).toHaveBeenLastCalledWith(query);
    expect(wrapped.update).toBe(adapter.update);
    expect(wrapped.create).toBe(adapter.create);
});

it('propagates a repeated pool timeout without returning a signed-out result', async () => {
    const { find, timeout, wrapped } = fixture();
    find.mockRejectedValue(timeout);
    await expect(wrapped.findOne({ model: 'session', where: [] })).rejects.toBe(
        timeout,
    );
    expect(find).toHaveBeenCalledTimes(2);
});

it('does not retry unrelated queries or permission errors', async () => {
    const { find, timeout, wrapped } = fixture();
    find.mockRejectedValueOnce(timeout).mockRejectedValueOnce(
        new Error('permission denied'),
    );
    await expect(wrapped.findOne({ model: 'user', where: [] })).rejects.toBe(
        timeout,
    );
    await expect(
        wrapped.findOne({ model: 'session', where: [] }),
    ).rejects.toThrow('permission denied');
    expect(find).toHaveBeenCalledTimes(2);
});

it.each([true, false])(
    'retries a pool checkout timeout once, wrapped=%s',
    async (wrappedError) => {
        const { find, wrapped } = fixture();
        const timeout = new Error('timeout exceeded when trying to connect');
        find.mockRejectedValueOnce(
            wrappedError
                ? new Error('Failed query', { cause: timeout })
                : timeout,
        );
        await expect(
            wrapped.findOne({
                model: 'session',
                where: [{ field: 'token', value: 'expired' }],
            }),
        ).resolves.toBeNull();
        expect(find).toHaveBeenCalledTimes(2);
    },
);
