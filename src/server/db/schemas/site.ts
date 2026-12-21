import { sql } from 'drizzle-orm';
import {
    index,
    integer,
    jsonb,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';

import type { CvDocument, ResumeLocale } from '~/lib/schemas/resume';
import type { RichTextDocument } from '~/lib/schemas/richText';

import { user } from './auth';
import { createTable } from './main';

export const siteShowcase = createTable('site_showcase', {
    averageRHundredths: integer('average_r_hundredths').notNull(),
    todayProfitAndLossCents: integer('profit_and_loss_cents').notNull(),
    totalPayoutCents: integer('total_profit_and_loss_cents')
        .notNull()
        .default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true })
        .default(sql`CURRENT_TIMESTAMP`)
        .notNull(),
    userId: text('user_id')
        .primaryKey()
        .references(() => user.id, { onDelete: 'cascade' }),
    winRatePercent: integer('win_rate_percent').notNull(),
});

export const resumeCoverLetter = createTable(
    'resume_cover_letter',
    {
        body: jsonb('body').$type<RichTextDocument>().notNull(),
        company: text('company'),
        createdAt: timestamp('created_at', { withTimezone: true })
            .default(sql`CURRENT_TIMESTAMP`)
            .notNull(),
        id: uuid('id').primaryKey().defaultRandom(),
        locale: text('locale').$type<ResumeLocale>().notNull(),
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
        locale: text('locale').$type<ResumeLocale>().notNull(),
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
