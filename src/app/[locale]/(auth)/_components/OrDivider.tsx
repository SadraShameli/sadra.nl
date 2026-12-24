import { useTranslations } from 'next-intl';

export function OrDivider() {
    const t = useTranslations('auth.oauth');
    return (
        <div className="app-auth__or">
            <span>{t('or')}</span>
        </div>
    );
}
