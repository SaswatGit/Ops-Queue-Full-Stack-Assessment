import Database from "better-sqlite3";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTablesSQL } from "../src/lib/db/schema";
import { runAssignment } from "../src/lib/assignment";

let testDb: Database.Database;

beforeEach(() => {
    testDb = new Database(":memory:");
    testDb.pragma("foreign_keys = ON");
    testDb.exec(createTablesSQL);
});

afterEach(() => {
    testDb.close();
});

describe("Assignment system", () => {
    it("should not assign a request when no agent has the required skill", () => {
        // Add an API agent
        testDb.prepare(`
      INSERT INTO agents (id, name, skills, capacity)
      VALUES (?, ?, ?, ?)
    `).run("A1", "Anika", JSON.stringify(["api"]), 5);

        // Add a security request
        testDb.prepare(`
      INSERT INTO requests
      (id, title, priority, skill, effortPoints, createdAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run("R1", "Security audit", 1, "security", 2, "2026-12-20T10:00:00Z");

        const result = runAssignment(testDb);

        const request = testDb.prepare(`
      SELECT assignedAgentId, unassignedReason
      FROM requests
      WHERE id = ?
    `).get("R1") as {
            assignedAgentId: string | null;
            unassignedReason: string | null;
        };

        expect(result.assignedCount).toBe(0);
        expect(result.unassignedIds).toContain("R1");
        expect(request.assignedAgentId).toBeNull();
        expect(request.unassignedReason).toBe("no_matching_skill");
    });


    it("should not assign a request when the agent has insufficient capacity", () => {
        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A1", "Anika", JSON.stringify(["api"]), 2);

        testDb.prepare(`
    INSERT INTO requests
    (id, title, priority, skill, effortPoints, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run("R2", "Large API task", 1, "api", 3, "2026-12-20T10:00:00Z");

        const result = runAssignment(testDb);

        const request = testDb.prepare(`
    SELECT assignedAgentId, unassignedReason
    FROM requests
    WHERE id = ?
  `).get("R2") as {
            assignedAgentId: string | null;
            unassignedReason: string | null;
        };

        expect(result.assignedCount).toBe(0);
        expect(result.unassignedIds).toContain("R2");
        expect(request.assignedAgentId).toBeNull();
        expect(request.unassignedReason).toBe("no_capacity");
    });
    it("should assign a request to the agent with the most remaining capacity", () => {
        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A1", "Anika", JSON.stringify(["api"]), 4);

        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A2", "Dev", JSON.stringify(["api"]), 5);

        testDb.prepare(`
    INSERT INTO requests
    (id, title, priority, skill, effortPoints, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run("R3", "API integration", 1, "api", 2, "2026-12-20T10:00:00Z");

        runAssignment(testDb);

        const request = testDb.prepare(`
    SELECT assignedAgentId FROM requests WHERE id = ?
  `).get("R3") as { assignedAgentId: string | null };

        expect(request.assignedAgentId).toBe("A2");
    });

    it("should choose the agent with the lowest ID when remaining capacity is equal", () => {
        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A2", "Dev", JSON.stringify(["api"]), 5);

        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A1", "Anika", JSON.stringify(["api"]), 5);

        testDb.prepare(`
    INSERT INTO requests
    (id, title, priority, skill, effortPoints, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run("R4", "API integration", 1, "api", 2, "2026-12-20T10:00:00Z");

        runAssignment(testDb);

        const request = testDb.prepare(`
    SELECT assignedAgentId FROM requests WHERE id = ?
  `).get("R4") as { assignedAgentId: string | null };

        expect(request.assignedAgentId).toBe("A1");
    });

    it("should not change existing assignments when run multiple times", () => {
        testDb.prepare(`
    INSERT INTO agents (id, name, skills, capacity)
    VALUES (?, ?, ?, ?)
  `).run("A1", "Anika", JSON.stringify(["api"]), 5);

        testDb.prepare(`
    INSERT INTO requests
    (id, title, priority, skill, effortPoints, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run("R5", "API integration", 1, "api", 2, "2026-12-20T10:00:00Z");

        // First assignment run
        const firstResult = runAssignment(testDb);

        const firstAssignment = testDb.prepare(`
    SELECT assignedAgentId, unassignedReason
    FROM requests
    WHERE id = ?
  `).get("R5") as {
            assignedAgentId: string | null;
            unassignedReason: string | null;
        };

        // Second assignment run
        const secondResult = runAssignment(testDb);

        const secondAssignment = testDb.prepare(`
    SELECT assignedAgentId, unassignedReason
    FROM requests
    WHERE id = ?
  `).get("R5") as {
            assignedAgentId: string | null;
            unassignedReason: string | null;
        };

        expect(firstResult.assignedCount).toBe(1);
        expect(secondResult.assignedCount).toBe(0);

        expect(secondAssignment).toEqual(firstAssignment);
        expect(secondAssignment.assignedAgentId).toBe("A1");
    });
});