"use client";

import { useState } from "react";
import { pastEvents, sampleArtists, westentServices } from "@/lib/mockData";

type AgentRoute = "inquiry" | "booking" | "logistics";

interface AgentResponse {
  threadId: string;
  route: AgentRoute;
  reasoning?: string;
  response: string;
  bookingData?: string;
}

export function AdminDashboard() {
  const [prompt, setPrompt] = useState(
    "Draft a vendor email requesting stage lighting setup for Friday."
  );
  const [threadId, setThreadId] = useState("westent-admin-session");
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, threadId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to run agent orchestrator.");
      }

      setResult(data);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unexpected dashboard error."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 p-6 md:p-10">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-indigo-700">Western Entertainment</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900">
          Westent Multi-Agent Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Inquiry Agent handles event questions, Booking Agent checks pricing and
          availability from mock booking packages, and Logistics Agent drafts vendor emails.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { name: "Inquiry Agent", detail: "Event and celebrity intelligence" },
          { name: "Booking Agent", detail: "Pricing and availability via presentation mock data" },
          { name: "Logistics Agent", detail: "Vendor communication automation" },
        ].map((item) => (
          <article
            key={item.name}
            className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-base font-semibold text-zinc-900">{item.name}</h2>
            <p className="mt-1 text-sm text-zinc-600">{item.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900">Services</h3>
          <ul className="mt-2 space-y-1 text-sm text-zinc-700">
            {westentServices.slice(0, 4).map((service) => (
              <li key={service}>- {service}</li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900">Celebrity / Artist Roster</h3>
          <ul className="mt-2 space-y-1 text-sm text-zinc-700">
            {sampleArtists.slice(0, 4).map((artist) => (
              <li key={artist.id}>
                - {artist.name} ({artist.category})
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-zinc-900">Past Event Types</h3>
          <ul className="mt-2 space-y-1 text-sm text-zinc-700">
            {Array.from(new Set(pastEvents.map((event) => event.eventType))).map((type) => (
              <li key={type}>- {type}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <form className="space-y-4" onSubmit={onSubmit}>
          <label htmlFor="prompt" className="block text-sm font-medium text-zinc-900">
            Send Request to Orchestrator
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-28 w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none ring-indigo-500 transition focus:ring-2"
            placeholder="Ask about an event, availability, or draft an email..."
          />
          <div>
            <label
              htmlFor="threadId"
              className="mb-2 block text-sm font-medium text-zinc-900"
            >
              Memory Thread ID
            </label>
            <input
              id="threadId"
              value={threadId}
              onChange={(e) => setThreadId(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none ring-indigo-500 transition focus:ring-2"
              placeholder="e.g. client-abc-planning"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Running Agents..." : "Run Multi-Agent Workflow"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-zinc-900">Execution Output</h2>

        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {!error && !result && (
          <p className="mt-3 text-sm text-zinc-600">No executions yet.</p>
        )}

        {result && (
          <div className="mt-4 space-y-3 text-sm">
            <p>
              <span className="font-semibold text-zinc-900">Thread:</span>{" "}
              <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-700">
                {result.threadId}
              </span>
            </p>
            <p>
              <span className="font-semibold text-zinc-900">Route:</span>{" "}
              <span className="rounded bg-zinc-100 px-2 py-1 text-zinc-700">
                {result.route}
              </span>
            </p>
            {result.reasoning && (
              <p className="text-zinc-700">
                <span className="font-semibold text-zinc-900">Reasoning:</span>{" "}
                {result.reasoning}
              </p>
            )}
            {result.bookingData && (
              <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700">
                {result.bookingData}
              </pre>
            )}
            <article className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 whitespace-pre-wrap text-zinc-800">
              {result.response}
            </article>
          </div>
        )}
      </section>
    </main>
  );
}
