import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';

import { RecordingTimeline } from '~/app/[locale]/(dashboard)/profile/_components/sensor-hub/RecordingTimeline';

afterEach(() => {
    vi.unstubAllGlobals();
});

it('stops the sound when the row of the recording disappears', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const root = createRoot(document.createElement('div'));
    const audio = document.createElement('audio');
    const pause = vi.spyOn(audio, 'pause').mockReturnValue(undefined);
    await act(async () => {
        root.render(
            <StrictMode>
                <RecordingTimeline audio={audio} durationSeconds={12} />
            </StrictMode>,
        );
        await Promise.resolve();
    });
    expect(pause).not.toHaveBeenCalled();
    await act(async () => {
        root.unmount();
        await Promise.resolve();
    });
    expect(pause).toHaveBeenCalledOnce();
});
