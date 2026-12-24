import { describe, expect, it } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { confluenceGroups } from '~/lib/trading/defaults';
import { DOL_CONFLUENCE_KEYS } from '~/lib/trading/types';

describe('the entry-step confluence groups', () => {
    it('labels the liquidity group so it does not repeat the step 4 DOL type question', () => {
        const liquidity = confluenceGroups(
            textIn(Locale.English, 'tradeChecklist'),
        ).find((group) => group.items.includes(DOL_CONFLUENCE_KEYS[0]));
        expect(liquidity?.label).toBe('DOL confluences present');
        expect(liquidity?.hint).toBe(
            'Liquidity levels stacked at the entry, besides the main draw you picked in step 4.',
        );
    });
});
