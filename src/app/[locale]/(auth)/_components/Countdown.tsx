import { useTranslations } from 'next-intl';

export function Countdown({ seconds }: { readonly seconds: number }) {
    const t = useTranslations('auth');
    const text = [Math.floor(seconds / 60), seconds % 60]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
    return (
        <p className="app-auth__countdown">
            <span aria-hidden>{t('expiresIn')}</span>
            <time
                aria-label={t('countdown', { time: text })}
                dateTime={`PT${seconds}S`}
                role="timer"
            >
                {Array.from(text, (digit, index) => (
                    <span key={`${index}${digit}`}>{digit}</span>
                ))}
            </time>
        </p>
    );
}
