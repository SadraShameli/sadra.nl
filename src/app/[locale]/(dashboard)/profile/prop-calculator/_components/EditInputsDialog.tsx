'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { InfoNote } from '~/components/InfoNote';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';

import { EvalLadderScope } from './AppliedEvalLadderNotice';
import { CalculatorInputsForm } from './CalculatorInputsForm';
import { InvalidInputsProvider, useHasInvalidInput } from './invalidInputs';

interface EditInputsDialogProperties {
    evalLadderScope?: EvalLadderScope;
}

export function EditInputsDialog({
    evalLadderScope = EvalLadderScope.Applied,
}: EditInputsDialogProperties) {
    const t = useTranslations('propTools.inputsSummary');
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                    <SlidersHorizontal />
                    {t('edit')}
                </Button>
            </DialogTrigger>
            <DialogContent className="[--dialog-gap:--spacing(5)] sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('edit')}</DialogTitle>
                    <DialogDescription>
                        {t('editDescription')}
                    </DialogDescription>
                </DialogHeader>
                <InvalidInputsProvider>
                    <CalculatorInputsForm evalLadderScope={evalLadderScope} />
                    <InvalidInputNote />
                </InvalidInputsProvider>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button">{t('done')}</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function InvalidInputNote() {
    const t = useTranslations('propTools.inputsSummary');
    return useHasInvalidInput() ? <InfoNote>{t('invalid')}</InfoNote> : null;
}
