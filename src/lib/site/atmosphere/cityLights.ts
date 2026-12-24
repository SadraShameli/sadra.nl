import { SeededRandom } from '~/lib/site/DecorativeSeries';

import { CITIES, type CityName, ROADS } from './Cities';

const SEED = 8;
const RADIANS = Math.PI / 180;
const LIGHTS_PER_CITY = 14;
const LIGHTS_PER_SIZE = 26;
const LIGHTS_PER_ROAD_DEGREE = 7;
const LONGITUDE_STRETCH = 1.35;
const LATITUDE_STRETCH = 0.85;
const GLOW_BRIGHTNESS = 0.2;
const GLOW_PIXELS = 10;

type Light = readonly [
    longitude: number,
    latitude: number,
    brightness: number,
    pixels: number,
];

export function cityGlow(): Float32Array {
    return packed(
        Object.values(CITIES).map(({ latitude, longitude, size }) => [
            longitude,
            latitude,
            GLOW_BRIGHTNESS,
            GLOW_PIXELS * size,
        ]),
    );
}

export function cityLights(): Float32Array {
    const random = new SeededRandom(SEED);
    return packed([
        ...Object.keys(CITIES).flatMap((name) =>
            lightsIn(name as CityName, random),
        ),
        ...ROADS.flatMap(([from, others]) =>
            others.flatMap((to) => lightsAlong(from, to, random)),
        ),
    ]);
}

function lightPixels(brightness: number): number {
    return 1 + brightness * 0.7;
}

function lightsAlong(
    from: CityName,
    to: CityName,
    random: SeededRandom,
): Light[] {
    const [start, end] = [CITIES[from], CITIES[to]];
    const east = end.longitude - start.longitude;
    const north = end.latitude - start.latitude;
    const count = Math.hypot(east * 0.65, north) * LIGHTS_PER_ROAD_DEGREE;
    return Array.from({ length: Math.round(count) }, () => {
        const share = random.next();
        const brightness = 0.12 + 0.3 * random.next();
        return [
            start.longitude + east * share + normal(random) * 0.22,
            start.latitude + north * share + normal(random) * 0.18,
            brightness,
            lightPixels(brightness),
        ];
    });
}

function lightsIn(name: CityName, random: SeededRandom): Light[] {
    const { latitude, longitude, size } = CITIES[name];
    const count = Math.round(LIGHTS_PER_CITY + LIGHTS_PER_SIZE * size ** 2);
    return Array.from({ length: count }, () => {
        const reach = 0.2 * size * (0.3 + random.next() * 2.1);
        const east = normal(random) * reach * LONGITUDE_STRETCH;
        const north = normal(random) * reach * LATITUDE_STRETCH;
        const brightness =
            0.2 + 0.75 * Math.exp(-(east ** 2 + north ** 2) / reach ** 2);
        return [
            longitude + east,
            latitude + north,
            brightness,
            lightPixels(brightness),
        ];
    });
}

function normal(random: SeededRandom): number {
    const spread = Math.sqrt(-2 * Math.log(1 - random.next()));
    return spread * Math.cos(2 * Math.PI * random.next());
}

function packed(lights: readonly Light[]): Float32Array {
    return new Float32Array(
        lights.flatMap(([longitude, latitude, brightness, pixels]) => [
            longitude * RADIANS,
            latitude * RADIANS,
            brightness,
            pixels,
        ]),
    );
}
