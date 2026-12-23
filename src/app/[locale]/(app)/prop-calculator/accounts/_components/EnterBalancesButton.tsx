import { Button } from '~/components/ui/button';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

export function EnterBalancesButton() {
    return (
        <Button asChild size="sm" variant="outline">
            <Link href={routes.propCalculator.accounts.review}>
                Enter balances
            </Link>
        </Button>
    );
}
