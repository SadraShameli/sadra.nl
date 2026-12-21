import { type Instant, type Metadata } from 'next';

import { CvEditorPage } from '~/app/(app)/resume/_components/cvEditor/CvEditorPage';
import { requireRootUser } from '~/lib/auth/guards';
import { defaultCvSections } from '~/lib/resume';
import { ResumeLocale } from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

const NEW_CV_TITLE = 'New CV';

export const instant: Instant = false;

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: NEW_CV_TITLE,
};

export default async function NewCvPage() {
    await requireRootUser();
    const locale = ResumeLocale.English;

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
            title={NEW_CV_TITLE}
        />
    );
}
