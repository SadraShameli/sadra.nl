'use client';

import { Alert, AlertDescription } from '~/components/ui/alert';
import { useText } from '~/lib/i18n/useText';

import { useCalculatorInputs } from './CalculatorProvider';
import { LabLinkStatus, LinkParameter } from './types';

const LINK_PARAMETERS: readonly LinkParameter[] = Object.values(LinkParameter);

export function LinkParameterNotice() {
    const { t, writeError } = useText('propTools');
    const { linkParameters } = useCalculatorInputs().state;
    return LINK_PARAMETERS.map((parameter) => {
        const outcome = linkParameters[parameter];
        if (outcome.status !== LabLinkStatus.Rejected) return null;

        return (
            <Alert className="mb-4" key={parameter} variant="destructive">
                <AlertDescription className="text-xs">
                    {t('linkNotice.parameter', {
                        issue: writeError(outcome.issue),
                        parameter,
                    })}
                </AlertDescription>
            </Alert>
        );
    });
}
