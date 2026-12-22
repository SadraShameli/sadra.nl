import { type RefObject, useEffect, useRef, useState } from 'react';

import { useIsReducedMotion } from '~/components/useIsReducedMotion';
import { damp } from '~/lib/site/stage/MotionTrack';

const GLIDE_RATE = 9;
const SETTLED_SECONDS = 0.005;
const MS_PER_SECOND = 1000;

interface PlaybackPosition {
    readonly exact: number;
    readonly glide: number;
}

export function usePlaybackPosition(
    audio: RefObject<HTMLAudioElement | null>,
    isPlaying: boolean,
    time: number,
): PlaybackPosition {
    const isReducedMotion = useIsReducedMotion();
    const [position, setPosition] = useState({ exact: time, glide: time });
    const glide = useRef(time);
    const restingTime = isPlaying ? null : time;

    useEffect(() => {
        let request = 0;
        let last: null | number = null;
        const step = (now: number) => {
            const exact =
                restingTime ?? audio.current?.currentTime ?? glide.current;
            const elapsed = last === null ? 0 : (now - last) / MS_PER_SECOND;
            last = now;
            const next = damp(glide.current, exact, GLIDE_RATE, elapsed);
            const isSettled =
                isReducedMotion || Math.abs(exact - next) < SETTLED_SECONDS;
            glide.current = isSettled ? exact : next;
            setPosition({ exact, glide: glide.current });
            if (restingTime === null || !isSettled)
                request = requestAnimationFrame(step);
        };
        request = requestAnimationFrame(step);
        return () => cancelAnimationFrame(request);
    }, [audio, isReducedMotion, restingTime]);

    return isPlaying ? position : { exact: time, glide: position.glide };
}
