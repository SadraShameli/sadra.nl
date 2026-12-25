import { type SetupChecklistCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { SetupChecklistCompact } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/SetupChecklistCard';

export default function HubSetup({
    model,
}: {
    readonly model: SetupChecklistCardModel;
}) {
    return <SetupChecklistCompact model={model} />;
}
