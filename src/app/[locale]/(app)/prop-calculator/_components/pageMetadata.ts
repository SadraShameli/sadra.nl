import { type Metadata } from 'next';

import { serverText } from '~/lib/i18n/serverText';
import { ALL_FIRMS } from '~/lib/prop-calculator';
import { buildPublicPageMetadata } from '~/lib/site/metadata';
import { routes } from '~/lib/site/routes';

import { toolCatalogEntry, type ToolId } from './toolCatalog';

const FIRM_COUNT = String(ALL_FIRMS.length);

export async function buildHubMetadata(): Promise<Metadata> {
    const { format, t } = await serverText('propToolPages.metadata');
    return buildPublicPageMetadata({
        canonical: routes.propCalculator.index,
        description: t('hubDescription', {
            count: FIRM_COUNT,
            names: ALL_FIRMS.map((firm) => firm.displayName).join(', '),
        }),
        locale: format.locale,
        title: t('hubTitle'),
    });
}

export async function buildToolMetadata(id: ToolId): Promise<Metadata> {
    const entry = toolCatalogEntry(id);
    const { format, t } = await serverText('propToolPages');
    const navigation = await serverText('navigation');
    const blurb = t(`toolBlurbs.${id}`);
    return buildPublicPageMetadata({
        canonical: entry.route,
        description: t('metadata.toolDescription', {
            blurb: firstSentence(blurb),
            count: FIRM_COUNT,
        }),
        locale: format.locale,
        title: t('metadata.toolTitle', {
            hub: t('metadata.hubTitle'),
            tool: navigation.t(entry.labelKey),
        }),
    });
}

function firstSentence(text: string): string {
    const end = text.indexOf('. ');
    return end === -1 ? text : text.slice(0, end + 1);
}
