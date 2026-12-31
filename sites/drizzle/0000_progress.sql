CREATE TABLE profiles (owner TEXT PRIMARY KEY, state TEXT NOT NULL, revision TEXT NOT NULL, previous_revision TEXT);
--> statement-breakpoint
CREATE TABLE attempts (owner TEXT NOT NULL, id TEXT NOT NULL, deadline INTEGER NOT NULL, PRIMARY KEY(owner,id));
