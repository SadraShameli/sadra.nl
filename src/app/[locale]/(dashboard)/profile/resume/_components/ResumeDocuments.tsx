import { RESUME_NAME } from '~/lib/schemas/resume';

import { CoverLetters } from './CoverLetters';
import { CvList } from './CvList';

export function ResumeDocuments() {
    return (
        <div className="flex flex-col gap-6">
            <CvList resumeName={RESUME_NAME} />
            <CoverLetters resumeName={RESUME_NAME} />
        </div>
    );
}
