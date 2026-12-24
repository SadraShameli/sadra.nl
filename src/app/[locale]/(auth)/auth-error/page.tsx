import { type Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { type ReactNode, Suspense } from 'react';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { Letter, LetterState } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { authErrorSearchSchema, isExpiredLinkError } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

import { authErrorMessage } from './authErrorMessage';
import { RefusedPadlock } from './RefusedPadlock';

const LEGACY_LINK_ERROR = 'Verification';

type AuthErrorPageProperties = Pick<
    PageProps<'/[locale]/auth-error'>,
    'searchParams'
>;

interface Problem {
    readonly link: EmailLink | null;
    readonly message: string;
}

interface ProblemProperties {
    readonly problem: Promise<Problem>;
}

export default function AuthErrorPage({
    searchParams,
}: AuthErrorPageProperties) {
    const t = useTranslations('auth.authError');
    const problem = readProblem(searchParams);
    return (
        <AuthCard
            footer={
                <Suspense fallback={null}>
                    <ProblemFooter problem={problem} />
                </Suspense>
            }
            heading="authError"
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
                        message={t('unknown')}
                    />
                }
            >
                <ProblemBody problem={problem} />
            </Suspense>
        </AuthCard>
    );
}

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await serverText('auth.authError');
    return { title: t('title') };
}

function BackToSignIn(properties: object) {
    const t = useTranslations('auth');
    return (
        <AuthLink {...properties} href={routes.auth.login}>
            {t('backToSignIn')}
        </AuthLink>
    );
}

function NewLinkAction({ link, ...properties }: { readonly link: EmailLink }) {
    const t = useTranslations('auth');
    const label = t('requestNewLink');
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
    const text = await serverText('auth.authError');
    const { error, link } = authErrorSearchSchema.parse(await searchParams);
    return error === LEGACY_LINK_ERROR || isExpiredLinkError(error)
        ? { link, message: text.t(`expiredLink.${link}`) }
        : { link: null, message: authErrorMessage(text, error) };
}
