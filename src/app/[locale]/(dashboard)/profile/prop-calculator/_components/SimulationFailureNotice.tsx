import { Alert, AlertDescription } from '~/components/ui/alert';
import { useErrorText } from '~/lib/i18n/useText';

interface SimulationFailureNoticeProperties {
    message: null | string;
}

export function SimulationFailureNotice({
    message,
}: SimulationFailureNoticeProperties) {
    const writeError = useErrorText();
    if (message === null) return null;
    return (
        <Alert
            className="app-prop-calculator__simulation-failure"
            variant="destructive"
        >
            <AlertDescription>{writeError(message)}</AlertDescription>
        </Alert>
    );
}
