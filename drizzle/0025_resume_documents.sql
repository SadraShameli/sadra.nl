CREATE TABLE "sadranl_resume_cover_letter" (
	"body" jsonb NOT NULL,
	"company" text,
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" text NOT NULL,
	"title" text NOT NULL,
	"translation_group_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sadranl_resume_cv" (
	"created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"document" jsonb NOT NULL,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" text NOT NULL,
	"title" text NOT NULL,
	"translation_group_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sadranl_resume_cover_letter" ADD CONSTRAINT "sadranl_resume_cover_letter_user_id_sadranl_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."sadranl_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sadranl_resume_cv" ADD CONSTRAINT "sadranl_resume_cv_user_id_sadranl_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."sadranl_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "resume_cover_letter_user_id_idx" ON "sadranl_resume_cover_letter" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "resume_cover_letter_translation_locale_idx" ON "sadranl_resume_cover_letter" USING btree ("translation_group_id","locale");--> statement-breakpoint
CREATE INDEX "resume_cv_user_id_idx" ON "sadranl_resume_cv" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "resume_cv_translation_locale_idx" ON "sadranl_resume_cv" USING btree ("translation_group_id","locale");