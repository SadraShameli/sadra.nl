import 'server-only';

import { isoDateInZone } from '~/lib/prop-accounts/core';

const OWNER_TIME_ZONE = 'Europe/Amsterdam';

export function ownerIsoDate(now: Date): string {
    return isoDateInZone(now, OWNER_TIME_ZONE);
}
