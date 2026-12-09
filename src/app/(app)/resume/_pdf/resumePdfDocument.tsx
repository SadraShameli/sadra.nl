import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { type ResumeFormat } from '~/lib/resume';
import { siteContent } from '~/lib/site/content';
import { resumeContent } from '~/lib/site/resume';

import { registerFonts } from './fonts';
import { ResumeDocument, type ResumePdfContent } from './ResumeDocument';

const RESUME_AVATAR_PATH = path.join(
    process.cwd(),
    'src/assets/images/sadra-portrait.jpg',
);

export async function resumePdfDocument(
    content: ResumePdfContent,
    format: ResumeFormat,
) {
    registerFonts();
    return (
        <ResumeDocument
            contact={{
                email: siteContent.email,
                links: resumeContent.links,
                location: resumeContent.location,
                name: siteContent.metaTitle,
                phone: resumeContent.phone,
            }}
            content={content}
            format={format}
            profilePicture={{
                data: await readFile(RESUME_AVATAR_PATH),
                format: 'jpg',
            }}
        />
    );
}
