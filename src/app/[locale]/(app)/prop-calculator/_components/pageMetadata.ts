import { type Metadata } from 'next';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { ALL_FIRMS } from '~/lib/prop-calculator';
import { routes } from '~/lib/site/routes';

import { toolCatalogEntry, type ToolId } from './toolCatalog';

const NAVIGATION = textIn(Locale.English, 'navigation');

const HUB_TITLE = 'Prop Firm Calculator';

export function buildHubMetadata(): Metadata {
    const names = ALL_FIRMS.map((firm) => firm.displayName).join(', ');
    return {
        alternates: { canonical: routes.propCalculator.index },
        description: `Interactive Monte Carlo tools for ${firmCoverage()} (${names}): pass probability, days to pass, total cost, payouts and expected monthly net.`,
        title: HUB_TITLE,
    };
}

export function buildToolMetadata(id: ToolId): Metadata {
    const entry = toolCatalogEntry(id);
    return {
        alternates: { canonical: entry.route },
        description: `${firstSentence(entry.blurb)} Covers ${firmCoverage()}.`,
        title: `${NAVIGATION.t(entry.labelKey)} · ${HUB_TITLE}`,
    };
}

function firmCoverage(): string {
    return `${ALL_FIRMS.length} futures prop firms`;
}

function firstSentence(text: string): string {
    const end = text.indexOf('. ');
    return end === -1 ? text : text.slice(0, end + 1);
}
