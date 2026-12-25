import { type Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { AuthCard } from '~/app/[locale]/(auth)/_components/AuthCard';
import { AuthLink } from '~/app/[locale]/(auth)/_components/AuthLink';
import { BackToLogin } from '~/app/[locale]/(auth)/_components/BackToLogin';
import { Letter, LetterState, PowerSwitch } from '~/components/objects';
import { Button } from '~/components/ui/button';
import { EmailLink } from '~/lib/auth/EmailLink';
import { Link } from '~/lib/i18n/navigation';
import { serverText } from '~/lib/i18n/serverText';
import { authErrorSearchSchema, isExpiredLinkError } from '~/lib/schemas/url';
import { routes } from '~/lib/site/routes';

import { authErrorMessage } from './authErrorMessage';

const LEGACY_LINK_ERROR = 'Verification';

type AuthErrorPageProperties = Pick<
    PageProps<'/[locale]/auth-error'>,
    'searchParams'
>;

interface Problem {
    readonly link: EmailLink | null;
    readonly message: string;
}

export default function AuthErrorPage({
    searchParams,
}: AuthErrorPageProperties) {
    const t = useTranslations('auth.authError');
    return (
        <Suspense
            fallback={
                <LoginProblem problem={{ link: null, message: t('unknown') }} />
            }
        >
            <ReadProblem problem={readProblem(searchParams)} />
        </Suspense>
    );
}

export async function generateMetadata({
    searchParams,
}: AuthErrorPageProperties): Promise<Metadata> {
    const { t } = await serverText('auth.authError');
    const { link } = await readProblem(searchParams);
    return { title: t(link === null ? 'title' : 'expiredTitle') };
}

function ExpiredLink({
    link,
    message,
}: {
    readonly link: EmailLink;
    readonly message: string;
}) {
    return (
        <AuthCard
            footer={<BackToLogin />}
            heading="linkExpired"
            object={<Letter state={LetterState.Broken} />}
        >
            <ProblemText message={message} />
            <Button asChild>
                <NewLinkAction link={link} />
            </Button>
        </AuthCard>
    );
}

function LoginProblem({ problem }: { readonly problem: Problem }) {
    const t = useTranslations('auth.authError');
    const { link, message } = problem;
    return link === null ? (
        <AuthCard
            footer={t.rich('contact', {
                link: (chunks) => <Link href={routes.contact}>{chunks}</Link>,
            })}
            heading="authError"
            object={<PowerSwitch isPowered={false} />}
        >
            <ProblemText message={message} />
            <Button asChild>
                <BackToLogin />
            </Button>
        </AuthCard>
    ) : (
        <ExpiredLink link={link} message={message} />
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

function ProblemText({ message }: { readonly message: string }) {
    return (
        <p className="object-card__lead" role="alert">
            {message}
        </p>
    );
}

async function ReadProblem({
    problem,
}: {
    readonly problem: Promise<Problem>;
}) {
    return <LoginProblem problem={await problem} />;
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
