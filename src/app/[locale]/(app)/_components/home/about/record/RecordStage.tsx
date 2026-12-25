'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState, useSyncExternalStore } from 'react';

import { ChapterHeading } from '~/app/[locale]/(app)/_components/home/chapter/ChapterHeading';
import {
    type StageLoader,
    StageStatus,
    useStage,
} from '~/app/[locale]/(app)/_components/home/stage/useStage';
import {
    FlatStage,
    useStageProgress,
} from '~/app/[locale]/(app)/_components/home/stage/useStageProgress';
import { type EmphasisHeading } from '~/lib/site/content';
import {
    DeckStatus,
    INITIAL_DECK,
    RecordDeck,
} from '~/lib/site/record/RecordDeck';
import { spotifyEmbedUrl } from '~/lib/site/record/spotifyEmbed';
import { cn } from '~/lib/utilities';

import { SPOTIFY_CARD_HEIGHT, useSpotifyRecord } from './useSpotifyRecord';

const RESTING_AT = 1;
const STARTS_AT = 0.35;

export function RecordStage({
    heading,
    spotifyTrackId,
}: {
    readonly heading: EmphasisHeading;
    readonly spotifyTrackId: string;
}) {
    const t = useTranslations('site.home');
    const track = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const [deck] = useState(() => new RecordDeck());
    const [loadTurntable] = useState(() => turntableLoader(deck));
    const { exact } = useStageProgress(
        track,
        RESTING_AT,
        STARTS_AT,
        FlatStage.Rests,
    );
    const { canvasKey, status: stage } = useStage(canvas, loadTurntable, exact);
    const snapshot = useSyncExternalStore(
        deck.subscribe,
        deck.getSnapshot,
        initialDeck,
    );
    useSpotifyRecord(card, deck, spotifyTrackId);
    const hasMusic = snapshot.status !== DeckStatus.Unavailable;
    const hasStage = stage !== StageStatus.Unavailable;

    return (
        <div
            className="record-stage h-[180svh] motion-reduce:h-auto flat-stage:h-auto"
            ref={track}
        >
            <div className="sticky top-0 box-content h-svh min-h-150 overflow-clip pb-(--stage-overhang) motion-reduce:relative flat-stage:relative">
                {hasStage ? (
                    <canvas
                        aria-hidden
                        className={cn(
                            'absolute inset-0 size-full touch-pan-y transition-opacity duration-700',
                            stage === StageStatus.Ready
                                ? 'opacity-100'
                                : 'opacity-0',
                        )}
                        key={canvasKey}
                        ref={canvas}
                    />
                ) : (
                    <div
                        aria-hidden
                        className="flat-record"
                        data-playing={snapshot.isPlaying}
                    />
                )}
                <div className="pointer-events-none relative mx-auto flex h-full max-w-site flex-col justify-between px-6 pt-28 pb-18 *:pointer-events-auto wide-stage:justify-center wide-stage:gap-9 wide-stage:pb-0 low-stage:gap-6">
                    <div className="w-fit">
                        <ChapterHeading heading={heading} />
                    </div>
                    <div className="w-full scheme-light md:max-w-100 wide-stage:w-[clamp(17rem,30vw,22rem)]">
                        <div
                            hidden={!hasMusic}
                            ref={card}
                            style={{ height: SPOTIFY_CARD_HEIGHT }}
                        />
                        {hasMusic ? null : (
                            <iframe
                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                height={SPOTIFY_CARD_HEIGHT}
                                loading="lazy"
                                src={spotifyEmbedUrl(spotifyTrackId)}
                                title={t('songOnRepeat')}
                                width="100%"
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function initialDeck() {
    return INITIAL_DECK;
}

function turntableLoader(deck: RecordDeck): StageLoader {
    return async (options) => {
        const { TurntableScene } =
            await import('~/lib/site/stage/TurntableScene');
        const scene = new TurntableScene(options, deck);
        await scene.prepare();
        return scene;
    };
}
