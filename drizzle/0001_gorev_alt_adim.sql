ALTER TABLE `task` ADD `subtask_index` int;--> statement-breakpoint
ALTER TABLE `task` ADD `postpone_count` int DEFAULT 0 NOT NULL;