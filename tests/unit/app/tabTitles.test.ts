import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

import { generateMetadata as dashboardNotFound } from '~/app/[locale]/(dashboard)/profile/not-found';
import { generateMetadata as siteNotFound } from '~/app/[locale]/not-found';

vi.mock('~/app/[locale]/(app)/_components/SiteChrome', () => ({}));
vi.mock('~/components/StatusScreen', () => ({}));
vi.mock('~/components/objects', () => ({}));
vi.mock('~/components/NavigationBlocker', () => ({}));
vi.mock('~/components/dashboard', () => ({}));
vi.mock('~/app/[locale]/(dashboard)/_components/PageCrumb', () => ({}));
vi.mock('~/lib/i18n/navigation', () => ({}));

const ROOT_LAYOUT = 'src/app/[locale]/layout.tsx';

describe('browser tab titles', () => {
    it('names the page that was not found', async () => {
        const [site, dashboard] = await Promise.all([
            siteNotFound(),
            dashboardNotFound(),
        ]);
        expect(site.title).toBe('Page not found');
        expect(dashboard.title).toBe('Page not found');
    });

    it('leaves the ending with the site name to the root layout alone', () => {
        const titled = globSync('src/app/**/layout.tsx').filter((file) =>
            /generateMetadata|\btitle:/u.test(readFileSync(file, 'utf8')),
        );
        expect(titled).toEqual([ROOT_LAYOUT]);
    });
});
