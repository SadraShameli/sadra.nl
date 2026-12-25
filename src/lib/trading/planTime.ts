import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { PLAN_TIMEZONE } from '~/lib/trading/defaults';

const PLAN_ZONE_NAME = 'ET';

const PLAN_CLOCK = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: PLAN_TIMEZONE,
});

export function planDateTime(
    format: Pick<LocaleFormat, 'date'>,
    value: Date | string,
): string {
    const { day, time } = planMoment(value);
    return `${format.date(day)}, ${time}`;
}

export function planMoment(value: Date | string): {
    readonly day: string;
    readonly time: string;
} {
    const [day = '', time = ''] = PLAN_CLOCK.format(new Date(value)).split(
        ' ',
        2,
    );
    return { day, time: `${time} ${PLAN_ZONE_NAME}` };
}
