'use client';

import { type CSSProperties, type RefObject } from 'react';

import { DecorativeSeries } from '~/lib/site/DecorativeSeries';
import { clampUnit, mix } from '~/lib/site/stage/MotionTrack';

import { ProgressBar } from './ProgressBar';
import { usePlaybackPosition } from './usePlaybackPosition';

const BAR_COUNT = 72;
const BLEND_BARS = 3;
const SWELL_SECONDS = 0.6;

const BARS = new DecorativeSeries(3)
    .waveform(BAR_COUNT)
    .map((height, index) => (
        <span
            className="waveform__bar"
            key={index}
            style={
                {
                    '--bar-height': height / 100,
                    '--bar-index': index,
                } as CSSProperties
            }
        />
    ));

export function PlaybackTimeline({
    audio,
    duration,
    hasRecordings,
    isPlaying,
    onTimeChange,
    time,
}: {
    readonly audio: RefObject<HTMLAudioElement | null>;
    readonly duration: number;
    readonly hasRecordings: boolean;
    readonly isPlaying: boolean;
    readonly onTimeChange: (time: number) => void;
    readonly time: number;
}) {
    const { exact, glide } = usePlaybackPosition(audio, isPlaying, time);
    const share = duration > 0 ? clampUnit(glide / duration) : 0;
    return (
        <>
            <div
                aria-hidden
                className="waveform flex h-12 items-center gap-0.5"
                style={
                    {
                        '--playhead': mix(
                            -BLEND_BARS,
                            BAR_COUNT + BLEND_BARS,
                            share,
                        ),
                        '--swell': clampUnit(glide / SWELL_SECONDS),
                    } as CSSProperties
                }
            >
                {BARS}
            </div>
            <ProgressBar
                duration={duration}
                hasRecordings={hasRecordings}
                onTimeChange={onTimeChange}
                time={exact}
            />
        </>
    );
}
