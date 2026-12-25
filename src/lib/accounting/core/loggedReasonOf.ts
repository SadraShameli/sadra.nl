import 'server-only';

import { type ErrorTextList } from '~/lib/i18n/ErrorText';
import { type Fields, logger } from '~/lib/observability/logger';

import { reasonOf } from './ExplainedError';

export function loggedReasonOf(
    error: unknown,
    step: string,
    fields: Fields = {},
): ErrorTextList {
    logger.warn(`[accounting.${step}] failed`, { ...fields, err: error });
    return reasonOf(error);
}
