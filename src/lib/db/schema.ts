
export const createTablesSQL = `
  CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    skills TEXT NOT NULL,
    capacity INTEGER NOT NULL CHECK(capacity >= 0)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    priority INTEGER NOT NULL CHECK(priority IN (1, 2, 3)),
    skill TEXT NOT NULL,
    effortPoints INTEGER NOT NULL CHECK(effortPoints BETWEEN 1 AND 5),
    createdAt TEXT NOT NULL,
    assignedAgentId TEXT,
    unassignedReason TEXT,
    FOREIGN KEY (assignedAgentId) REFERENCES agents(id)
  );
`;
