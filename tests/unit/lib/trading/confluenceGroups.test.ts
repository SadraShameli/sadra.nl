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
        expect(liquidity?.label).toBe('Extra price targets');
        expect(liquidity?.hint).toBe(
            'Price levels at the entry, besides the main target you chose in step 4.',
        );
    });
});
