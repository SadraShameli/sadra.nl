import { type Role } from '~/lib/auth/roles';

export interface DashboardUser {
    readonly email: string;
    readonly name: string;
    readonly role: Role;
}
