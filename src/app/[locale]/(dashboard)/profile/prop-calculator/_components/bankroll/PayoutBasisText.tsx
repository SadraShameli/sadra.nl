import { SampledSentence } from '~/components/SampledText';
import { useText } from '~/lib/i18n/useText';

import {
    type PayoutBasis,
    payoutBasisText,
    RulebookSource,
} from './rulebookSource';

export function PayoutBasisText({
    basis,
    isRulebookLoading,
}: {
    readonly basis: PayoutBasis;
    readonly isRulebookLoading: boolean;
}) {
    const text = useText('propToolPages');
    return isRulebookLoading ? (
        <SampledSentence
            write={(sampled) =>
                payoutBasisText(
                    text,
                    { ...basis, source: RulebookSource.User },
                    sampled,
                )
            }
        />
    ) : (
        payoutBasisText(text, basis)
    );
}
