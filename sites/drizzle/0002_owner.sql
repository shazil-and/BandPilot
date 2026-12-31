CREATE TABLE site_owner (singleton INTEGER PRIMARY KEY CHECK(singleton=1), subject TEXT NOT NULL UNIQUE);
