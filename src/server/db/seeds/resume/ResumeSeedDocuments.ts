import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

import { logger } from '~/lib/observability/logger';
import { coverLetterInputSchema, cvInputSchema } from '~/lib/schemas/resume';

export const RESUME_SEED_DOCUMENTS_PATH = path.join(
    process.cwd(),
    'private',
    'resume-seed',
    'documents.json',
);

const resumeSeedDocumentsSchema = z.object({
    coverLetters: z.array(z.array(coverLetterInputSchema).nonempty()),
    cvs: z.array(z.array(cvInputSchema).nonempty()),
});

export type ResumeSeedDocuments = z.infer<typeof resumeSeedDocumentsSchema>;

export async function loadResumeSeedDocuments(
    filePath: string = RESUME_SEED_DOCUMENTS_PATH,
): Promise<null | ResumeSeedDocuments> {
    let json: string;
    try {
        json = await readFile(filePath, 'utf8');
    } catch (error) {
        if (!isMissingFile(error)) throw error;
        logger.warn('Skipping the resume seed: no private documents file', {
            path: filePath,
        });
        return null;
    }
    return resumeSeedDocumentsSchema.parse(JSON.parse(json));
}

function isMissingFile(error: unknown): boolean {
    return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}
