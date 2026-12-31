CREATE TABLE operator_config (id INTEGER PRIMARY KEY, vault TEXT, enabled INTEGER NOT NULL DEFAULT 0, daily INTEGER NOT NULL DEFAULT 40);
--> statement-breakpoint
CREATE TABLE directory (owner TEXT PRIMARY KEY, email TEXT NOT NULL, restricted INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE usage (bucket TEXT PRIMARY KEY, calls INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE support (id INTEGER PRIMARY KEY, owner TEXT NOT NULL, category TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL, reply TEXT);
--> statement-breakpoint
CREATE INDEX support_owner ON support(owner,created);
--> statement-breakpoint
CREATE TABLE content (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Draft', revision INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE content_history (contentId INTEGER,revision INTEGER,title TEXT,body TEXT,status TEXT,archived INTEGER,PRIMARY KEY(contentId,revision));
