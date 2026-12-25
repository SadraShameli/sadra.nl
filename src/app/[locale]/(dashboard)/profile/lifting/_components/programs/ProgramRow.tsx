import { ArrowRight } from 'lucide-react';
import { type ReactNode } from 'react';

import { UnbrokenFacts } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/UnbrokenFacts';
import { PanelSubheading } from '~/components/PanelSubheading';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export const PROGRAM_LIST_CLASS =
    'm-0 flex list-none flex-col divide-y divide-line p-0';

export function ProgramRow({
    actions,
    badge,
    description,
    facts,
    name,
    note,
    slug,
}: {
    readonly actions?: ReactNode;
    readonly badge?: ReactNode;
    readonly description: null | string;
    readonly facts: readonly string[];
    readonly name: string;
    readonly note?: readonly string[];
    readonly slug: string;
}) {
    return (
        <li className="group relative flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <PanelSubheading className="text-base wrap-anywhere">
                        <Link
                            className="group-hover:underline after:absolute after:inset-0"
                            href={routes.lifting.program(slug)}
                        >
                            {name}
                        </Link>
                    </PanelSubheading>
                    {badge}
                </div>
                <p className="m-0 text-sm text-balance text-ink-muted tabular-nums">
                    <UnbrokenFacts facts={facts} />
                </p>
                {note !== undefined && (
                    <p className="m-0 text-sm text-balance text-ink-muted tabular-nums">
                        <UnbrokenFacts facts={note} />
                    </p>
                )}
                {description !== null && description !== '' && (
                    <p className="m-0 max-w-3xl text-sm text-pretty text-ink">
                        {description}
                    </p>
                )}
            </div>
            {actions === undefined ? (
                <ArrowRight
                    aria-hidden
                    className="mt-1 size-4 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink"
                />
            ) : (
                <div className="relative z-1 -mt-1 -mr-2 shrink-0">
                    {actions}
                </div>
            )}
        </li>
    );
}
