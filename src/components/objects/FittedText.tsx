import { fitText } from './fitText';

export const EXAMPLE_EMAIL = 'you@example.com';

interface FittedTextProps {
    readonly className?: string;
    readonly fontSize: number;
    readonly placeholder: string;
    readonly text: string | undefined;
    readonly width: number;
    readonly x: number;
    readonly y: number;
}

export function FittedText({
    className,
    fontSize,
    placeholder,
    text = '',
    width,
    x,
    y,
}: FittedTextProps) {
    const shown = text.trim() === '' ? placeholder : text.trim();
    return (
        <text className={className} fontSize={fontSize} x={x} y={y}>
            {fitText(shown, { fontSize, width })}
        </text>
    );
}
