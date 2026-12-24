import { PanelSubheading } from '~/components/PanelSubheading';
import { useText } from '~/lib/i18n/useText';

import { type ReadyAdviceViewModel } from './adviceViewModel';

export function HeadlineCard({
    view,
}: {
    readonly view: ReadyAdviceViewModel;
}) {
    const { format, t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    const { documented } = view;
    const basis =
        documented === null
            ? ''
            : engineText.t(
                  `advisor.sizing.provenance.${documented.provenance}`,
              );
    const firstRung = documented?.rungs[0];
    const basisText =
        firstRung === undefined
            ? basis
            : t('advicePanel.headline.firstRung', {
                  basis,
                  risk: format.currency(firstRung.risk, 2),
              });
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading className="first-letter:uppercase">
                {view.headline}
            </PanelSubheading>
            {documented === null ? (
                <p className="text-sm text-muted-foreground">
                    {t('advicePanel.headline.none')}
                </p>
            ) : (
                <p className="text-sm">{basisText}</p>
            )}
        </div>
    );
}
