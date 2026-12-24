import { prerender } from 'react-dom/static';
import { expect, it, vi } from 'vitest';

import GlobalError from '~/app/global-error';
import { routes } from '~/lib/site/routes';

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }));
vi.mock('~/fonts', () => ({
    bodoniModa: { variable: 'serif' },
    hankenGrotesk: { variable: 'sans' },
    jetBrainsMono: { variable: 'mono' },
}));

it('renders the last error page without any provider around it', async () => {
    const onError = vi.fn<(error: unknown) => void>();
    const { prelude } = await prerender(
        <GlobalError error={new Error('down')} retry={vi.fn()} />,
        { onError },
    );
    const page = new DOMParser().parseFromString(
        await new Response(prelude).text(),
        'text/html',
    );

    expect(onError.mock.calls).toEqual([]);
    expect(page.title).toBe('Something went wrong');
    expect(page.querySelector('h1')?.textContent).toBe('Something went wrong.');
    expect(page.querySelector('button')?.textContent).toBe('Try again');
    expect(page.querySelector('a')?.getAttribute('href')).toBe(routes.home);
});
