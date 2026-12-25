import { QueryClientProvider } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';

import { PendingPage } from '~/components/PendingPage';
import { createQueryClient } from '~/trpc/query-client';

afterEach(() => {
    vi.restoreAllMocks();
});

it('does not read the clock while the server prepares a pending page', () => {
    const shared = createQueryClient();
    shared.setQueryData(['payouts'], []);
    const clock = vi.spyOn(Date, 'now');
    const html = renderToString(
        <QueryClientProvider client={shared}>
            <PendingPage>
                <p>Payouts</p>
            </PendingPage>
        </QueryClientProvider>,
    );
    expect(html).toContain('Payouts');
    expect(clock).not.toHaveBeenCalled();
});
