'use client';

import { useTranslations } from 'next-intl';

import { LoginForm } from '~/app/[locale]/(auth)/login/LoginForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { cn } from '~/lib/utilities';

import { MagicLinkForm } from './MagicLinkForm';

export function SignInMethodTabs() {
    const t = useTranslations('auth');
    return (
        <Tabs
            className={cn('app-auth__sign-in-tabs', 'flex flex-col gap-3')}
            defaultValue="password"
        >
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="password">
                    {t('login.password')}
                </TabsTrigger>
                <TabsTrigger value="magic">{t('login.emailLink')}</TabsTrigger>
            </TabsList>
            <TabsContent value="password">
                <LoginForm />
            </TabsContent>
            <TabsContent value="magic">
                <MagicLinkForm />
            </TabsContent>
        </Tabs>
    );
}
