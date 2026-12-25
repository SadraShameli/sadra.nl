import { type SetupChecklistCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { SetupChecklistCompact } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/SetupChecklistCard';
import { Card, CardContent } from '~/components/ui/card';

export default function HubSetup({
    model,
}: {
    readonly model: SetupChecklistCardModel;
}) {
    return (
        <Card>
            <CardContent>
                <SetupChecklistCompact model={model} />
            </CardContent>
        </Card>
    );
}
