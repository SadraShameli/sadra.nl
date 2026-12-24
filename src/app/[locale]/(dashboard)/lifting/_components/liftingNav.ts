import { type RouteSubnavItem } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { subnavGroup } from '~/app/[locale]/(app)/_components/routeSubnavLinks';
import { routes } from '~/lib/site/routes';

export const LIFTING_NAV: readonly RouteSubnavItem[] = [
    { href: routes.lifting.index, labelKey: 'lifting.today' },
    { href: routes.lifting.log, labelKey: 'lifting.log' },
    { href: routes.lifting.history, labelKey: 'lifting.history' },
    subnavGroup('lifting.plans', [
        { href: routes.lifting.programs, labelKey: 'lifting.programs' },
        { href: routes.lifting.routines, labelKey: 'lifting.routines' },
    ]),
    { href: routes.lifting.exercises, labelKey: 'lifting.exercises' },
    subnavGroup('lifting.progress', [
        { href: routes.lifting.analytics, labelKey: 'lifting.analytics' },
        {
            href: routes.lifting.body,
            labelKey: 'lifting.body',
            prefetch: false,
        },
        { href: routes.lifting.goals, labelKey: 'lifting.goals' },
    ]),
];
