import { Music2, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { ListLimitNote } from '~/components/ListLimitNote';
import { Button } from '~/components/ui/button';
import { EmptyState } from '~/components/ui/empty-state';
import { Input } from '~/components/ui/input';
import { ScrollArea } from '~/components/ui/scroll-area';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import { RECORDINGS_PAGE_MAX_LIMIT } from '~/lib/schemas/sensor';
import { recordingTitle } from '~/lib/sensors/recordingTitle';
import { cn } from '~/lib/utilities';

import type { RecordingSummary } from './types';

interface RecordingListProperties {
    currentIdx: number;
    isLoading: boolean;
    isPlaying: boolean;
    onSelect: (recording: RecordingSummary) => void;
    recordings: RecordingSummary[] | undefined;
}

export function RecordingList({
    currentIdx,
    isLoading,
    isPlaying,
    onSelect,
    recordings,
}: RecordingListProperties) {
    const { format, t } = useText('sensorHub.player');
    const [searchQuery, setSearchQuery] = useState('');

    const currentRecordingId = recordings?.[currentIdx]?.id;

    const filtered = useMemo(
        () =>
            recordings?.filter((r) =>
                recordingTitle(format, r)
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()),
            ) ?? [],
        [format, recordings, searchQuery],
    );

    return (
        <div className={cn('app-recording__list', 'flex flex-col gap-3')}>
            <div className="flex items-center justify-between gap-3">
                <p className="m-0 type-micro text-ink-muted">{t('all')}</p>
                <div className="relative w-40">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        aria-label={t('searchLabel')}
                        className={cn(
                            'app-recording__list-search',
                            'h-8 rounded-full pl-7 text-xs',
                        )}
                        disabled={!recordings?.length}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder={t('search')}
                        type="search"
                        value={searchQuery}
                    />
                </div>
            </div>

            <ScrollArea className="-mx-2 *:data-[slot=scroll-area-viewport]:max-h-40 lg:*:data-[slot=scroll-area-viewport]:max-h-[round(down,clamp(2rem,calc(100svh-33.25rem),9.25rem),2rem)]">
                {isLoading ? (
                    <ul
                        aria-busy="true"
                        aria-label={t('loading')}
                        className="flex flex-col"
                    >
                        {LOADING_ROWS.map((width) => (
                            <li
                                className="flex items-center gap-3 px-2 py-1.5"
                                key={width}
                            >
                                <span className="min-w-0 flex-1 text-sm">
                                    <SkeletonText className={width} />
                                </span>
                                <span className="text-xs">
                                    <SkeletonText className="w-8" />
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : recordings?.length ? (
                    filtered.length === 0 ? (
                        <EmptyState icon={Search} title={t('noMatches')} />
                    ) : (
                        <ul
                            className={cn(
                                'app-recording__list-items',
                                'flex animate-in flex-col duration-300 fade-in',
                            )}
                        >
                            {filtered.map((recording) => {
                                const isCurrent =
                                    recording.id === currentRecordingId;
                                const dur = recording.duration_seconds;
                                return (
                                    <li key={recording.id}>
                                        <Button
                                            className={cn(
                                                'app-recording__list-item',
                                                'group h-auto w-full justify-start gap-3 rounded-md px-2 py-1.5 text-left font-normal',
                                                isCurrent
                                                    ? 'text-foreground'
                                                    : 'text-muted-foreground hover:bg-foreground/3 hover:text-foreground',
                                            )}
                                            data-state={
                                                isCurrent
                                                    ? 'current'
                                                    : undefined
                                            }
                                            onClick={() => onSelect(recording)}
                                            type="button"
                                            variant="ghost"
                                        >
                                            <span
                                                className={cn(
                                                    'min-w-0 flex-1 truncate',
                                                    isCurrent
                                                        ? 'font-semibold'
                                                        : 'font-normal',
                                                )}
                                            >
                                                {recordingTitle(
                                                    format,
                                                    recording,
                                                )}
                                            </span>
                                            {isCurrent && isPlaying && (
                                                <PlayingIndicator />
                                            )}
                                            {dur != null && (
                                                <span
                                                    className={cn(
                                                        'shrink-0 text-xs tabular-nums',
                                                        isCurrent
                                                            ? 'text-foreground/80'
                                                            : 'text-muted-foreground',
                                                    )}
                                                >
                                                    {DurationFormat.seconds(
                                                        format,
                                                        dur,
                                                    )}
                                                </span>
                                            )}
                                        </Button>
                                    </li>
                                );
                            })}
                        </ul>
                    )
                ) : (
                    <EmptyState icon={Music2} title={t('emptyTitle')} />
                )}
                <ListLimitNote
                    className="p-2"
                    count={recordings?.length ?? 0}
                    limit={RECORDINGS_PAGE_MAX_LIMIT}
                    noun="recordings"
                />
            </ScrollArea>
        </div>
    );
}

const LOADING_ROWS = ['w-3/5', 'w-2/5', 'w-1/2', 'w-2/3', 'w-1/3'] as const;

function PlayingIndicator() {
    return (
        <span
            aria-hidden
            className="flex size-4 items-end justify-center gap-0.5"
        >
            <span className="h-3 w-0.5 origin-bottom animate-eq rounded-full bg-foreground" />
            <span className="h-2.5 w-0.5 origin-bottom animate-eq rounded-full bg-foreground animation-delay-150" />
            <span className="h-3.5 w-0.5 origin-bottom animate-eq rounded-full bg-foreground animation-delay-300" />
        </span>
    );
}
