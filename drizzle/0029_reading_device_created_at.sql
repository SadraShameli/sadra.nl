DROP INDEX "reading_device_id_idx";--> statement-breakpoint
CREATE INDEX "reading_device_id_created_at_idx" ON "sadranl_reading" USING btree ("device_id","created_at");