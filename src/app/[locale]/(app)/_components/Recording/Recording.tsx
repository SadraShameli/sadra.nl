'use client';

import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';

import { LoadedContent } from '~/components/LoadedContent';
import { Button } from '~/components/ui/button';
import { SkeletonText } from '~/components/ui/skeleton';
import { useIsNearViewport } from '~/components/useIsNearViewport';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { recordingTitle } from '~/lib/sensors/recordingTitle';
import { type LoopingVideo } from '~/lib/site/content';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { HeadphoneStage } from './HeadphoneStage';
import { GetRecordingURL } from './helpers';
import { PlaybackControls } from './PlaybackControls';
import { PlaybackTimeline } from './PlaybackTimeline';
import { RecordingList } from './RecordingList';
import { useAudioPlayer } from './useAudioPlayer';
import { VolumeControls } from './VolumeControls';

const EARLY_PX = 6000;

export default function RecordingSection({
    decorVideo,
}: {
    readonly decorVideo: LoopingVideo;
}) {
    const t = useTranslations('sensorHub.player');
    const format = useLocaleFormat();
    const hub = useTranslations('sensorHub');
    const api = useTRPC();
    const controls = useRef<HTMLDivElement>(null);
    const isNear = useIsNearViewport(controls, { early: EARLY_PX });
    const recordings = useQuery(
        api.recording.getRecordingsNoFile.queryOptions(undefined, {
            enabled: isNear,
        }),
    );

    const {
        audioRef,
        currentRecording,
        currentRecordingIdx,
        duration,
        handleAudioEnded,
        handleAutoPlay,
        handleNext,
        handlePrevious,
        handleRecordingSelect,
        handleRepeat,
        handleShuffle,
        handleSpeedChange,
        handleTimeChange,
        handleVolumeChange,
        isAutoPlay,
        isPlaying,
        isRepeat,
        isShuffle,
        playAudio,
        playbackRate,
        setDuration,
        setTime,
        time,
        toggleMute,
        togglePlayPause,
        volume,
    } = useAudioPlayer({ controls, recordings: recordings.data });

    const hasRecordings = Boolean(recordings.data?.length);
    const canGoPrevious = currentRecordingIdx > 0;
    const canGoNext = currentRecordingIdx < (recordings.data?.length ?? 0) - 1;

    return (
        <HeadphoneStage video={decorVideo}>
            <div
                className="flex w-full min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6 lg:max-w-lg lg:**:data-[slot=slider-thumb]:size-4"
                ref={controls}
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <p className="m-0 type-micro text-camel">
                            {t('nowPlaying')}
                        </p>
                        <p className="m-0 truncate font-serif text-3xl leading-none font-normal tracking-[-0.02em] text-ink">
                            {recordings.isPending ? (
                                <SkeletonText className="w-56" />
                            ) : currentRecording === undefined ? (
                                t(
                                    recordings.data === undefined
                                        ? 'unavailable'
                                        : 'emptyTitle',
                                )
                            ) : (
                                recordingTitle(format, currentRecording)
                            )}
                        </p>
                    </div>
                    <Button
                        aria-label={t('download')}
                        className={cn(
                            'app-recording__download',
                            'size-11 shrink-0 lg:size-9 border border-line-strong text-ink hover:border-line-hover hover:bg-surface-high',
                        )}
                        disabled={!hasRecordings}
                        onClick={() => {
                            if (currentRecording) {
                                window.location.assign(
                                    GetRecordingURL(currentRecording),
                                );
                            }
                        }}
                        size="icon"
                        variant="ghost"
                    >
                        <Download
                            aria-hidden
                            className="size-4"
                            strokeWidth={1.6}
                        />
                    </Button>
                </div>

                <PlaybackTimeline
                    audio={audioRef}
                    duration={duration}
                    hasRecordings={hasRecordings}
                    isPlaying={isPlaying}
                    onTimeChange={handleTimeChange}
                    time={time}
                />

                <PlaybackControls
                    canGoNext={canGoNext}
                    canGoPrevious={canGoPrevious}
                    hasRecordings={hasRecordings}
                    isPlaying={isPlaying}
                    isRepeat={isRepeat}
                    isShuffle={isShuffle}
                    onNext={handleNext}
                    onPrevious={handlePrevious}
                    onRepeat={handleRepeat}
                    onShuffle={handleShuffle}
                    onTogglePlayPause={togglePlayPause}
                />

                <VolumeControls
                    hasRecordings={hasRecordings}
                    isAutoPlay={isAutoPlay}
                    onAutoPlay={handleAutoPlay}
                    onMute={toggleMute}
                    onSpeedChange={handleSpeedChange}
                    onVolumeChange={handleVolumeChange}
                    playbackRate={playbackRate}
                    volume={volume}
                />

                <div className="border-t border-line pt-4">
                    <LoadedContent
                        noun={hub('recordings.noun')}
                        query={recordings}
                    >
                        <RecordingList
                            currentIdx={currentRecordingIdx}
                            isLoading={recordings.isPending}
                            isPlaying={isPlaying}
                            onSelect={handleRecordingSelect}
                            recordings={recordings.data}
                        />
                    </LoadedContent>
                </div>

                {hasRecordings && (
                    <audio
                        aria-label={t('playback')}
                        className={'app-recording__audio'}
                        loop={isRepeat}
                        onCanPlay={() => {
                            if (isPlaying && audioRef.current?.paused) {
                                void playAudio();
                            }
                        }}
                        onEnded={handleAudioEnded}
                        onError={(event) => {
                            console.error('Audio error:', event);
                        }}
                        onLoadedMetadata={(event) => {
                            setDuration(event.currentTarget.duration);
                        }}
                        onTimeUpdate={(event) => {
                            setTime(event.currentTarget.currentTime);
                        }}
                        preload="none"
                        ref={audioRef}
                    >
                        <track kind="captions" />
                    </audio>
                )}
            </div>
        </HeadphoneStage>
    );
}
