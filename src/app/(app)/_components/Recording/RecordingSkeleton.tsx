import { Skeleton } from '~/components/ui/skeleton';

import {
    HEADPHONE_TRACK,
    PINNED_PLAYER,
    RECORDING_GRID,
} from './recordingLayout';

export function RecordingSkeleton() {
    return (
        <div
            aria-busy="true"
            aria-label="Loading recordings"
            className={RECORDING_GRID}
        >
            <div className={HEADPHONE_TRACK} />
            <div className={PINNED_PLAYER}>
                <Skeleton className="h-132 w-full rounded-xl" />
            </div>
        </div>
    );
}
