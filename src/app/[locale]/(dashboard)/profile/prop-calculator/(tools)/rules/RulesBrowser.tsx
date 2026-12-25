'use client';

import { useSearchParams } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';

import { shareLinkForQuery } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/shareLink';
import ShareLinkButton from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ShareLinkButton';
import { ToolId } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/toolCatalog';
import { ToolPageHeading } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading';
import { useIsPagePending } from '~/components/PendingPage';
import { Field, FieldLabel } from '~/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useRouter } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { type FirmId } from '~/lib/prop-calculator';

import { type FirmRules, PlanRulesCard } from './PlanRulesCard';
import { RulesUrlParameter } from './RulesUrlParameter';

const FIRM_FIELD_ID = 'rules-firm';

interface RulesBrowserProperties {
    readonly defaultFirmId: FirmId;
    readonly firms: readonly FirmRules[];
}

export function RulesBrowser(properties: RulesBrowserProperties) {
    return useIsPagePending() ? (
        <ShownFirm {...properties} requested={null} />
    ) : (
        <UrlRulesBrowser {...properties} />
    );
}

function ShownFirm({
    defaultFirmId,
    firms,
    onFirmChange,
    requested,
}: RulesBrowserProperties & {
    readonly onFirmChange?: (firmId: string) => void;
    readonly requested: null | string;
}) {
    const { t } = useText('propToolPages.rules');
    const firm =
        firms.find(({ id }) => id === requested) ??
        firms.find(({ id }) => id === defaultFirmId);
    if (firm === undefined) {
        throw new Error(`the default firm ${defaultFirmId} has no rules`);
    }
    return (
        <>
            <ToolPageHeading
                extraAction={
                    <ShareLinkButton
                        buildLink={(origin, pathname) =>
                            shareLinkForQuery(
                                origin,
                                pathname,
                                `${RulesUrlParameter.Firm}=${firm.id}`,
                            )
                        }
                    />
                }
                toolId={ToolId.Rules}
            />
            <div className="app-prop-calculator__rules flex flex-col gap-6">
                <Field className="max-w-72 min-w-0">
                    <FieldLabel htmlFor={FIRM_FIELD_ID}>{t('firm')}</FieldLabel>
                    <Select onValueChange={onFirmChange} value={firm.id}>
                        <SelectTrigger id={FIRM_FIELD_ID}>
                            <SelectValue>{firm.name}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {firms.map(({ id, name }) => (
                                <SelectItem key={id} value={id}>
                                    {name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <PlanRulesCard firm={firm} key={firm.id} />
            </div>
        </>
    );
}

function UrlRulesBrowser(properties: RulesBrowserProperties) {
    const router = useRouter();
    const searchParameters = useSearchParams();
    const [requested, setRequested] = useOptimistic(
        searchParameters.get(RulesUrlParameter.Firm),
    );
    return (
        <ShownFirm
            {...properties}
            onFirmChange={(firmId) => {
                startTransition(() => {
                    setRequested(firmId);
                    const query = new URLSearchParams(
                        searchParameters.toString(),
                    );
                    query.set(RulesUrlParameter.Firm, firmId);
                    router.replace(`?${query.toString()}`, { scroll: false });
                });
            }}
            requested={requested}
        />
    );
}
