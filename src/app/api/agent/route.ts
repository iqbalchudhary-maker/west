import { NextResponse } from "next/server";
import { z } from "zod";
import { runWestentOrchestrator } from "@/lib/agents/orchestrator";

const requestSchema = z.object({
  prompt: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload. Expected: { prompt: string }" },
        { status: 400 }
      );
    }

    const result = await runWestentOrchestrator(parsed.data.prompt);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unexpected server error while running the agent graph.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
