import { useTranslations } from 'next-intl';

export enum DialogMode {
    Create = 'create',
    Edit = 'edit',
}

export interface DialogSubmitLabels {
    readonly pendingLabel: string;
    readonly submitLabel: string;
}

export function dialogModeOf(isEdit: boolean): DialogMode {
    return isEdit ? DialogMode.Edit : DialogMode.Create;
}

export function useDialogSubmitLabels(mode: DialogMode): DialogSubmitLabels {
    const t = useTranslations('accounting.labels.dialogs');
    return {
        pendingLabel: t(`${mode}.pending`),
        submitLabel: t(`${mode}.submit`),
    };
}
