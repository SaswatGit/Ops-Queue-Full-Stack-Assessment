
import type Database from "better-sqlite3";

const agents = [
  {
    id: "A1",
    name: "Anika",
    skills: ["api", "ui"],
    capacity: 4,
  },
  {
    id: "A2",
    name: "Dev",
    skills: ["api", "data"],
    capacity: 5,
  },
  {
    id: "A3",
    name: "Mira",
    skills: ["ui", "data"],
    capacity: 3,
  },
];

const requests = [
  ["R101", "Production API timeout", 1, "api", 3, "2026-11-10T09:00:00Z"],
  ["R102", "Dashboard layout broken", 2, "ui", 2, "2026-11-10T09:10:00Z"],
  ["R103", "Daily export failing", 1, "data", 2, "2026-11-10T09:20:00Z"],
  ["R104", "Add API filter", 3, "api", 1, "2026-11-10T09:30:00Z"],
  ["R105", "Security review request", 1, "security", 1, "2026-11-10T09:40:00Z"],
  ["R106", "API retry handling", 2, "api", 3, "2026-11-10T09:50:00Z"],
  ["R107", "Mobile navigation issue", 2, "ui", 2, "2026-11-10T10:00:00Z"],
  ["R108", "Data cleanup", 2, "data", 3, "2026-11-10T10:10:00Z"],
  ["R109", "Export field mapping", 3, "data", 1, "2026-11-10T10:20:00Z"],
] as const;

export function seedDatabase(db: Database.Database) {
  const insertAgent = db.prepare(`
    INSERT OR IGNORE INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `);

  const insertRequest = db.prepare(`
    INSERT OR IGNORE INTO requests
    (id, title, priority, skill, effortPoints, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const seed = db.transaction(() => {
    for (const agent of agents) {
      insertAgent.run(
        agent.id,
        agent.name,
        JSON.stringify(agent.skills),
        agent.capacity
      );
    }

    for (const request of requests) {
      insertRequest.run(...request);
    }
  });

  seed();
}
