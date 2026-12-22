import { type PlaybackReport } from './RecordDeck';

const API_URL = 'https://open.spotify.com/embed/iframe-api/v1';

export enum SpotifyEvent {
    PlaybackUpdate = 'playback_update',
    Ready = 'ready',
}

export interface SpotifyController {
    addListener: (
        event: SpotifyEvent,
        listener: (message: { readonly data?: unknown }) => void,
    ) => void;
    destroy: () => void;
    pause: () => void;
    play: () => void;
    restart: () => void;
    resume: () => void;
    seek: (seconds: number) => void;
}

interface SpotifyEmbedApi {
    createController: (
        element: HTMLElement,
        options: {
            readonly height: number;
            readonly url: string;
            readonly width: string;
        },
        onCreated: (controller: SpotifyController) => void,
    ) => void;
}

class SpotifyEmbedLoader {
    private loading: null | Promise<SpotifyEmbedApi> = null;

    private request(): Promise<SpotifyEmbedApi> {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            Object.assign(globalThis, { onSpotifyIframeApiReady: resolve });
            script.async = true;
            script.src = API_URL;
            script.addEventListener('error', () => {
                this.loading = null;
                script.remove();
                reject(new SpotifyUnavailableError());
            });
            document.head.append(script);
        });
    }

    load(): Promise<SpotifyEmbedApi> {
        this.loading ??= this.request();
        return this.loading;
    }
}

export class SpotifyUnavailableError extends Error {
    constructor() {
        super('The Spotify player script could not be loaded');
        this.name = 'SpotifyUnavailableError';
    }
}

const embedLoader = new SpotifyEmbedLoader();

export function loadSpotifyEmbedApi(): Promise<SpotifyEmbedApi> {
    return embedLoader.load();
}

export function readPlaybackReport(data: unknown): null | PlaybackReport {
    if (typeof data !== 'object' || data === null) return null;
    const { duration, isBuffering, isPaused, position } = data as Record<
        string,
        unknown
    >;
    if (
        typeof duration !== 'number' ||
        typeof position !== 'number' ||
        typeof isPaused !== 'boolean'
    )
        return null;
    return {
        durationMs: duration,
        isBuffering: isBuffering === true,
        isPaused,
        positionMs: position,
    };
}

export function spotifyEmbedUrl(trackId: string): string {
    return `https://open.spotify.com/embed/track/${trackId}?theme=0`;
}

export function spotifyTrackUrl(trackId: string): string {
    return `https://open.spotify.com/track/${trackId}?theme=0`;
}
