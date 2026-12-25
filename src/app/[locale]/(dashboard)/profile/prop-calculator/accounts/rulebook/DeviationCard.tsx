'use client';

import { useAreStoredValuesPending } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/StoredFormValues';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { useText } from '~/lib/i18n/useText';
import { type RulebookParameters } from '~/lib/prop-calculator/advisor';

import { ownSettingsOf } from './ownSettings';
import { type RulebookFieldName } from './rulebookFormValues';

export function DeviationCard({
    onOpenField,
    parsed,
}: {
    readonly onOpenField: (name: RulebookFieldName) => void;
    readonly parsed: null | RulebookParameters;
}) {
    const text = useText('propAccountPages.rulebook');
    const toolsText = useText('propTools');
    const isPending = useAreStoredValuesPending();
    const settings =
        parsed === null || isPending
            ? []
            : ownSettingsOf(text, toolsText, parsed);
    if (settings.length === 0) return null;
    return (
        <ToolPanel title={text.t('deviation.title')}>
            <ul className="m-0 flex list-none flex-col p-0">
                {settings.map(({ label, name, standard, value }) => (
                    <li
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-2 text-sm first:border-t-0 first:pt-0 last:pb-0"
                        key={name}
                    >
                        <Button
                            className="h-auto p-0 text-left whitespace-normal text-ink"
                            onClick={() => {
                                onOpenField(name);
                            }}
                            type="button"
                            variant="link"
                        >
                            {label}
                        </Button>
                        <span className="text-ink-muted">
                            {text.t.rich('deviation.value', {
                                own: (chunks) => (
                                    <span className="font-medium text-ink">
                                        {chunks}
                                    </span>
                                ),
                                standard,
                                value,
                            })}
                        </span>
                    </li>
                ))}
            </ul>
        </ToolPanel>
    );
}
