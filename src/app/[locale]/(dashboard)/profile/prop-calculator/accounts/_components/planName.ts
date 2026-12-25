import { type AccountsText } from '~/lib/prop-accounts/core';

const SIZE_PREFIX = /^\$[\d.,]+K\s·\s/u;
const UPGRADE_ARROW = ' → ';

export function planNameOf({ t }: AccountsText, label: string): string {
    const name = label.replace(SIZE_PREFIX, '');
    const [from, to] = name.split(UPGRADE_ARROW, 2);
    return from === undefined || to === undefined
        ? name
        : t('planUpgrade', { from, to });
}
