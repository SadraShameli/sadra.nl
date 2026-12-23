import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    DashboardGroupId,
    dashboardGroupsFor,
    dashboardPageLabel,
} from '~/app/[locale]/(dashboard)/_components/navigationItems';
import { ROLE, type Role } from '~/lib/auth/roles';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { isPrivatePath } from '~/lib/site/privateRoutes';
import { routes } from '~/lib/site/routes';

const PROFILE_FOLDER = path.join(
    process.cwd(),
    'src',
    'app',
    '[locale]',
    '(dashboard)',
    'profile',
);

function hrefsFor(role: Role): string[] {
    return dashboardGroupsFor(role).flatMap((group) =>
        group.items.map((entry) => entry.href),
    );
}

describe('dashboardGroupsFor', () => {
    it('hides the admin group from a normal user', () => {
        expect(
            dashboardGroupsFor(ROLE.USER).map((group) => group.id),
        ).not.toContain(DashboardGroupId.Admin);
    });

    it('shows an admin the pages an admin may open, and no root pages', () => {
        const hrefs = hrefsFor(ROLE.ADMIN);
        expect(hrefs).toContain(routes.profile.users);
        expect(hrefs).toContain(routes.profile.sensorHub);
        expect(hrefs).not.toContain(routes.accounting.index);
        expect(hrefs).not.toContain(routes.resume.index);
    });

    it('shows root everything, once each', () => {
        const hrefs = hrefsFor(ROLE.ROOT);
        expect(hrefs).toContain(routes.accounting.index);
        expect(hrefs).toContain(routes.resume.index);
        expect(new Set(hrefs).size).toBe(hrefs.length);
    });

    it('links every profile page that exists', () => {
        const pages = readdirSync(PROFILE_FOLDER, { withFileTypes: true })
            .filter(
                (entry) => entry.isDirectory() && !entry.name.startsWith('_'),
            )
            .map((entry) => `${routes.profile.index}/${entry.name}`);
        expect(hrefsFor(ROLE.ROOT)).toEqual(expect.arrayContaining(pages));
    });

    it('only links pages behind the login', () => {
        expect(
            hrefsFor(ROLE.ROOT).filter((href) => !isPrivatePath(href)),
        ).toEqual([]);
    });

    it('marks the tools outside the profile', () => {
        const outside = dashboardGroupsFor(ROLE.ROOT)
            .flatMap((group) => group.items)
            .filter((entry) => entry.isOutside)
            .map((entry) => entry.href);
        expect(outside).toEqual([
            routes.tradeChecklist.index,
            routes.tradeChecklist.journal,
            routes.propCalculator.accounts.index,
            routes.accounting.index,
            routes.resume.index,
        ]);
    });
});

describe('dashboardPageLabel', () => {
    const { t } = textIn(Locale.English, 'profile');

    it('names the open page', () => {
        expect(dashboardPageLabel(t, routes.profile.index)).toBe('Overview');
        expect(dashboardPageLabel(t, routes.lifting.settings)).toBe(
            'Lifting settings',
        );
    });

    it('names the open page in Dutch', () => {
        const dutch = textIn(Locale.Dutch, 'profile').t;
        expect(dashboardPageLabel(dutch, routes.profile.index)).toBe(
            'Overzicht',
        );
        expect(dashboardPageLabel(dutch, '/profile/unknown')).toBe('Profiel');
    });

    it('falls back to the profile itself', () => {
        expect(dashboardPageLabel(t, '/profile/unknown')).toBe('Profile');
    });
});
