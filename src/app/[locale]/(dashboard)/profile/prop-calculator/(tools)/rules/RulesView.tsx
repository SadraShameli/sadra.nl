import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { serverText } from '~/lib/i18n/serverText';
import { ALL_FIRMS } from '~/lib/prop-calculator';
import { firmDataProvenance } from '~/lib/prop-calculator/describe';

import { firmSite } from './firmSites';
import { planRulesTable } from './planRulesTable';
import { RulesBrowser } from './RulesBrowser';

export async function RulesView() {
    const engineText = await serverText('propEngine');
    const pagesText = await serverText('propToolPages');
    return (
        <>
            <ToolPageHeading toolId={ToolId.Rules} />
            <RulesBrowser
                defaultFirmId={defaultCalculatorState().firm.id}
                firms={ALL_FIRMS.map((firm) => {
                    const { openItems, verifiedOn } = firmDataProvenance(
                        firm.id,
                    );
                    return {
                        checkedOn: verifiedOn,
                        id: firm.id,
                        name: firm.displayName,
                        openItems: openItems.map((item) =>
                            engineText.t(`describe.firmOpenItem.${item}`),
                        ),
                        table: planRulesTable(engineText, pagesText, firm),
                        url: firmSite(firm.id),
                    };
                })}
            />
        </>
    );
}
