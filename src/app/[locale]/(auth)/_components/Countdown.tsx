import { useTranslations } from 'next-intl';

export function Countdown({ seconds }: { readonly seconds: number }) {
    const t = useTranslations('auth');
    const text = [Math.floor(seconds / 60), seconds % 60]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
    return (
        <time
            aria-label={t('countdown', { time: text })}
            className="app-auth__countdown"
            dateTime={`PT${seconds}S`}
            role="timer"
        >
            {Array.from(text, (digit, index) => (
                <span key={`${index}${digit}`}>{digit}</span>
            ))}
        </time>
    );
}
