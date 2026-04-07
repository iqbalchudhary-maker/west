import { StateGraph, END, START, Annotation, MemorySaver } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import {
  lookupBookingPackages,
  pastEvents,
  sampleArtists,
  westentServices,
} from "@/lib/mockData";

const IntentSchema = z.object({
  route: z.enum(["inquiry", "booking", "logistics"]),
  reason: z.string(),
});

const BookingEntitySchema = z.object({
  artistName: z.string().optional(),
  eventType: z.string().optional(),
  city: z.string().optional(),
});

const GraphState = Annotation.Root({
  threadId: Annotation<string>,
  userInput: Annotation<string>,
  route: Annotation<"inquiry" | "booking" | "logistics">,
  reasoning: Annotation<string>,
  bookingData: Annotation<string>,
  answer: Annotation<string>,
});

function createModel() {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not set.");
  }

  return new ChatGoogleGenerativeAI({
    apiKey,
    model: "gemini-2.5-flash",
    temperature: 0.2,
  });
}

const routeNode = async (state: typeof GraphState.State) => {
  const model = createModel();
  const router = model.withStructuredOutput(IntentSchema);
  const result = await router.invoke([
    {
      role: "system",
      content:
        "You are a routing controller for Western Entertainment. " +
        "Return inquiry for service, event, and celebrity/artist information requests, booking for availability/pricing requests, and logistics for vendor email drafting or operational coordination.",
    },
    { role: "user", content: state.userInput },
  ]);

  return {
    route: result.route,
    reasoning: result.reason,
  };
};

const inquiryNode = async (state: typeof GraphState.State) => {
  const model = createModel();
  const memoryContext = state.answer
    ? `Previous thread response:\n${state.answer}\n\n`
    : "";
  const inquiryContext = [
    `Services:\n- ${westentServices.join("\n- ")}`,
    `Artists:\n- ${sampleArtists.map((a) => `${a.name} (${a.category}, ${a.origin})`).join("\n- ")}`,
    `Past Events:\n- ${pastEvents.map((e) => `${e.title} | ${e.eventType} | ${e.location} | audience ${e.audienceSize}`).join("\n- ")}`,
  ].join("\n\n");

  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are the Inquiry Agent for Western Entertainment (Westent). " +
        "Provide concise, professional answers for event planning and celebrity-related questions. " +
        "If facts are uncertain, explicitly mention assumptions.",
    },
    {
      role: "user",
      content: `${memoryContext}Knowledge base:\n${inquiryContext}\n\nCurrent request:\n${state.userInput}`,
    },
  ]);

  return { answer: response.text };
};

const bookingNode = async (state: typeof GraphState.State) => {
  const model = createModel();
  const extractor = model.withStructuredOutput(BookingEntitySchema);
  const entities = await extractor.invoke([
    {
      role: "system",
      content:
        "Extract optional artistName, eventType, and city from the booking request. " +
        "Keep eventType simple values like wedding, corporate, concert, festival, private.",
    },
    { role: "user", content: state.userInput },
  ]);

  const rows = lookupBookingPackages(entities);

  const bookingData =
    rows.length > 0
      ? rows
          .map(
            (row) =>
              `${sampleArtists.find((artist) => artist.id === row.artistId)?.name ?? "Unknown Artist"} | ${row.packageName} | ${row.eventType} | ${row.city} | ${row.currency} ${row.minPrice}-${row.maxPrice} | available: ${row.isAvailable ? "yes" : "no"}`
          )
          .join("\n")
      : "No matching booking records found.";

  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are the Booking Agent for Western Entertainment. " +
        "Answer with a clear shortlist, price ranges, and next steps for confirmation.",
    },
    {
      role: "user",
      content:
        `${state.answer ? `Previous thread response:\n${state.answer}\n\n` : ""}User request:\n${state.userInput}\n\nDatabase results:\n${bookingData}`,
    },
  ]);

  return {
    bookingData,
    answer: response.text,
  };
};

const logisticsNode = async (state: typeof GraphState.State) => {
  const model = createModel();
  const memoryContext = state.answer
    ? `Previous thread response:\n${state.answer}\n\n`
    : "";
  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are the Logistics Agent for Western Entertainment. " +
        "Draft polished vendor emails with subject line and body. Keep tone professional and actionable.",
    },
    { role: "user", content: `${memoryContext}Current request:\n${state.userInput}` },
  ]);

  return { answer: response.text };
};

const checkpointer = new MemorySaver();

const graph = new StateGraph(GraphState)
  .addNode("router", routeNode)
  .addNode("inquiry", inquiryNode)
  .addNode("booking", bookingNode)
  .addNode("logistics", logisticsNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", (state) => state.route, {
    inquiry: "inquiry",
    booking: "booking",
    logistics: "logistics",
  })
  .addEdge("inquiry", END)
  .addEdge("booking", END)
  .addEdge("logistics", END)
  .compile({ checkpointer });

export interface AgentRunResult {
  threadId: string;
  route: "inquiry" | "booking" | "logistics";
  reasoning?: string;
  response: string;
  bookingData?: string;
}

export async function runWestentOrchestrator(
  userInput: string,
  threadId = "default-westent-thread"
): Promise<AgentRunResult> {
  const result = await graph.invoke(
    {
      threadId,
      userInput,
    },
    {
      configurable: {
        thread_id: threadId,
      },
    }
  );

  return {
    threadId,
    route: result.route,
    reasoning: result.reasoning,
    bookingData: result.bookingData || undefined,
    response: result.answer,
  };
}
