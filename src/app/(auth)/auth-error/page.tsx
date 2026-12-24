import { type Metadata } from 'next';
import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';

import { AuthCard } from '~/app/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/(auth)/_components/AuthLink';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { authErrorSearchSchema, isExpiredLinkError } from '~/lib/schemas/url';
import { type EmphasisHeading } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

import { authErrorMessage } from './authErrorMessage';
import { RefusedPadlock } from './RefusedPadlock';

const HEADING: EmphasisHeading = { before: 'Sign-in', emphasis: 'problem.' };

const UNKNOWN_PROBLEM_TEXT = 'The sign-in did not work. Go back and try again.';
const LEGACY_LINK_ERROR = 'Verification';

const LINK_NAME: Readonly<Record<EmailLink, string>> = {
    [EmailLink.AccountDeletion]: 'account deletion link',
    [EmailLink.EmailChange]: 'email change link',
    [EmailLink.PasswordReset]: 'reset link',
    [EmailLink.SignIn]: 'sign-in link',
    [EmailLink.Verification]: 'verification link',
};

type AuthErrorPageProperties = Pick<PageProps<'/auth-error'>, 'searchParams'>;

interface Problem {
    readonly link: EmailLink | null;
    readonly message: string;
}

interface ProblemProperties {
    readonly problem: Promise<Problem>;
}

export const metadata: Metadata = { title: 'Sign-in problem' };

export default function AuthErrorPage({
    searchParams,
}: AuthErrorPageProperties) {
    const problem = readProblem(searchParams);
    return (
        <AuthCard
            footer={
                <Suspense fallback={null}>
                    <ProblemFooter problem={problem} />
                </Suspense>
            }
            heading={HEADING}
            object={
                <Suspense fallback={null}>
                    <ProblemObject problem={problem} />
                </Suspense>
            }
        >
            <Suspense
                fallback={
                    <ProblemText
                        action={<BackToSignIn />}
                        message={UNKNOWN_PROBLEM_TEXT}
                    />
                }
            >
                <ProblemBody problem={problem} />
            </Suspense>
        </AuthCard>
    );
}

function BackToSignIn(properties: object) {
    return (
        <AuthLink {...properties} href={routes.auth.login}>
            Back to sign in
        </AuthLink>
    );
}

function NewLinkAction({ link, ...properties }: { readonly link: EmailLink }) {
    const label = 'Request a new link';
    switch (link) {
        case EmailLink.AccountDeletion:
        case EmailLink.EmailChange: {
            return (
                <Link {...properties} href={routes.profile.account}>
                    {label}
                </Link>
            );
        }
        case EmailLink.PasswordReset: {
            return (
                <AuthLink {...properties} href={routes.auth.forgotPassword}>
                    {label}
                </AuthLink>
            );
        }
        case EmailLink.SignIn: {
            return (
                <AuthLink {...properties} href={routes.auth.emailLink}>
                    {label}
                </AuthLink>
            );
        }
        case EmailLink.Verification: {
            return (
                <AuthLink
                    {...properties}
                    href={routes.auth.verifyRequest}
                    parameters={{ link }}
                >
                    {label}
                </AuthLink>
            );
        }
    }
}

async function ProblemBody({ problem }: ProblemProperties) {
    const { link, message } = await problem;
    return (
        <ProblemText
            action={
                link === null ? <BackToSignIn /> : <NewLinkAction link={link} />
            }
            message={message}
        />
    );
}

async function ProblemFooter({ problem }: ProblemProperties) {
    const { link } = await problem;
    return link === null ? null : <BackToSignIn />;
}

async function ProblemObject({ problem }: ProblemProperties) {
    const { link } = await problem;
    return link === null ? (
        <RefusedPadlock />
    ) : (
        <Letter state={LetterState.Broken} />
    );
}

function ProblemText({
    action,
    message,
}: {
    readonly action: ReactNode;
    readonly message: string;
}) {
    return (
        <>
            <p className="object-card__lead" role="alert">
                {message}
            </p>
            <Button asChild>{action}</Button>
        </>
    );
}

async function readProblem(
    searchParams: AuthErrorPageProperties['searchParams'],
): Promise<Problem> {
    const { error, link } = authErrorSearchSchema.parse(await searchParams);
    return error === LEGACY_LINK_ERROR || isExpiredLinkError(error)
        ? {
              link,
              message: `This ${LINK_NAME[link]} has expired or already been used. Request a new one.`,
          }
        : { link: null, message: authErrorMessage(error) };
}
