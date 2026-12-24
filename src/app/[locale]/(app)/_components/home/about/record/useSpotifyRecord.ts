'use client';

import { type RefObject, useEffect } from 'react';

import { onApproach } from '~/lib/site/onApproach';
import { DeckStatus, type RecordDeck } from '~/lib/site/record/RecordDeck';
import {
    loadSpotifyEmbedApi,
    readPlaybackReport,
    type SpotifyController,
    SpotifyEvent,
    spotifyTrackUrl,
} from '~/lib/site/record/spotifyEmbed';

const CARD_MARGINS = { early: '500% 0px', latest: '0px' };
const READY_WITHIN_MS = 12_000;

export const SPOTIFY_CARD_HEIGHT = 152;

export function useSpotifyRecord(
    card: RefObject<HTMLElement | null>,
    deck: RecordDeck,
    trackId: string,
): void {
    useEffect(() => {
        const host = card.current;
        if (host === null) return;
        const lifetime = new AbortController();
        const patience = new AbortController();
        const signal = AbortSignal.any([lifetime.signal, patience.signal]);
        let controller: null | SpotifyController = null;
        let readyTimer: ReturnType<typeof setTimeout> | undefined;

        const giveUp = () => {
            patience.abort();
            controller?.destroy();
            controller = null;
            host.replaceChildren();
            deck.disconnect(DeckStatus.Unavailable);
        };
        const open = async () => {
            readyTimer = setTimeout(giveUp, READY_WITHIN_MS);
            try {
                const api = await loadSpotifyEmbedApi();
                if (signal.aborted) return;
                const place = document.createElement('div');
                host.replaceChildren(place);
                api.createController(
                    place,
                    {
                        height: SPOTIFY_CARD_HEIGHT,
                        url: spotifyTrackUrl(trackId),
                        width: '100%',
                    },
                    (created) => {
                        if (signal.aborted) {
                            created.destroy();
                            return;
                        }
                        controller = created;
                        created.addListener(SpotifyEvent.Ready, () => {
                            clearTimeout(readyTimer);
                            if (!signal.aborted) deck.connect(created);
                        });
                        created.addListener(
                            SpotifyEvent.PlaybackUpdate,
                            ({ data }) => {
                                const report = readPlaybackReport(data);
                                if (report !== null && !signal.aborted)
                                    deck.report(report);
                            },
                        );
                    },
                );
            } catch (error) {
                clearTimeout(readyTimer);
                if (signal.aborted) return;
                console.warn('The record player has no music:', error);
                giveUp();
            }
        };

        const stopWaiting = onApproach(host, CARD_MARGINS, () => {
            void open();
        });
        return () => {
            lifetime.abort();
            stopWaiting();
            clearTimeout(readyTimer);
            controller?.destroy();
            host.replaceChildren();
            deck.disconnect(DeckStatus.Connecting);
        };
    }, [card, deck, trackId]);
}
