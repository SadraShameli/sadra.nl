import { type FormSelectOption } from '~/components/FormFields';
import { ResumeFormat } from '~/lib/resume';
import { ResumeLocale } from '~/lib/schemas/resume';

export const RESUME_EDITOR_FORMAT = new ResumeFormat(ResumeLocale.English);

export const RESUME_LOCALE_LABEL = 'Document language';

export const RESUME_LOCALE_OPTIONS: readonly FormSelectOption<ResumeLocale>[] =
    RESUME_EDITOR_FORMAT.localeOptions().map(({ code, name }) => ({
        label: name,
        value: code,
    }));

export function numberedItemLabel(noun: string, index: number): string {
    return `${noun} ${String(index + 1)}`;
}
