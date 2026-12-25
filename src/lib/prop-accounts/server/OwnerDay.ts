import 'server-only';

import { isoDateInZone } from '~/lib/prop-accounts/core';
import { OWNER_TIME_ZONE } from '~/lib/site/ownerTimeZone';

export function ownerIsoDate(now: Date): string {
    return isoDateInZone(now, OWNER_TIME_ZONE);
}
