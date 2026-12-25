import { Suspense } from 'react';

import { getServerSession } from '~/lib/auth/server';
import { type LoopingVideo } from '~/lib/site/content';

import { HeadphoneStage } from './HeadphoneStage';
import { RecordingLogin } from './RecordingLogin';
import { RecordingPlayer } from './RecordingPlayer';

export function RecordingSection({
    decorVideo,
}: {
    readonly decorVideo: LoopingVideo;
}) {
    return (
        <HeadphoneStage video={decorVideo}>
            <Suspense fallback={<RecordingLogin />}>
                <SessionRecordings />
            </Suspense>
        </HeadphoneStage>
    );
}

export async function SessionRecordings() {
    const session = await getServerSession();
    return session === null ? <RecordingLogin /> : <RecordingPlayer />;
}
