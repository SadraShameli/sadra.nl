import { type ToolPagesText } from '~/app/[locale]/(app)/prop-calculator/_components/ToolPagesText';
import { CopySplitFundedSource } from '~/lib/prop-calculator/advisor/policy';

export enum RulebookSource {
    DefaultFailed = 'default-failed',
    DefaultLoading = 'default-loading',
    DefaultSessionFailed = 'default-session-failed',
    DefaultSessionPending = 'default-session-pending',
    DefaultSignedOut = 'default-signed-out',
    User = 'user',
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
    return source === RulebookSource.User
        ? CopySplitFundedSource.UserRulebook
        : CopySplitFundedSource.DefaultRulebook;
}

export function rulebookOwnerText(
    { t }: ToolPagesText,
    source: RulebookSource,
): string {
    return t(
        source === RulebookSource.User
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
        case RulebookSource.DefaultSessionFailed: {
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
    if (inputs.hasRulebook) return RulebookSource.User;
    return inputs.isFailed
        ? RulebookSource.DefaultFailed
        : RulebookSource.DefaultLoading;
}
