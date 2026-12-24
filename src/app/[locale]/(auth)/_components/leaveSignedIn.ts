import { isReducedMotionPreferred } from '~/components/useIsReducedMotion';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { currentCallbackUrl } from '~/lib/site/privateRoutes';

const LOCK_OPENING_MS = 450;

export async function leaveSignedIn(): Promise<void> {
    const destination = currentCallbackUrl();
    if (!isReducedMotionPreferred()) {
        loadAhead(destination);
        await new Promise((resolve) => setTimeout(resolve, LOCK_OPENING_MS));
    }
    window.location.assign(destination);
}

function loadAhead(destination: AppRoute): void {
    const rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({
        prefetch: [
            { eagerness: 'immediate', source: 'list', urls: [destination] },
        ],
    });
    document.head.append(rules);
}
