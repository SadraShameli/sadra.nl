import { networkInterfaces } from 'node:os';

/**
@returns {string[]}
*/
export function developmentHosts() {
    return Object.values(networkInterfaces())
        .flatMap((addresses) => addresses ?? [])
        .filter(({ family, internal }) => family === 'IPv4' && !internal)
        .map(({ address }) => address);
}
