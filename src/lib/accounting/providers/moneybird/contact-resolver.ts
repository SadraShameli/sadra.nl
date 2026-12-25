import type { ContactsResource } from '~/lib/accounting/providers/moneybird/resources';

export class MoneybirdContactResolver {
    private readonly cache = new Map<string, Promise<string>>();

    constructor(private readonly contacts: ContactsResource) {}

    private async contactIdOf(companyName: string): Promise<string> {
        const existing = await this.contacts.findByCompanyName(companyName);
        const contact =
            existing ?? (await this.contacts.create({ companyName }));
        return contact.id;
    }

    async resolve(companyName: string): Promise<string> {
        const contactId =
            this.cache.get(companyName) ?? this.contactIdOf(companyName);
        this.cache.set(companyName, contactId);
        try {
            return await contactId;
        } catch (error) {
            if (this.cache.get(companyName) === contactId) {
                this.cache.delete(companyName);
            }
            throw error;
        }
    }
}
