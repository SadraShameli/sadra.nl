import { act, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSpotifyRecord } from '~/app/[locale]/(app)/_components/home/about/record/useSpotifyRecord';
import { DeckStatus, RecordDeck } from '~/lib/site/record/RecordDeck';
import {
    loadSpotifyEmbedApi,
    type SpotifyController,
    SpotifyEvent,
} from '~/lib/site/record/spotifyEmbed';

vi.mock('~/lib/site/onApproach', () => ({
    onApproach: (_element: Element, _margins: unknown, arrive: () => void) => {
        arrive();
        return vi.fn();
    },
}));

vi.mock('~/lib/site/record/spotifyEmbed', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    loadSpotifyEmbedApi: vi.fn(),
}));

function Card({ deck }: { readonly deck: RecordDeck }) {
    const card = useRef<HTMLDivElement>(null);
    useSpotifyRecord(card, deck, 'track');
    return <div ref={card} />;
}

function createController() {
    const listeners = new Map<SpotifyEvent, () => void>();
    const controller: SpotifyController = {
        addListener: (event, listener) => {
            listeners.set(event, () => listener({}));
        },
        destroy: vi.fn(),
        pause: vi.fn(),
        play: vi.fn(),
        restart: vi.fn(),
        resume: vi.fn(),
        seek: vi.fn(),
    };
    return { controller, ready: () => listeners.get(SpotifyEvent.Ready)?.() };
}

describe('useSpotifyRecord', () => {
    let container: HTMLDivElement;
    let root: Root;

    function openCard(deck: RecordDeck) {
        const { promise, resolve } =
            Promise.withResolvers<
                Awaited<ReturnType<typeof loadSpotifyEmbedApi>>
            >();
        vi.mocked(loadSpotifyEmbedApi).mockReturnValue(promise);
        act(() => {
            root.render(<Card deck={deck} />);
        });
        return resolve;
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('connects the deck once Spotify is ready', async () => {
        const deck = new RecordDeck();
        const resolve = openCard(deck);
        const { controller, ready } = createController();
        resolve({
            createController: (_place, _options, onCreated) =>
                onCreated(controller),
        });
        await vi.advanceTimersByTimeAsync(0);
        ready();
        expect(deck.getSnapshot().status).toBe(DeckStatus.Ready);
    });

    it('keeps the fallback when the Spotify script arrives too late', async () => {
        const deck = new RecordDeck();
        const resolve = openCard(deck);
        await vi.advanceTimersByTimeAsync(12_000);
        expect(deck.getSnapshot().status).toBe(DeckStatus.Unavailable);
        const createLate = vi.fn();
        resolve({ createController: createLate });
        await vi.advanceTimersByTimeAsync(0);
        expect(createLate).not.toHaveBeenCalled();
    });

    it('drops a player that Spotify creates too late', async () => {
        const deck = new RecordDeck();
        const resolve = openCard(deck);
        const { controller, ready } = createController();
        const waiting: ((created: SpotifyController) => void)[] = [];
        resolve({
            createController: (_place, _options, onCreated) => {
                waiting.push(onCreated);
            },
        });
        await vi.advanceTimersByTimeAsync(12_000);
        for (const create of waiting) create(controller);
        ready();
        expect(controller.destroy).toHaveBeenCalledOnce();
        expect(deck.getSnapshot().status).toBe(DeckStatus.Unavailable);
    });
});
