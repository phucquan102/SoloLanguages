CREATE TABLE "account_moderation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"admin_id" text,
	"action" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "account_moderation_action" CHECK ("account_moderation"."action" in ('suspend', 'restore'))
);
--> statement-breakpoint
CREATE TABLE "feedback_messages" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "feedback_messages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"user_id" text NOT NULL,
	"author" text NOT NULL,
	"client_id" uuid NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "feedback_messages_retry_key" UNIQUE("user_id","author","client_id"),
	CONSTRAINT "feedback_messages_author" CHECK ("feedback_messages"."author" in ('learner', 'admin')),
	CONSTRAINT "feedback_messages_length" CHECK (char_length("feedback_messages"."body") between 1 and 2000)
);
--> statement-breakpoint
CREATE TABLE "feedback_threads" (
	"user_id" text PRIMARY KEY NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"last_author" text NOT NULL,
	CONSTRAINT "feedback_threads_author" CHECK ("feedback_threads"."last_author" in ('learner', 'admin'))
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "suspended_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "account_moderation" ADD CONSTRAINT "account_moderation_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_moderation" ADD CONSTRAINT "account_moderation_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback_messages" ADD CONSTRAINT "feedback_messages_user_id_feedback_threads_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."feedback_threads"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback_threads" ADD CONSTRAINT "feedback_threads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_moderation_user_idx" ON "account_moderation" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "feedback_messages_history_idx" ON "feedback_messages" USING btree ("user_id","id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "feedback_messages_recent_idx" ON "feedback_messages" USING btree ("user_id","author","created_at");--> statement-breakpoint
CREATE INDEX "feedback_threads_recent_idx" ON "feedback_threads" USING btree ("updated_at" DESC NULLS LAST,"user_id" DESC NULLS LAST);