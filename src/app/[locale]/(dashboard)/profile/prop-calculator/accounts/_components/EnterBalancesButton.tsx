import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

export function EnterBalancesButton() {
    const { t } = useText('propAccountDetail');
    return (
        <Button asChild size="sm" variant="outline">
            <Link href={routes.propCalculator.accounts.review}>
                {t('shared.enterBalances')}
            </Link>
        </Button>
    );
}
