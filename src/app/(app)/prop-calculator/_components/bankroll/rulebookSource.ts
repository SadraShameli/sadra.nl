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

const DEFAULT_RULEBOOK_OWNER_TEXT = 'the default rulebook';

const RULEBOOK_SOURCE_NOTICE: Readonly<
    Record<RulebookSource, null | RulebookSourceNoticeContent>
> = {
    [RulebookSource.DefaultFailed]: {
        isFailure: true,
        text: `Your rulebook could not be loaded, so ${DEFAULT_RULEBOOK_OWNER_TEXT} is used here.`,
    },
    [RulebookSource.DefaultLoading]: {
        isFailure: false,
        text: `Loading your rulebook: ${DEFAULT_RULEBOOK_OWNER_TEXT} is used until it loads.`,
    },
    [RulebookSource.DefaultSessionFailed]: {
        isFailure: true,
        text: `Your sign-in could not be checked, so ${DEFAULT_RULEBOOK_OWNER_TEXT} is used here.`,
    },
    [RulebookSource.DefaultSessionPending]: {
        isFailure: false,
        text: `Checking your sign-in: ${DEFAULT_RULEBOOK_OWNER_TEXT} is used until it finishes.`,
    },
    [RulebookSource.DefaultSignedOut]: null,
    [RulebookSource.User]: null,
    [RulebookSource.UserOutdated]: {
        isFailure: true,
        text: 'Your rulebook could not be refreshed, so the version loaded earlier is used here.',
    },
};

export function copySplitFundedSourceOf(
    source: RulebookSource,
): CopySplitFundedSource {
    return isUserRulebook(source)
        ? CopySplitFundedSource.UserRulebook
        : CopySplitFundedSource.DefaultRulebook;
}

export function rulebookOwnerText(source: RulebookSource): string {
    return isUserRulebook(source)
        ? 'your rulebook'
        : DEFAULT_RULEBOOK_OWNER_TEXT;
}

export function rulebookSourceNotice(
    source: RulebookSource,
): null | RulebookSourceNoticeContent {
    return RULEBOOK_SOURCE_NOTICE[source];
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
