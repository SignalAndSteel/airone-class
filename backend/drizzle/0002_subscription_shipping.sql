ALTER TABLE "subscriptions" ADD COLUMN "shipping_name" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "shipping_address" jsonb;