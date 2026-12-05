ALTER TABLE `user` ADD `timezone` varchar(64) DEFAULT 'Europe/Istanbul' NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `week_starts_on` int DEFAULT 0 NOT NULL;