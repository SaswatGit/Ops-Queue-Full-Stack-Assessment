
"use client";

import { useEffect, useState } from "react";

type Agent = {
  id: string;
  name: string;
  capacity: number;
  usedCapacity: number;
  remainingCapacity: number;
};

type RequestItem = {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  unassignedReason: string | null;
};

type Summary = {
  totalRequests: number;
  assignedRequests: number;
  unassignedRequests: number;
  agents: Agent[];
  unassignedList: RequestItem[];
};

export default function Home() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  const [formData, setFormData] = useState({
    title: "",
    priority: 1,
    skill: "api",
    effortPoints: 1,
  });

  async function loadDashboard() {
    try {
      setError("");

      const [summaryResponse, requestsResponse] = await Promise.all([
        fetch("/api/summary"),
        fetch("/api/requests"),
      ]);

      if (!summaryResponse.ok || !requestsResponse.ok) {
        throw new Error("Failed to load dashboard data");
      }

      const summaryData = await summaryResponse.json();
      const requestsData = await requestsResponse.json();

      setSummary(summaryData);
      setRequests(requestsData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAssignment() {
    try {
      setAssigning(true);
      setError("");

      const response = await fetch("/api/assign", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Assignment failed");
      }

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Assignment failed"
      );
    } finally {
      setAssigning(false);
    }
  }

  async function handleAddRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create request");
      }

      setFormData({
        title: "",
        priority: 1,
        skill: "api",
        effortPoints: 1,
      });

      setShowForm(false);
      await loadDashboard();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create request"
      );
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      await loadDashboard();
    };

    fetchData();
  }, []);

  const getPriorityLabel = (priority: number) => {
    if (priority === 1) return "High";
    if (priority === 2) return "Medium";
    return "Low";
  };

  const filteredRequests = requests.filter((request) => {
    const matchesPriority =
      priorityFilter === "all" ||
      request.priority.toString() === priorityFilter;

    const matchesAssignment =
      assignmentFilter === "all" ||
      (assignmentFilter === "assigned" && request.assignedAgentId !== null) ||
      (assignmentFilter === "unassigned" && request.assignedAgentId === null);

    return matchesPriority && matchesAssignment;
  });

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        Loading Ops Queue...
      </main>
    );
  }

  if (!summary) {
    return (
      <main className="min-h-screen bg-slate-50 p-8 text-red-600">
        {error || "Unable to load dashboard."}
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Header */}
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Ops Queue
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage, prioritize, and assign incoming requests.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowForm(true)}
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Add Request
            </button>

            <button
              onClick={handleAssignment}
              disabled={assigning}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {assigning ? "Assigning..." : "Run Assignment"}
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Requests",
              value: summary.totalRequests,
              color: "text-slate-900",
            },
            {
              label: "Assigned",
              value: summary.assignedRequests,
              color: "text-emerald-600",
            },
            {
              label: "Unassigned",
              value: summary.unassignedRequests,
              color: "text-amber-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">
                {item.label}
              </p>
              <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                {item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Agent Workload */}
        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Agent Workload</h2>
            <p className="text-sm text-slate-500">
              Current capacity utilization for each agent.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {summary.agents.map((agent) => {
              const percentage =
                agent.capacity > 0
                  ? (agent.usedCapacity / agent.capacity) * 100
                  : 0;

              return (
                <div key={agent.id}>
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{agent.name}</p>
                      <p className="text-xs text-slate-500">{agent.id}</p>
                    </div>

                    <span className="text-sm font-medium text-slate-600">
                      {agent.usedCapacity}/{agent.capacity}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {agent.remainingCapacity} capacity points remaining
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* All Requests */}
        <section className="mb-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold">All Requests</h2>
            <p className="text-sm text-slate-500">
              Overview of incoming and assigned requests.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Priorities</option>
                <option value="1">High Priority</option>
                <option value="2">Medium Priority</option>
                <option value="3">Low Priority</option>
              </select>

              <select
                value={assignmentFilter}
                onChange={(e) => setAssignmentFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Requests</option>
                <option value="assigned">Assigned</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Request</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Skill</th>
                  <th className="px-6 py-4">Effort</th>
                  <th className="px-6 py-4">Assigned Agent</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                      No requests match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((request) => {
                    const agent = summary.agents.find(
                      (item) => item.id === request.assignedAgentId
                    );

                    return (
                      <tr key={request.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <p className="font-medium">{request.title}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {request.id}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                            {getPriorityLabel(request.priority)}
                          </span>
                        </td>

                        <td className="px-6 py-4 capitalize">
                          {request.skill}
                        </td>

                        <td className="px-6 py-4">
                          {request.effortPoints} pts
                        </td>

                        <td className="px-6 py-4">
                          {agent ? agent.name : "—"}
                        </td>

                        <td className="px-6 py-4">
                          {request.assignedAgentId ? (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                              Assigned
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                              Unassigned
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Unassigned Requests */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-semibold">Unassigned Requests</h2>
            <p className="text-sm text-slate-500">
              Requests that still need attention.
            </p>
          </div>

          {summary.unassignedList.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              All requests have been assigned.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {summary.unassignedList.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium">{request.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {request.id} · {request.skill} · {request.effortPoints} pts
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                    {request.unassignedReason === "no_matching_skill"
                      ? "No matching skill"
                      : "No capacity"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-8 text-center text-xs text-slate-400">
          Ops Queue · Request Management System
        </footer>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add New Request</h2>

              <button
                onClick={() => {
                  setShowForm(false);
                  setFormError("");
                }}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddRequest} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Request Title
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={120}
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
                  placeholder="e.g. Fix payment API"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value={1}>High</option>
                  <option value={2}>Medium</option>
                  <option value={3}>Low</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Required Skill</label>
                <select
                  value={formData.skill}
                  onChange={(e) =>
                    setFormData({ ...formData, skill: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  <option value="api">API</option>
                  <option value="ui">UI</option>
                  <option value="data">Data</option>
                  <option value="security">Security</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Effort Points
                </label>
                <select
                  value={formData.effortPoints}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      effortPoints: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  {[1, 2, 3, 4, 5].map((point) => (
                    <option key={point} value={point}>
                      {point} {point === 1 ? "point" : "points"}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <p className="text-sm text-red-600">{formError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormError("");
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Create Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
