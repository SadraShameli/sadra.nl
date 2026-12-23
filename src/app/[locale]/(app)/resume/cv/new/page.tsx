import { type Instant, type Metadata } from 'next';

import { CvEditorPage } from '~/app/[locale]/(app)/resume/_components/cvEditor/CvEditorPage';
import { requireRootUser } from '~/lib/auth/guards';
import { serverText } from '~/lib/i18n/serverText';
import { defaultCvSections } from '~/lib/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

export const instant: Instant = false;

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('resume.cvs');
    return {
        robots: { follow: false, index: false },
        title: t('new'),
    };
}

export default async function NewCvPage() {
    await requireRootUser();
    const {
        format: { locale },
        t,
    } = await serverText('resume.cvs');

    return (
        <CvEditorPage
            cvId={null}
            initial={{
                document: {
                    headline: '',
                    sections: defaultCvSections(locale),
                    summary: plainRichTextDocument(''),
                },
                locale,
                title: '',
            }}
            title={t('new')}
        />
    );
}
