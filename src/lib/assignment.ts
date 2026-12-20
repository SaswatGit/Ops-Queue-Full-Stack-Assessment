
import type Database from "better-sqlite3";

export function runAssignment(database: Database.Database) {
  const agents = database.prepare(`
    SELECT * FROM agents ORDER BY id ASC
  `).all() as {
    id: string;
    name: string;
    skills: string;
    capacity: number;
  }[];

  const requests = database.prepare(`
    SELECT * FROM requests
    WHERE assignedAgentId IS NULL
    ORDER BY priority ASC, createdAt ASC, id ASC
  `).all() as {
    id: string;
    skill: string;
    effortPoints: number;
  }[];

  const remainingCapacity = new Map<string, number>();

  agents.forEach((agent) => {
    const usedCapacity = database.prepare(`
      SELECT COALESCE(SUM(effortPoints), 0) as total
      FROM requests
      WHERE assignedAgentId = ?
    `).get(agent.id) as { total: number };

    remainingCapacity.set(
      agent.id,
      agent.capacity - usedCapacity.total
    );
  });

  const updateAssignment = database.prepare(`
    UPDATE requests
    SET assignedAgentId = ?, unassignedReason = NULL
    WHERE id = ? AND assignedAgentId IS NULL
  `);

  const updateReason = database.prepare(`
    UPDATE requests
    SET unassignedReason = ?
    WHERE id = ? AND assignedAgentId IS NULL
  `);

  let assignedCount = 0;
  const unassignedIds: string[] = [];

  const assign = database.transaction(() => {
    for (const request of requests) {
      const matchingAgents = agents.filter((agent) =>
        JSON.parse(agent.skills).includes(request.skill)
      );

      if (matchingAgents.length === 0) {
        updateReason.run("no_matching_skill", request.id);
        unassignedIds.push(request.id);
        continue;
      }

      const eligibleAgents = matchingAgents
        .filter((agent) =>
          remainingCapacity.get(agent.id)! >= request.effortPoints
        )
        .sort((a, b) => {
          const capacityA =
            remainingCapacity.get(a.id)! - request.effortPoints;

          const capacityB =
            remainingCapacity.get(b.id)! - request.effortPoints;

          return capacityB - capacityA || a.id.localeCompare(b.id);
        });

      if (eligibleAgents.length === 0) {
        updateReason.run("no_capacity", request.id);
        unassignedIds.push(request.id);
        continue;
      }

      const selectedAgent = eligibleAgents[0];

      updateAssignment.run(selectedAgent.id, request.id);

      remainingCapacity.set(
        selectedAgent.id,
        remainingCapacity.get(selectedAgent.id)! -
          request.effortPoints
      );

      assignedCount++;
    }
  });

  assign();

  return {
    assignedCount,
    unassignedIds,
  };
}
