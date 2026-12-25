import { useCallback, useState } from 'react';

import { errorMessage } from '~/lib/errorMessage';
import {
    propRejectionOf,
    PropStoredRecordRejection,
} from '~/lib/schemas/propAccountOutputs';

interface SaveFailure {
    readonly clear: () => void;
    readonly message: null | string;
    readonly report: (error: unknown) => void;
}

export function useSaveFailure(
    onStoredRecordFailure: (error: unknown) => void,
): SaveFailure {
    const [message, setMessage] = useState<null | string>(null);
    const clear = useCallback(() => {
        setMessage(null);
    }, []);
    const report = useCallback(
        (error: unknown) => {
            if (
                propRejectionOf(error)?.reason ===
                PropStoredRecordRejection.InvalidStoredRecord
            ) {
                onStoredRecordFailure(error);
                return;
            }
            setMessage(errorMessage(error));
        },
        [onStoredRecordFailure],
    );
    return { clear, message, report };
}
