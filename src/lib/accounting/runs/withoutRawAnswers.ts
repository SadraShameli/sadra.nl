import { answerText, RequestPurpose } from '~/lib/accounting/core/answerText';
import { type TranslateErrorText } from '~/lib/i18n/ErrorText';

const RAW_ANSWER = /\[[^\]]*\] ([^\n]*?) \(status=(\d{3})\)\.?/gu;
const RAW_ANSWER_LABEL = 'eBoekhouden';

export function withoutRawAnswers(
    text: string,
    translate: TranslateErrorText,
): string {
    return text.replaceAll(RAW_ANSWER, (_raw, title: string, status: string) =>
        translate(
            answerText(
                RAW_ANSWER_LABEL,
                Number(status),
                title,
                RequestPurpose.Booking,
            ),
        ),
    );
}
