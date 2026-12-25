const KEPT_TOGETHER = /(\S*\p{L}-\p{L}\S*|\d+ \p{L}+)/u;

export function UnbrokenText({ text }: { readonly text: string }) {
    return text.split(KEPT_TOGETHER).map((part, index) =>
        KEPT_TOGETHER.test(part) ? (
            <span className="whitespace-nowrap" key={index}>
                {part}
            </span>
        ) : (
            part
        ),
    );
}
