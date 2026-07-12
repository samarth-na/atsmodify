-- Final SQLite schema for atsmodify
-- Generated from drizzle/0000_cheerful_may_parker.sql through 0003_odd_doctor_octopus.sql

CREATE TABLE `user` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `email` text NOT NULL,
  `email_verified` integer DEFAULT false NOT NULL,
  `image` text,
  `created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
  `updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
ALTER TABLE `user` ADD `summary` text;
--> statement-breakpoint
ALTER TABLE `user` ADD `location` text;
--> statement-breakpoint
ALTER TABLE `user` ADD `phone_number` text;
--> statement-breakpoint
CREATE UNIQUE INDEX `user_email_unique` ON `user` (`email`);

CREATE TABLE `session` (
  `id` text PRIMARY KEY NOT NULL,
  `expires_at` integer NOT NULL,
  `token` text NOT NULL,
  `created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
  `updated_at` integer NOT NULL,
  `ip_address` text,
  `user_agent` text,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE UNIQUE INDEX `session_token_unique` ON `session` (`token`);
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);

CREATE TABLE `account` (
  `id` text PRIMARY KEY NOT NULL,
  `account_id` text NOT NULL,
  `provider_id` text NOT NULL,
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
  `access_token` text,
  `refresh_token` text,
  `id_token` text,
  `access_token_expires_at` integer,
  `refresh_token_expires_at` integer,
  `scope` text,
  `password` text,
  `created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
  `updated_at` integer NOT NULL
);
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);

CREATE TABLE `verification` (
  `id` text PRIMARY KEY NOT NULL,
  `identifier` text NOT NULL,
  `value` text NOT NULL,
  `expires_at` integer NOT NULL,
  `created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
  `updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);

CREATE TABLE `skill` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL
);
CREATE UNIQUE INDEX `skill_name_unique` ON `skill` (`name`);

CREATE TABLE `user_skill` (
  `user_id` text NOT NULL REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
  `skill_id` text NOT NULL REFERENCES `skill`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE INDEX `user_skill_pk_idx` ON `user_skill` (`user_id`, `skill_id`);

CREATE TABLE `experience` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `description` text
);
--> statement-breakpoint
ALTER TABLE `experience` ADD `user_id` text NOT NULL REFERENCES user(id);
CREATE INDEX `experience_userId_idx` ON `experience` (`user_id`);

CREATE TABLE `education` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `description` text
);
--> statement-breakpoint
ALTER TABLE `education` ADD `user_id` text NOT NULL REFERENCES user(id);
CREATE INDEX `education_userId_idx` ON `education` (`user_id`);

CREATE TABLE `headline` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `description` text
);
--> statement-breakpoint
ALTER TABLE `headline` ADD `user_id` text NOT NULL REFERENCES user(id);
CREATE INDEX `headline_userId_idx` ON `headline` (`user_id`);

CREATE TABLE `projects` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `description` text
);
--> statement-breakpoint
ALTER TABLE `projects` ADD `user_id` text NOT NULL REFERENCES user(id);
CREATE INDEX `projects_userId_idx` ON `projects` (`user_id`);

DROP TABLE `summary`;
