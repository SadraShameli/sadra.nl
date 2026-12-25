import { skipToken } from '@tanstack/react-query';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ReadingSection from '~/app/[locale]/(app)/_components/Reading/Reading';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';

const LOCATION = {
    id: 7,
    location_id: 'loc-rijswijk',
    location_name: 'Rijswijk',
};

const AIR_PRESSURE = {
    highest: 1014,
    is_truncated: false,
    latestReading: { at: Date.parse('2026-05-15T10:00:00Z'), value: 1012.19 },
    lowest: 1010,
    period: { count: 24, unit: 'hour' },
    readings: [{ at: Date.parse('2026-05-15T10:00:00Z'), value: 1012.19 }],
    sensor: { id: 1, name: 'Air Pressure', unit: 'hPa' },
};

const readingsInputs = vi.hoisted((): unknown[] => []);
const readingsState = vi.hoisted(() => ({ hasData: true }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            location: {
                getLocationDevices: {
                    query: () => ({ data: { data: [] } }),
                },
                getLocations: {
                    query: () => ({ data: { data: [LOCATION] } }),
                },
            },
            reading: {
                getReadingsInput: {
                    query: (input: unknown) => {
                        readingsInputs.push(input);
                        return readingsState.hasData
                            ? {
                                  data: { data: [AIR_PRESSURE] },
                                  isFetched: true,
                                  isLoading: false,
                                  isRefetching: false,
                              }
                            : {
                                  data: undefined,
                                  isFetched: false,
                                  isLoading: false,
                                  isRefetching: false,
                              };
                    },
                },
            },
        },
    });
});

beforeEach(() => {
    readingsInputs.length = 0;
    readingsState.hasData = true;
});

describe('ReadingSection', () => {
    it('keeps sensor tab references valid when sensor names contain spaces', () => {
        const container = document.createElement('div');
        container.innerHTML = renderToString(<ReadingSection />);
        const tab = container.querySelector('[role="tab"]');
        expect(tab?.textContent).toBe('Air pressure');
        const controlledId = tab?.getAttribute('aria-controls');
        if (!controlledId)
            throw new Error('The sensor tab has no controlled panel');
        expect(controlledId).not.toMatch(/\s/);
        const panel = container.querySelector(
            `[id="${CSS.escape(controlledId)}"]`,
        );
        expect(panel?.getAttribute('aria-labelledby')).toBe(tab?.id);
    });

    it('renders the sensor tabs and stat tiles on the first render, so nothing blanks out while effects catch up', () => {
        const html = renderToString(<ReadingSection />);

        expect(html).toContain('Air pressure');
        expect(html).toContain('Latest');
        expect(html).toContain('High, 24\u{A0}h');
        expect(html).toContain('1,012.2');
    });

    it('reads in Dutch with Dutch figures', () => {
        const html = renderToString(
            withMessages(Locale.Dutch, <ReadingSection />),
        );

        expect(html).toContain('Laatste');
        expect(html).toContain('Hoogste, 24\u{A0}u');
        expect(html).toContain('Gemiddelde per uur');
        expect(html).toContain('1.012,2');
    });

    it('asks for readings only once a location is known, never with a missing location', () => {
        renderToString(<ReadingSection />);

        expect(readingsInputs).not.toContain(undefined);
        expect(readingsInputs.every((input) => input !== skipToken)).toBe(true);
        expect(readingsInputs[0]).toMatchObject({ location_id: LOCATION.id });
    });

    it('keeps the figure labels and holds back only the values until readings arrive', () => {
        readingsState.hasData = false;

        const html = renderToString(<ReadingSection />);

        expect(html).toContain('aria-label="Loading readings"');
        expect(html).toContain('Latest');
        expect(html).toContain('High, 24\u{A0}h');
        expect(html).toContain('data-slot="skeleton"');
        expect(html).not.toContain('data-slot="empty"');
    });
});
