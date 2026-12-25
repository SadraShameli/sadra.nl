import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { CopySplitFundedSource } from '~/lib/prop-calculator/advisor/policy';

export enum RulebookOwner {
    Standard = 'standard',
    User = 'user',
}

export enum RulebookSource {
    DefaultFailed = 'default-failed',
    DefaultLoading = 'default-loading',
    DefaultSessionFailed = 'default-session-failed',
    DefaultSessionPending = 'default-session-pending',
    DefaultSignedOut = 'default-signed-out',
    User = 'user',
    UserOutdated = 'user-outdated',
}

export interface PayoutBasis {
    readonly cushion: number;
    readonly isEntered: boolean;
    readonly payout: number;
    readonly source: RulebookSource;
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

export function isRulebookLoading(source: RulebookSource): boolean {
    return (
        source === RulebookSource.DefaultLoading ||
        source === RulebookSource.DefaultSessionPending
    );
}

export function payoutBasisText(
    text: ToolPagesText,
    { cushion, isEntered, payout, source }: PayoutBasis,
    marked: (figure: string) => string = (figure) => figure,
): string {
    const { format, t } = text;
    const cushionText = format.wholeOrCentsCurrency(cushion);
    const payoutText = format.wholeOrCentsCurrency(payout);
    const owner = isEntered
        ? t('bankroll.rulebook.owner.inputs')
        : rulebookOwnerText(text, source);
    return t('bankroll.rulebook.payoutBasis', {
        cushion: marked(cushionText),
        owner: marked(owner),
        payout: marked(payoutText),
    });
}

export function rulebookOwnerOf(source: RulebookSource): RulebookOwner {
    switch (source) {
        case RulebookSource.DefaultFailed:
        case RulebookSource.DefaultSessionFailed:
        case RulebookSource.DefaultSignedOut: {
            return RulebookOwner.Standard;
        }
        case RulebookSource.DefaultLoading:
        case RulebookSource.DefaultSessionPending:
        case RulebookSource.User:
        case RulebookSource.UserOutdated: {
            return RulebookOwner.User;
        }
    }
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
