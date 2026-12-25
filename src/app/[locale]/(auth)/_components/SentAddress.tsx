const TAIL_LENGTH = 16;

export function SentAddress({ email }: { readonly email: string }) {
    return (
        <span className="app-auth__address">
            <span>{email.slice(0, -TAIL_LENGTH)}</span>
            <span>{email.slice(-TAIL_LENGTH)}</span>
        </span>
    );
}
