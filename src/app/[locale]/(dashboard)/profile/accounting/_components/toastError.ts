import { toast } from 'sonner';

export function toastError(error: { message: string }): void {
    toast.error(error.message);
}
