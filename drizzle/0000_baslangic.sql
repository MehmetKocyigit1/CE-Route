CREATE TABLE `account` (
	`id` varchar(36) NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` timestamp(3),
	`refresh_token_expires_at` timestamp(3),
	`scope` text,
	`password` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `account_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `api_key` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`provider` enum('anthropic','openai') NOT NULL,
	`encrypted_key` text NOT NULL,
	`last_four` varchar(4) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `api_key_id` PRIMARY KEY(`id`),
	CONSTRAINT `api_key_user_provider` UNIQUE(`user_id`,`provider`)
);
--> statement-breakpoint
CREATE TABLE `area` (
	`id` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` text NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `area_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `branch` (
	`id` varchar(64) NOT NULL,
	`area_id` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`short_description` text NOT NULL,
	`popularity` enum('cok-populer','populer','yukselen','nis') NOT NULL DEFAULT 'populer',
	`is_ready` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `branch_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `check_question` (
	`id` int AUTO_INCREMENT NOT NULL,
	`topic_id` varchar(120) NOT NULL,
	`question` text NOT NULL,
	`options` json NOT NULL,
	`correct_index` int NOT NULL,
	`explanation` text,
	CONSTRAINT `check_question_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plan` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`branch_id` varchar(64) NOT NULL,
	`goal` enum('temel','is-hazir','derinlesme') NOT NULL,
	`weekly_hours` int NOT NULL,
	`study_days` json NOT NULL,
	`start_date` date NOT NULL,
	`status` enum('aktif','arsiv') NOT NULL DEFAULT 'aktif',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `plan_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `plan_topic` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plan_id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`topic_id` varchar(120) NOT NULL,
	`position` int NOT NULL,
	`status` enum('bekliyor','devam','bitti','atlandi') NOT NULL DEFAULT 'bekliyor',
	`planned_hours` int NOT NULL,
	CONSTRAINT `plan_topic_id` PRIMARY KEY(`id`),
	CONSTRAINT `plan_topic_unique` UNIQUE(`plan_id`,`topic_id`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(36) NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`token` varchar(255) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`ip_address` text,
	`user_agent` text,
	`user_id` varchar(36) NOT NULL,
	CONSTRAINT `session_id` PRIMARY KEY(`id`),
	CONSTRAINT `session_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `task` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`plan_id` varchar(36) NOT NULL,
	`plan_topic_id` int,
	`title` varchar(255) NOT NULL,
	`notes` text,
	`week_start` date NOT NULL,
	`due_date` date NOT NULL,
	`estimated_minutes` int NOT NULL,
	`status` enum('yapilacak','tamam','ertelendi') NOT NULL DEFAULT 'yapilacak',
	`source` enum('plan','kullanici','yz') NOT NULL DEFAULT 'plan',
	`completed_at` timestamp(3),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `task_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `topic` (
	`id` varchar(120) NOT NULL,
	`branch_id` varchar(64) NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`level` enum('baslangic','orta','ileri') NOT NULL,
	`estimated_hours` int NOT NULL,
	`is_optional` boolean NOT NULL DEFAULT false,
	`subtasks` json NOT NULL,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `topic_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `topic_assessment` (
	`plan_id` varchar(36) NOT NULL,
	`topic_id` varchar(120) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`self_level` int NOT NULL,
	`quiz_correct` int,
	`quiz_total` int,
	`is_known` boolean NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `topic_assessment_plan_id_topic_id_pk` PRIMARY KEY(`plan_id`,`topic_id`)
);
--> statement-breakpoint
CREATE TABLE `topic_prerequisite` (
	`topic_id` varchar(120) NOT NULL,
	`prerequisite_id` varchar(120) NOT NULL,
	CONSTRAINT `topic_prerequisite_topic_id_prerequisite_id_pk` PRIMARY KEY(`topic_id`,`prerequisite_id`)
);
--> statement-breakpoint
CREATE TABLE `topic_resource` (
	`id` int AUTO_INCREMENT NOT NULL,
	`topic_id` varchar(120) NOT NULL,
	`title` varchar(255) NOT NULL,
	`url` varchar(500) NOT NULL,
	`type` enum('dokuman','video','kurs','kitap','pratik') NOT NULL,
	CONSTRAINT `topic_resource_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(36) NOT NULL,
	`name` text NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(36) NOT NULL,
	`identifier` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weekly_review` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`plan_id` varchar(36) NOT NULL,
	`week_start` date NOT NULL,
	`tasks_total` int NOT NULL,
	`tasks_done` int NOT NULL,
	`minutes_done` int NOT NULL,
	`note` text,
	`adjustment` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weekly_review_id` PRIMARY KEY(`id`),
	CONSTRAINT `review_plan_week_unique` UNIQUE(`plan_id`,`week_start`)
);
--> statement-breakpoint
ALTER TABLE `account` ADD CONSTRAINT `account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `api_key` ADD CONSTRAINT `api_key_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `branch` ADD CONSTRAINT `branch_area_id_area_id_fk` FOREIGN KEY (`area_id`) REFERENCES `area`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `check_question` ADD CONSTRAINT `check_question_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `plan` ADD CONSTRAINT `plan_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `plan` ADD CONSTRAINT `plan_branch_id_branch_id_fk` FOREIGN KEY (`branch_id`) REFERENCES `branch`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `plan_topic` ADD CONSTRAINT `plan_topic_plan_id_plan_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `plan`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `plan_topic` ADD CONSTRAINT `plan_topic_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `plan_topic` ADD CONSTRAINT `plan_topic_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `task` ADD CONSTRAINT `task_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `task` ADD CONSTRAINT `task_plan_id_plan_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `plan`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `task` ADD CONSTRAINT `task_plan_topic_id_plan_topic_id_fk` FOREIGN KEY (`plan_topic_id`) REFERENCES `plan_topic`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic` ADD CONSTRAINT `topic_branch_id_branch_id_fk` FOREIGN KEY (`branch_id`) REFERENCES `branch`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_assessment` ADD CONSTRAINT `topic_assessment_plan_id_plan_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `plan`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_assessment` ADD CONSTRAINT `topic_assessment_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_assessment` ADD CONSTRAINT `topic_assessment_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_prerequisite` ADD CONSTRAINT `topic_prerequisite_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_prerequisite` ADD CONSTRAINT `topic_prerequisite_prerequisite_id_topic_id_fk` FOREIGN KEY (`prerequisite_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `topic_resource` ADD CONSTRAINT `topic_resource_topic_id_topic_id_fk` FOREIGN KEY (`topic_id`) REFERENCES `topic`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `weekly_review` ADD CONSTRAINT `weekly_review_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `weekly_review` ADD CONSTRAINT `weekly_review_plan_id_plan_id_fk` FOREIGN KEY (`plan_id`) REFERENCES `plan`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `account_user_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `branch_area_idx` ON `branch` (`area_id`);--> statement-breakpoint
CREATE INDEX `question_topic_idx` ON `check_question` (`topic_id`);--> statement-breakpoint
CREATE INDEX `plan_user_idx` ON `plan` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `plan_topic_user_idx` ON `plan_topic` (`user_id`);--> statement-breakpoint
CREATE INDEX `session_user_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `task_user_week_idx` ON `task` (`user_id`,`week_start`);--> statement-breakpoint
CREATE INDEX `task_plan_idx` ON `task` (`plan_id`);--> statement-breakpoint
CREATE INDEX `topic_branch_idx` ON `topic` (`branch_id`);--> statement-breakpoint
CREATE INDEX `resource_topic_idx` ON `topic_resource` (`topic_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);