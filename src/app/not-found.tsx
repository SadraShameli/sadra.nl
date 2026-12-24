import { SiteChrome } from '~/app/(app)/_components/SiteChrome';
import { Compass } from '~/components/objects';
import { StatusCode, StatusScreen } from '~/components/StatusScreen';

export default function NotFound() {
    return (
        <SiteChrome>
            <StatusScreen
                code={StatusCode.NotFound}
                heading={{ before: 'Page', emphasis: 'not found.' }}
                lead="This address doesn't exist, or the page has moved. Check the address, or go back to the home page."
                object={<Compass />}
            />
        </SiteChrome>
    );
}
