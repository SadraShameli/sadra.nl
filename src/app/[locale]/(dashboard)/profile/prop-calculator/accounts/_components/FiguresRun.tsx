import { InfoNote } from '~/components/InfoNote';
import { Spinner } from '~/components/ui/spinner';
import { useText } from '~/lib/i18n/useText';

import { type LastFigures } from './advice/lastFigures';

const SECONDS_PER_MINUTE = 60;

export function FiguresRun({
    last,
}: {
    readonly last: null | Pick<LastFigures<unknown>, 'savedAt' | 'seconds'>;
}) {
    const { format, t } = useText('propAccountDetail');
    return (
        <InfoNote role="status">
            <span className="flex items-start gap-2">
                <Spinner aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                    {last === null
                        ? t('figuresRun.first')
                        : t('figuresRun.again', {
                              date: format.dateTime(new Date(last.savedAt)),
                              minutes: Math.max(
                                  1,
                                  Math.ceil(last.seconds / SECONDS_PER_MINUTE),
                              ),
                          })}
                </span>
            </span>
        </InfoNote>
    );
}
