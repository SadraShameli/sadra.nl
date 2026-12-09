import { db, resumeCoverLetter } from '~/server/db';
import { loadResumeSeedDocuments } from '~/server/db/seeds/resume/ResumeSeedDocuments';
import { seedForRootOwners } from '~/server/db/seeds/resume/rootOwners';
import { DatabaseSeeder } from '~/server/db/types';

export class SeedResumeCoverLetters extends DatabaseSeeder {
    readonly name = 'resume:cover-letters';

    async run(): Promise<void> {
        const documents = await loadResumeSeedDocuments();
        if (documents === null) return;
        await seedForRootOwners(
            resumeCoverLetter,
            documents.coverLetters,
            async (letter, translationGroupId, userId) => {
                await db.insert(resumeCoverLetter).values({
                    ...letter,
                    company: letter.company === '' ? null : letter.company,
                    translationGroupId,
                    userId,
                });
            },
        );
    }
}
