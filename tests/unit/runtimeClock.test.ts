import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const NativeDate = Date;
const nativeConstructor = Object.getOwnPropertyDescriptor(
    Date.prototype,
    'constructor',
);

beforeEach(async () => {
    vi.resetModules();
    vi.stubGlobal('Date', NativeDate);
    vi.stubGlobal('process', { ...process, argv: ['bun', 'site'] });
    await import('../../scripts/prepareRuntime');
    await import('next/dist/server/node-environment-extensions/date');
});

afterEach(() => {
    vi.unstubAllGlobals();
    if (nativeConstructor)
        Object.defineProperty(
            NativeDate.prototype,
            'constructor',
            nativeConstructor,
        );
});

it('counts dates the system makes as dates in the standalone server', () => {
    expect(Date).not.toBe(NativeDate);
    expect(new Date(5) instanceof Date).toBe(true);
    expect(new NativeDate(5) instanceof Date).toBe(true);
    expect(structuredClone(new Date(5)) instanceof Date).toBe(true);
    expect({} instanceof Date).toBe(false);
});

it('keeps subclasses of the replaced clock apart from plain dates', () => {
    class ZonedDate extends Date {}
    expect(new ZonedDate(5) instanceof ZonedDate).toBe(true);
    expect(new ZonedDate(5) instanceof Date).toBe(true);
    expect(new Date(5) instanceof ZonedDate).toBe(false);
});
