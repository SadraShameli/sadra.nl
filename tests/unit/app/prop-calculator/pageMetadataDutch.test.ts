import { describe, expect, it, vi } from 'vitest';

import {
    buildHubMetadata,
    buildToolMetadata,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/pageMetadata';
import {
    TOOL_CATALOG,
    ToolId,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { Locale } from '~/lib/i18n/Locale';
import { languageAlternates } from '~/lib/i18n/localePath';
import { dutchToolBlurbMessages } from '~/lib/i18n/messages/nl/propToolPages/tools';
import { ALL_FIRMS } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';

vi.mock('next-intl/server', async () => {
    const { textIn } = await import('~/lib/i18n/textIn');
    return {
        getLocale: () => Promise.resolve(Locale.Dutch),
        getTranslations: ({
            namespace,
        }: {
            namespace: Parameters<typeof textIn>[1];
        }) => Promise.resolve(textIn(Locale.Dutch, namespace).t),
    };
});

const MAX_DUTCH_BLURB_LENGTH = 160;

describe('the prop calculator metadata in Dutch', () => {
    it('gives a tool page its Dutch title, description, canonical and hreflang', async () => {
        const metadata = await buildToolMetadata(ToolId.PositionSize);
        const route = routes.propCalculator.positionSize;
        expect(metadata.title).toBe('Positiegrootte · Prop-calculator');
        expect(metadata.description).toBe(
            `${dutchToolBlurbMessages['position-size']} Voor ${ALL_FIRMS.length} futures prop firms.`,
        );
        expect(metadata.alternates).toEqual({
            canonical: `/nl${route}`,
            languages: languageAlternates(route),
        });
        expect(metadata.openGraph).toMatchObject({
            locale: 'nl_NL',
            url: `/nl${route}`,
        });
    });

    it('points every tool page at its own Dutch address', async () => {
        for (const { id, route } of TOOL_CATALOG) {
            const { alternates } = await buildToolMetadata(id);
            expect(alternates?.canonical).toBe(`/nl${route}`);
        }
    });

    it('describes the hub in Dutch', async () => {
        const metadata = await buildHubMetadata();
        expect(metadata.title).toBe('Prop-calculator');
        expect(metadata.description).toContain(
            'Slagingskans, dagen, kosten en payouts voor',
        );
        expect(metadata.alternates?.canonical).toBe(
            `/nl${routes.propCalculator.index}`,
        );
    });

    it('keeps the Dutch hub blurbs about as short as the English ones', () => {
        for (const [id, blurb] of Object.entries(dutchToolBlurbMessages)) {
            expect(blurb.length, id).toBeLessThanOrEqual(
                MAX_DUTCH_BLURB_LENGTH,
            );
        }
    });
});
