import { parseArgs } from 'node:util';

const NativeDate = Date;
const isInstance = Function.prototype[Symbol.hasInstance];
class RuntimeDate extends NativeDate {
    static [Symbol.hasInstance](value: unknown): boolean {
        return isInstance.call(isClock(this) ? NativeDate : this, value);
    }
}
function isClock(type: Pick<DateConstructor, 'prototype'>): boolean {
    return type.prototype === RuntimeDate.prototype;
}
const { prototype, ...statics } = Object.getOwnPropertyDescriptors(NativeDate);
Object.defineProperties(RuntimeDate, statics);
const clock = new Proxy(RuntimeDate, { apply: () => NativeDate() });
Object.defineProperty(globalThis, 'Date', { value: clock });

const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
        hostname: { short: 'H', type: 'string' },
        keepAliveTimeout: { type: 'string' },
        port: { short: 'p', type: 'string' },
    },
});
if (values.hostname) process.env.HOSTNAME = values.hostname;
if (values.port) process.env.PORT = values.port;
if (values.keepAliveTimeout)
    process.env.KEEP_ALIVE_TIMEOUT = values.keepAliveTimeout;
