import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useText } from '~/lib/i18n/useText';

export function PlanSelect({
    onValueChange,
    plans,
    value,
}: {
    readonly onValueChange: (key: string) => void;
    readonly plans: readonly { readonly key: string; readonly plan: string }[];
    readonly value: string | undefined;
}) {
    const { t } = useText('propOverview');
    return (
        <ToolbarSelect
            className="max-w-full max-md:h-14 max-md:w-full max-md:rounded-2xl max-md:text-left max-md:[&>span]:whitespace-normal"
            disabled={value === undefined}
            label={t('columns.plan')}
            onValueChange={onValueChange}
            options={plans.map(({ key, plan }) => ({
                label: plan,
                value: key,
            }))}
            value={value ?? ''}
        />
    );
}
