import { SiteChrome } from '~/app/(app)/_components/SiteChrome';
import { StatusCode, StatusScreen } from '~/components/StatusScreen';

export default function NotFound() {
    return (
        <SiteChrome>
            <StatusScreen
                code={StatusCode.NotFound}
                lead="The URL you're looking for doesn't exist, has been moved, or was never here."
                title="This page slipped through the cracks."
            />
        </SiteChrome>
    );
}
