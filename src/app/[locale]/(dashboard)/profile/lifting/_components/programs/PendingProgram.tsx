import { Pencil, Play, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { PageHeader } from '~/components/PageHeader';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { routes } from '~/lib/site/routes';

import { DETAIL_ACTIONS_CLASS } from './detailActionsClass';
import { DayGrid } from './ProgramSchedule';

const DAYS = [1, 2, 3];
const LIFTS = [1, 2, 3];

export function PendingProgram() {
    const t = useTranslations('lifting');
    const common = useTranslations('common.actions');
    return (
        <div className="flex flex-col gap-6">
            <PageHeader
                actions={
                    <div className={DETAIL_ACTIONS_CLASS}>
                        <Button type="button" variant="outline">
                            <Trash2 />
                            {common('delete')}
                        </Button>
                        <Button type="button" variant="outline">
                            <Pencil />
                            {common('edit')}
                        </Button>
                        <Button type="button">
                            <Play />
                            {t('programs.enroll')}
                        </Button>
                    </div>
                }
                backLink={{
                    href: routes.lifting.programs,
                    label: t('pages.programs.title'),
                }}
                className="mb-0"
                lead={<SkeletonText className="w-80" />}
                meta={
                    <p className="m-0 text-sm">
                        <SkeletonText className="w-48" />
                    </p>
                }
                title={<SkeletonText className="w-56" />}
            />
            <section className="flex flex-col gap-4">
                <p className="m-0 text-sm max-md:min-h-10">
                    <SkeletonText className="w-40" />
                </p>
                <DayGrid count={DAYS.length}>
                    {DAYS.map((day) => (
                        <ToolPanel
                            key={day}
                            title={<SkeletonText className="w-32" />}
                        >
                            {LIFTS.map((lift) => (
                                <div
                                    className="flex flex-col gap-0.5 text-sm"
                                    key={lift}
                                >
                                    <p className="m-0">
                                        <SkeletonText className="w-36" />
                                    </p>
                                    <p className="m-0">
                                        <SkeletonText className="w-16" />
                                    </p>
                                </div>
                            ))}
                        </ToolPanel>
                    ))}
                </DayGrid>
            </section>
        </div>
    );
}
