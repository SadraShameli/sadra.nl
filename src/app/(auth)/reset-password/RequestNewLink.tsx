import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { Button } from '~/components/ui/button';
import { routes } from '~/lib/site/routes';

export function RequestNewLink() {
    return (
        <Button asChild>
            <AuthLink href={routes.auth.forgotPassword}>
                Request a new link
            </AuthLink>
        </Button>
    );
}
