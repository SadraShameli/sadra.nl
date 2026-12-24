import { InfoNote } from '~/components/InfoNote';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { useText } from '~/lib/i18n/useText';

import { type RulebookSource, rulebookSourceNotice } from './rulebookSource';

interface RulebookSourceNoticeProperties {
    source: RulebookSource;
}

export function RulebookSourceNotice({
    source,
}: RulebookSourceNoticeProperties) {
    const notice = rulebookSourceNotice(useText('propToolPages'), source);
    if (notice === null) return null;
    return notice.isFailure ? (
        <Alert variant="destructive">
            <AlertDescription>{notice.text}</AlertDescription>
        </Alert>
    ) : (
        <InfoNote role="status">{notice.text}</InfoNote>
    );
}
