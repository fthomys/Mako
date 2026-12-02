CREATE TABLE "stats_daily" (
	"day" date NOT NULL,
	"target" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "stats_daily_day_target_pk" PRIMARY KEY("day","target")
);
