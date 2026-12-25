'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useSyncExternalStore } from 'react';

import { Slider } from '~/components/ui/slider';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';

export function RecordingTimeline({
    audio,
    durationSeconds,
}: {
    readonly audio: HTMLAudioElement;
    readonly durationSeconds: null | number;
}) {
    const t = useTranslations('sensorHub.player');
    const format = useLocaleFormat();
    const isShown = useRef(false);
    useEffect(() => {
        isShown.current = true;
        return () => {
            isShown.current = false;
            queueMicrotask(() => {
                if (!isShown.current) audio.pause();
            });
        };
    }, [audio]);
    const time = useSyncExternalStore(
        (onChange) => {
            const listening = new AbortController();
            for (const event of ['timeupdate', 'seeked', 'loadedmetadata'])
                audio.addEventListener(event, onChange, {
                    signal: listening.signal,
                });
            return () => listening.abort();
        },
        () => audio.currentTime,
        () => 0,
    );
    const duration = Number.isFinite(audio.duration)
        ? audio.duration
        : (durationSeconds ?? 0);
    const position = DurationFormat.seconds(format, time);
    const length = DurationFormat.seconds(format, duration);
    return (
        <div className="flex h-8 items-center gap-3 text-sm text-ink-muted tabular-nums">
            <span className="min-w-10 text-right">{position}</span>
            <Slider
                aria-label={t('position')}
                aria-valuetext={t('positionOf', {
                    duration: length,
                    position,
                })}
                className="max-w-96"
                max={duration}
                onValueChange={([next]) => {
                    if (next !== undefined) audio.currentTime = next;
                }}
                step={0.1}
                value={[time]}
            />
            <span className="min-w-10">{length}</span>
        </div>
    );
}
