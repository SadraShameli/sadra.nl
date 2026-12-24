import { type UrlObject } from 'node:url';

export type AppHref =
    | __next_route_internal_types__.WithProtocol
    | AppRoute
    | SearchOrHash
    | UrlObject;

export type AppRoute = `${AppPath}${SearchOrHash}` | AppPath;

export type SearchOrHash = __next_route_internal_types__.SearchOrHash;

type AppPath = PathOf<LocalizedRoute>;

type LocalizedRoute = __next_route_internal_types__.DynamicRoutes<SlugMarker>;

type OpenSlugs<Path extends string> = Path extends SlugMarker
    ? never
    : Path extends `${infer Head}/${SlugMarker}/${infer Tail}`
      ? `${Head}/${string}/${OpenSlugs<Tail>}`
      : Path extends `${infer Head}/${SlugMarker}`
        ? `${Head}/${string}`
        : Path;

type PathOf<Localized extends string> = Localized extends `/${SlugMarker}`
    ? '/'
    : Localized extends `/${SlugMarker}/${infer Path}`
      ? `/${OpenSlugs<Path>}`
      : never;

type SlugMarker = 'slug';
