import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { Letter, LetterState } from '~/components/objects';
import { routes } from '~/lib/site/routes';

import { RequestNewLink } from './RequestNewLink';

export function ResetLinkExpired() {
    return (
        <AuthCard
            footer={
                <AuthLink href={routes.auth.login}>Back to sign in</AuthLink>
            }
            heading={{ before: 'Link', emphasis: 'expired.' }}
            object={<Letter state={LetterState.Broken} />}
        >
            <p className="object-card__lead" role="alert">
                This reset link has expired or already been used. Request a new
                one.
            </p>
            <RequestNewLink />
        </AuthCard>
    );
}
