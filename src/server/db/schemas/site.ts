import { sql } from 'drizzle-orm';
import {
    index,
    jsonb,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';

import type { CvDocument } from '~/lib/schemas/resume';
import type { RichTextDocument } from '~/lib/schemas/richText';

import { type Locale } from '~/lib/i18n/Locale';

import { user } from './auth';
import { createTable } from './main';

export const resumeCoverLetter = createTable(
    'resume_cover_letter',
    {
        body: jsonb('body').$type<RichTextDocument>().notNull(),
        company: text('company'),
        createdAt: timestamp('created_at', { withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        id: uuid('id').primaryKey().defaultRandom(),
        locale: text('locale').$type<Locale>().notNull(),
        title: text('title').notNull(),
        translationGroupId: uuid('translation_group_id')
            .notNull()
            .defaultRandom(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
    },
    (t) => [
        index('resume_cover_letter_user_id_idx').on(t.userId),
        uniqueIndex('resume_cover_letter_translation_locale_idx').on(
            t.translationGroupId,
            t.locale,
        ),
    ],
);

export const resumeCv = createTable(
    'resume_cv',
    {
        createdAt: timestamp('created_at', { withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        document: jsonb('document').$type<CvDocument>().notNull(),
        id: uuid('id').primaryKey().defaultRandom(),
        locale: text('locale').$type<Locale>().notNull(),
        title: text('title').notNull(),
        translationGroupId: uuid('translation_group_id')
            .notNull()
            .defaultRandom(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
    },
    (t) => [
        index('resume_cv_user_id_idx').on(t.userId),
        uniqueIndex('resume_cv_translation_locale_idx').on(
            t.translationGroupId,
            t.locale,
        ),
    ],
);
