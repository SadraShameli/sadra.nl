'use client';

import { InfoNote } from '~/components/InfoNote';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { useText } from '~/lib/i18n/useText';

import { useCalculatorInputs } from './CalculatorProvider';
import { LabLinkStatus, LinkParameter } from './types';
import { unreadLinkText } from './unreadLinkFields';

const LINK_PARAMETERS: readonly LinkParameter[] = Object.values(LinkParameter);

export function LinkParameterNotice() {
    const toolsText = useText('propTools');
    const { t, writeError } = toolsText;
    const { state, unreadLink } = useCalculatorInputs();
    const { linkParameters } = state;
    return (
        <>
            {unreadLink.length > 0 && (
                <InfoNote className="mb-4">
                    {unreadLinkText(toolsText, unreadLink)}
                </InfoNote>
            )}
            {LINK_PARAMETERS.map((parameter) => {
                const outcome = linkParameters[parameter];
                if (outcome.status !== LabLinkStatus.Rejected) return null;

                return (
                    <Alert
                        className="mb-4"
                        key={parameter}
                        variant="destructive"
                    >
                        <AlertDescription className="text-xs">
                            {t('linkNotice.parameter', {
                                issue: writeError(outcome.issue),
                                parameter,
                            })}
                        </AlertDescription>
                    </Alert>
                );
            })}
        </>
    );
}
