import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import {
    type AssessmentResult,
    type StoredAssessmentResult,
} from '~/lib/schemas/trading';

import { mapAssessmentTexts, readAssessmentText } from './AssessmentText';

export function storedAssessmentResult(
    result: AssessmentResult,
): StoredAssessmentResult {
    const english = textIn(Locale.English, 'tradeChecklist');
    const messages = new Map<string, string>();
    const written = mapAssessmentTexts(result, (reason) => {
        const sentence = readAssessmentText(english, reason);
        if (sentence !== reason) messages.set(sentence, reason);
        return sentence;
    });
    return { ...written, messages: Object.fromEntries(messages) };
}
