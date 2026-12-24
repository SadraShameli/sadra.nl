import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const failing = vi.hoisted(() => new Set<string>());

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const loads = (name: string, data: unknown) => ({
        query: () => ({
            data: failing.has(name) ? undefined : data,
            isError: failing.has(name),
            isRefetching: false,
            refetch: vi.fn(),
        }),
    });
    return trpcDoubleReact({
        procedures: {
            location: {
                getLocationDevices: loads('devices', { data: [] }),
                getLocations: loads('locations', {
                    get data() {
                        return failing.has('any location')
                            ? []
                            : [
                                  {
                                      id: 7,
                                      location_id: 1,
                                      location_name: 'Attic',
                                  },
                              ];
                    },
                }),
            },
            reading: {
                getReadingsInput: {
                    query: () =>
                        failing.has('any location')
                            ? { data: undefined, isError: false }
                            : loads('readings', { data: [] }).query(),
                },
            },
        },
    });
});

const { default: ReadingSection } =
    await import('~/app/[locale]/(app)/_components/Reading/Reading');

describe('the reading section whose requests failed', () => {
    beforeEach(() => {
        failing.clear();
    });

    it.each(['locations', 'devices', 'readings'])(
        'says so for the %s',
        (name) => {
            failing.add(name);
            const html = renderToStaticMarkup(<ReadingSection />);
            expect(html).toContain(`Could not load ${name}.`);
        },
    );

    it('says there are no locations instead of waiting for readings', () => {
        failing.add('any location');
        const html = renderToStaticMarkup(<ReadingSection />);
        expect(html).toContain('No locations yet');
        expect(html).not.toContain('aria-label="Loading readings"');
    });

    it.each(['locations', 'readings'])(
        'stops waiting once the %s failed',
        (name) => {
            failing.add(name);
            const html = renderToStaticMarkup(<ReadingSection />);
            expect(html).not.toContain('aria-label="Loading readings"');
        },
    );
});
