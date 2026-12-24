import 'server-only';
import { eq } from 'drizzle-orm';

import { db } from '~/server/db';

export async function findRecordingFile(id: number) {
    return db.query.recording.findFirst({
        columns: { file: true, file_name: true },
        where: (recording) => eq(recording.id, id),
    });
}
