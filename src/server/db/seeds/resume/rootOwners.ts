import { and, eq, or } from 'drizzle-orm';

import { ROLE } from '~/lib/auth/roles';
import { type ResumeLocale } from '~/lib/schemas/resume';
import { db, type resumeCoverLetter, type resumeCv, user } from '~/server/db';

interface SeedVersion {
    readonly locale: ResumeLocale;
    readonly title: string;
}

export async function seedForRootOwners<Version extends SeedVersion>(
    table: typeof resumeCoverLetter | typeof resumeCv,
    groups: readonly (readonly Version[])[],
    insert: (
        version: Version,
        translationGroupId: string,
        userId: string,
    ) => Promise<void>,
): Promise<void> {
    const ownerIds = await rootOwnerIds();
    for (const userId of ownerIds) {
        for (const versions of groups) {
            await seedTranslations(
                table,
                userId,
                versions,
                (version, translationGroupId) =>
                    insert(version, translationGroupId, userId),
            );
        }
    }
}

export async function seedTranslations<Version extends SeedVersion>(
    table: typeof resumeCoverLetter | typeof resumeCv,
    userId: string,
    versions: readonly Version[],
    insert: (version: Version, translationGroupId: string) => Promise<void>,
): Promise<void> {
    const anyVersion = or(
        ...versions.map((version) => versionMatch(table, version)),
    );
    const stored = await db
        .select({
            locale: table.locale,
            title: table.title,
            translationGroupId: table.translationGroupId,
        })
        .from(table)
        .where(and(eq(table.userId, userId), anyVersion));
    const storedGroupId = stored[0]?.translationGroupId;
    const translationGroupId = storedGroupId ?? crypto.randomUUID();
    const groupLocales =
        storedGroupId === undefined
            ? new Set<ResumeLocale>()
            : await localesInGroup(table, userId, storedGroupId);
    for (const version of versions) {
        if (!groupLocales.has(version.locale)) {
            await insert(version, translationGroupId);
        }
    }
}

async function localesInGroup(
    table: typeof resumeCoverLetter | typeof resumeCv,
    userId: string,
    translationGroupId: string,
): Promise<Set<ResumeLocale>> {
    const rows = await db
        .select({ locale: table.locale })
        .from(table)
        .where(
            and(
                eq(table.userId, userId),
                eq(table.translationGroupId, translationGroupId),
            ),
        );
    return new Set(rows.map(({ locale }) => locale));
}

async function rootOwnerIds(): Promise<string[]> {
    const owners = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.role, ROLE.ROOT));
    return owners.map((owner) => owner.id);
}

function versionMatch(
    table: typeof resumeCoverLetter | typeof resumeCv,
    { locale, title }: SeedVersion,
) {
    return and(eq(table.title, title), eq(table.locale, locale));
}
