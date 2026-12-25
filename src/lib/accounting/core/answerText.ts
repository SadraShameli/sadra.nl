import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import { withoutSecrets } from '~/lib/observability/Redaction';

const UNAUTHORIZED = 401;
const FORBIDDEN = 403;
export const REQUEST_TIMEOUT = 408;
export const FIRST_SERVER_ERROR = 500;
const BLOCKED_LEDGER =
    /(?:ledger|grootboek).*(?:block|geblokkeerd)|(?:block|geblokkeerd).*(?:ledger|grootboek)/iu;
const LONGEST_ANSWER = 200;
const PAGE_OR_DATA = /^[[{]|<[a-z!/]/iu;
const ENDING = /[\s.]+$/u;

export enum RequestPurpose {
    Booking = 'booking',
    Other = 'other',
}

export function answerText(
    label: string,
    status: number,
    answer: string,
    purpose: RequestPurpose,
): string {
    if (status === UNAUTHORIZED || status === FORBIDDEN) {
        return errorText('accounting.answer.keyRefused', { label });
    }
    if (status === REQUEST_TIMEOUT || status >= FIRST_SERVER_ERROR) {
        return errorText('accounting.answer.unavailable', { label });
    }
    if (BLOCKED_LEDGER.test(answer)) {
        return errorText('accounting.answer.ledgerBlocked', { label });
    }
    const refusal = errorText(
        purpose === RequestPurpose.Booking
            ? 'accounting.answer.notAccepted'
            : 'accounting.answer.requestRefused',
        { label },
    );
    const words = readableWords(answer);
    return words === ''
        ? refusal
        : errorText('accounting.answer.inOwnWords', {
              answer: words,
              label,
              refusal: errorTextList([refusal], ''),
          });
}

function readableWords(answer: string): string {
    const words = withoutSecrets(answer).replaceAll(/\s+/gu, ' ').trim();
    if (PAGE_OR_DATA.test(words)) return '';
    return words.length > LONGEST_ANSWER
        ? `${words.slice(0, LONGEST_ANSWER).trimEnd()}…`
        : words.replace(ENDING, '');
}
