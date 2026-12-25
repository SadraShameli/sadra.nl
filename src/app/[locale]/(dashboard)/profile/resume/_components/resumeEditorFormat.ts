import { type FormSelectOption } from '~/components/FormFields';
import { type Locale } from '~/lib/i18n/Locale';
import { ResumeFormat } from '~/lib/resume';

export interface ResumeEditorFormat {
    readonly format: ResumeFormat;
    readonly localeOptions: readonly FormSelectOption<Locale>[];
}

export function numberedItemLabel(noun: string, index: number): string {
    return `${noun} ${String(index + 1)}`;
}

export function resumeEditorFormat(locale: Locale): ResumeEditorFormat {
    const format = new ResumeFormat(locale);
    return {
        format,
        localeOptions: format.localeOptions().map(({ code, name }) => ({
            label: name,
            value: code,
        })),
    };
}
