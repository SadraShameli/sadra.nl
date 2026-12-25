import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';

export function GrossOnlyPayoutsNote({ count }: { count: number }) {
    const { t } = useText('propAccountDetail');
    if (count <= 0) return null;
    return (
        <WarningNote className="text-xs">
            {t('shared.grossOnlyPayouts', { count })}
        </WarningNote>
    );
}
