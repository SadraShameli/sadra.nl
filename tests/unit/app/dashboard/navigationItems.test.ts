import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    DashboardGroupId,
    dashboardGroupsFor,
    dashboardLocation,
} from '~/app/[locale]/(dashboard)/_components/navigationItems';
import { ROLE, type Role } from '~/lib/auth/roles';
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

function pagesFor(role: Role): string[] {
    return dashboardGroupsFor(role).flatMap((group) =>
        group.items.flatMap((entry) => [
            entry.href,
            ...entry.pages('').map((page) => page.href),
        ]),
    );
}

function whereIs(pathname: string): null | readonly (null | string)[] {
    const found = dashboardLocation(pathname);
    return found === null ? null : [found.item.label, found.page?.href ?? null];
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
        expect(pagesFor(ROLE.ROOT)).toEqual(expect.arrayContaining(pages));
        expect(pagesFor(ROLE.USER)).toContain(routes.lifting.settings);
    });

    it('opens the calculator to everyone and keeps the rest behind the login', () => {
        expect(
            hrefsFor(ROLE.ROOT).filter((href) => !isPrivatePath(href)),
        ).toEqual([routes.propCalculator.index]);
    });

    it('marks what still opens outside the dashboard', () => {
        const outside = dashboardGroupsFor(ROLE.ROOT)
            .flatMap((group) => group.items)
            .filter((entry) => entry.isOutside)
            .map((entry) => entry.href);
        expect(outside).toEqual([routes.resume.index]);
    });
});

describe('dashboardLocation', () => {
    it('finds a profile page', () => {
        expect(whereIs(routes.profile.index)).toEqual(['overview', null]);
        expect(whereIs(routes.lifting.settings)).toEqual([
            'liftingTracker',
            routes.lifting.settings,
        ]);
        expect(whereIs(routes.profile.tradingPlans)).toEqual([
            'tradeChecklist',
            routes.profile.tradingPlans,
        ]);
        expect(whereIs(routes.profile.account)).toEqual(['account', null]);
        expect(whereIs('/profile/unknown')).toBeNull();
    });

    it('finds the tool and the page inside it', () => {
        expect(whereIs(routes.accounting.index)).toEqual([
            'accounting',
            routes.accounting.index,
        ]);
        expect(whereIs(routes.propCalculator.index)).toEqual([
            'propCalculator',
            routes.propCalculator.index,
        ]);
        expect(whereIs(routes.propCalculator.simulator)).toEqual([
            'propCalculator',
            routes.propCalculator.simulator,
        ]);
    });

    it('keeps the prop accounts apart from the calculator above them', () => {
        expect(whereIs(routes.propCalculator.accounts.ledger)).toEqual([
            'propAccounts',
            routes.propCalculator.accounts.ledger,
        ]);
        expect(
            whereIs(`${routes.propCalculator.accounts.index}/one-account`),
        ).toEqual(['propAccounts', routes.propCalculator.accounts.index]);
    });

    it('keeps the list current on a page below it', () => {
        expect(whereIs(routes.accounting.run('run-1'))).toEqual([
            'accounting',
            routes.accounting.runs,
        ]);
        expect(whereIs(`${routes.lifting.programs}/five-by-five`)).toEqual([
            'liftingTracker',
            routes.lifting.programs,
        ]);
        expect(whereIs(`${routes.lifting.index}/workouts/1`)).toEqual([
            'liftingTracker',
            null,
        ]);
    });
});
