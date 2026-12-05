CREATE TABLE `review_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`review_id` varchar(36) NOT NULL,
	`reviewed_on` date NOT NULL,
	`correct` int NOT NULL,
	`total` int NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `review_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `topic_review` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`plan_id` varchar(36) NOT NULL,
	`plan_topic_id` int NOT NULL,
	`topic_id` varchar(120) NOT NULL,
	`step` int NOT NULL DEFAULT 0,
	`due_date` date NOT NULL,
	`status` enum('aktif','kalici') NOT NULL DEFAULT 'aktif',
	`review_count` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `topic_review_id` PRIMARY KEY(`id`),
	CONSTRAINT `topic_review_plan_topic` UNIQUE(`plan_topic_id`)
);
--> statement-breakpoint
ALTER TABLE `task` ADD `actual_minutes` int;--> statement-breakpoint
ALTER TABLE `task` ADD `timer_started_at` timestamp(3);--> statement-breakpoint
ALTER TABLE `review_log` ADD CONSTRAINT `review_log_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `review_log` ADD CONSTRAINT `review_log_review_id_topic_review_id_fk` FOREIGN KEY (`review_id`) REFERENCES `topic_review`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_review` ADD CONSTRAINT `topic_review_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_review` ADD CONSTRAINT `topic_review_plan_id_plan_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `plan`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_review` ADD CONSTRAINT `topic_review_plan_topic_id_plan_topic_id_fk` FOREIGN KEY (`plan_topic_id`) REFERENCES `plan_topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_review` ADD CONSTRAINT `topic_review_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `review_log_user_day_idx` ON `review_log` (`user_id`,`reviewed_on`);--> statement-breakpoint
CREATE INDEX `topic_review_user_due_idx` ON `topic_review` (`user_id`,`status`,`due_date`);