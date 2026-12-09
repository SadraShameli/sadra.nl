import { db, resumeCv } from '~/server/db';
import { loadResumeSeedDocuments } from '~/server/db/seeds/resume/ResumeSeedDocuments';
import { seedForRootOwners } from '~/server/db/seeds/resume/rootOwners';
import { DatabaseSeeder } from '~/server/db/types';

export class SeedResumeCvs extends DatabaseSeeder {
    readonly name = 'resume:cvs';

    async run(): Promise<void> {
        const documents = await loadResumeSeedDocuments();
        if (documents === null) return;
        await seedForRootOwners(
            resumeCv,
            documents.cvs,
            async (cv, translationGroupId, userId) => {
                await db
                    .insert(resumeCv)
                    .values({ ...cv, translationGroupId, userId });
            },
        );
    }
}
