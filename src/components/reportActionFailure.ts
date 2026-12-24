import { unstable_rethrow } from 'next/navigation';
import { toast } from 'sonner';

export function reportActionFailure(error: unknown, message: string): void {
    unstable_rethrow(error);
    toast.error(message);
}
