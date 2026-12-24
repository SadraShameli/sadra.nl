import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { CopySplitFundedSource } from '~/lib/prop-calculator/advisor/policy';

export enum RulebookSource {
    DefaultFailed = 'default-failed',
    DefaultLoading = 'default-loading',
    DefaultSessionFailed = 'default-session-failed',
    DefaultSessionPending = 'default-session-pending',
    DefaultSignedOut = 'default-signed-out',
    User = 'user',
    UserOutdated = 'user-outdated',
}

export interface RulebookSourceInputs {
    readonly hasRulebook: boolean;
    readonly hasSession: boolean;
    readonly isFailed: boolean;
    readonly isSessionFailed: boolean;
    readonly isSessionPending: boolean;
}

export interface RulebookSourceNoticeContent {
    readonly isFailure: boolean;
    readonly text: string;
}

export function copySplitFundedSourceOf(
    source: RulebookSource,
): CopySplitFundedSource {
    return isUserRulebook(source)
        ? CopySplitFundedSource.UserRulebook
        : CopySplitFundedSource.DefaultRulebook;
}

export function rulebookOwnerText(
    { t }: ToolPagesText,
    source: RulebookSource,
): string {
    return t(
        isUserRulebook(source)
            ? 'bankroll.rulebook.owner.user'
            : 'bankroll.rulebook.owner.default',
    );
}

export function rulebookSourceNotice(
    { t }: ToolPagesText,
    source: RulebookSource,
): null | RulebookSourceNoticeContent {
    switch (source) {
        case RulebookSource.DefaultFailed:
        case RulebookSource.DefaultSessionFailed:
        case RulebookSource.UserOutdated: {
            return {
                isFailure: true,
                text: t(`bankroll.rulebook.notice.${source}`),
            };
        }
        case RulebookSource.DefaultLoading:
        case RulebookSource.DefaultSessionPending: {
            return {
                isFailure: false,
                text: t(`bankroll.rulebook.notice.${source}`),
            };
        }
        case RulebookSource.DefaultSignedOut:
        case RulebookSource.User: {
            return null;
        }
    }
}

export function rulebookSourceOf(inputs: RulebookSourceInputs): RulebookSource {
    if (!inputs.hasSession) {
        if (inputs.isSessionPending)
            return RulebookSource.DefaultSessionPending;
        return inputs.isSessionFailed
            ? RulebookSource.DefaultSessionFailed
            : RulebookSource.DefaultSignedOut;
    }
    if (inputs.hasRulebook) {
        return inputs.isFailed
            ? RulebookSource.UserOutdated
            : RulebookSource.User;
    }
    return inputs.isFailed
        ? RulebookSource.DefaultFailed
        : RulebookSource.DefaultLoading;
}

function isUserRulebook(source: RulebookSource): boolean {
    return (
        source === RulebookSource.User || source === RulebookSource.UserOutdated
    );
}
