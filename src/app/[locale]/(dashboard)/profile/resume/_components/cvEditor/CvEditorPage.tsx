import { PageCrumb } from '~/app/[locale]/(dashboard)/_components/PageCrumb';
import { readPageName } from '~/app/[locale]/(dashboard)/_components/readPageName';
import { resumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { serverText } from '~/lib/i18n/serverText';
import { type CvInput } from '~/lib/schemas/resume';
import { routes } from '~/lib/site/routes';

import { CvEditor } from './CvEditor';
import { emptyCv } from './emptyCv';
import { PendingCvEditor } from './PendingCvEditor';

export async function CvEditorPage({
    cvId,
    initial,
    lead,
    title,
}: {
    readonly cvId: null | string;
    readonly initial: CvInput;
    readonly lead: string;
    readonly title: string;
}) {
    const { format: siteFormat } = await serverText('resume.editor');
    const { format } = resumeEditorFormat(siteFormat.locale);
    return (
        <DashboardPage
            backLink={await resumeBackLink()}
            description={lead}
            title={title}
        >
            <PageCrumb name={title} />
            <CvEditor
                cvId={cvId}
                initial={initial}
                languageOptions={format.languageOptions()}
            />
        </DashboardPage>
    );
}

export async function PendingCvEditorPage({
    newPage,
}: {
    readonly newPage?: { readonly lead: string; readonly title: string };
}) {
    const {
        format: { locale },
    } = await serverText('resume.editor');
    const isNew = newPage !== undefined;
    return (
        <PendingPage>
            <DashboardPage
                backLink={await resumeBackLink()}
                description={newPage?.lead ?? <SkeletonText className="w-28" />}
                title={newPage?.title ?? <SkeletonText className="w-64" />}
            >
                <PendingCvEditor initial={emptyCv(locale)} isNew={isNew} />
            </DashboardPage>
        </PendingPage>
    );
}

async function resumeBackLink() {
    return {
        href: routes.resume.index,
        label: await readPageName(routes.resume.index),
    };
}
