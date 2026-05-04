DROP TABLE `summary`;--> statement-breakpoint
ALTER TABLE `education` ADD `user_id` text NOT NULL REFERENCES user(id);--> statement-breakpoint
CREATE INDEX `education_userId_idx` ON `education` (`user_id`);--> statement-breakpoint
ALTER TABLE `experience` ADD `user_id` text NOT NULL REFERENCES user(id);--> statement-breakpoint
CREATE INDEX `experience_userId_idx` ON `experience` (`user_id`);--> statement-breakpoint
ALTER TABLE `headline` ADD `user_id` text NOT NULL REFERENCES user(id);--> statement-breakpoint
CREATE INDEX `headline_userId_idx` ON `headline` (`user_id`);--> statement-breakpoint
ALTER TABLE `projects` ADD `user_id` text NOT NULL REFERENCES user(id);--> statement-breakpoint
CREATE INDEX `projects_userId_idx` ON `projects` (`user_id`);