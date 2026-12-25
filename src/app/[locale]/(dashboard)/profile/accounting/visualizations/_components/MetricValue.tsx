import { MissingValue } from '~/components/MissingValue';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';

export enum MetricUnit {
    Count = 'count',
    Euros = 'euros',
    Percent = 'percent',
}

export function formatMetric(
    format: LocaleFormat,
    unit: MetricUnit,
    value: number,
): string {
    switch (unit) {
        case MetricUnit.Count: {
            return format.count(value);
        }
        case MetricUnit.Euros: {
            return format.euros(value);
        }
        case MetricUnit.Percent: {
            return format.percent(value);
        }
    }
}

export function MetricValue({
    unit,
    value,
}: {
    readonly unit: MetricUnit;
    readonly value: null | number;
}) {
    const { format } = useText('accounting.visualizations.chart');
    return value === null ? (
        <MissingValue />
    ) : (
        formatMetric(format, unit, value)
    );
}
