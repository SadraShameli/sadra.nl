import { useCallback, useEffect, useRef, useState } from 'react';

import { apiRoutes } from '~/lib/site/routes';

export interface RecordingPlayer {
    readonly audio: HTMLAudioElement | null;
    readonly isPlaying: boolean;
    readonly recordingId: null | number;
    readonly toggle: (recordingId: number) => void;
}

export function useRecordingPlayer(onError: () => void): RecordingPlayer {
    const current = useRef<HTMLAudioElement | null>(null);
    const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [recordingId, setRecordingId] = useState<null | number>(null);

    useEffect(() => () => current.current?.pause(), []);

    const toggle = useCallback(
        (id: number) => {
            const loaded = current.current;
            if (loaded !== null && recordingId === id && !loaded.paused) {
                loaded.pause();
                return;
            }
            const isResumed = loaded !== null && recordingId === id;
            const next = isResumed
                ? loaded
                : new Audio(apiRoutes.recording(id));
            if (!isResumed) {
                loaded?.pause();
                next.addEventListener('pause', () => {
                    if (current.current === next) setIsPlaying(false);
                });
                next.addEventListener('play', () => setIsPlaying(true));
                current.current = next;
                setAudio(next);
                setRecordingId(id);
            }
            void playOrReport(next, onError);
        },
        [onError, recordingId],
    );

    return { audio, isPlaying, recordingId, toggle };
}

async function playOrReport(
    audio: HTMLAudioElement,
    onError: () => void,
): Promise<void> {
    try {
        await audio.play();
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError')
            return;
        onError();
    }
}
