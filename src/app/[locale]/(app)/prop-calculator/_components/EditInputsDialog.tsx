'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog';

import { EvalLadderScope } from './AppliedEvalLadderNotice';
import { CalculatorInputsForm } from './CalculatorInputsForm';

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
                <Button
                    className="h-7 gap-1.5 px-2 text-xs"
                    size="sm"
                    variant="outline"
                >
                    <SlidersHorizontal className="size-3.5" />
                    {t('edit')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85dvh] sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{t('edit')}</DialogTitle>
                    <DialogDescription>
                        {t('editDescription')}
                    </DialogDescription>
                </DialogHeader>
                <CalculatorInputsForm evalLadderScope={evalLadderScope} />
            </DialogContent>
        </Dialog>
    );
}
