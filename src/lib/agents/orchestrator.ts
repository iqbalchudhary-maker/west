import { StateGraph, END, START, Annotation } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import { lookupBookingOptions } from "@/lib/db/queries";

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
  userInput: Annotation<string>,
  route: Annotation<"inquiry" | "booking" | "logistics">,
  reasoning: Annotation<string>,
  bookingData: Annotation<string>,
  answer: Annotation<string>,
});

function createModel() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set.");
  }

  return new ChatOpenAI({
    apiKey,
    model: "gpt-4o-mini",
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
        "Return inquiry for event/celebrity information requests, booking for availability/pricing requests, and logistics for vendor email drafting or operational coordination.",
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
  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are the Inquiry Agent for Western Entertainment (Westent). " +
        "Provide concise, professional answers for event planning and celebrity-related questions. " +
        "If facts are uncertain, explicitly mention assumptions.",
    },
    { role: "user", content: state.userInput },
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

  const rows = await lookupBookingOptions(entities);

  const bookingData =
    rows.length > 0
      ? rows
          .map(
            (row) =>
              `${row.artistName} | ${row.eventType} | ${row.city} | ${row.currency} ${row.minPrice}-${row.maxPrice} | available: ${row.isAvailable ? "yes" : "no"}`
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
        `User request:\n${state.userInput}\n\nDatabase results:\n${bookingData}`,
    },
  ]);

  return {
    bookingData,
    answer: response.text,
  };
};

const logisticsNode = async (state: typeof GraphState.State) => {
  const model = createModel();
  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are the Logistics Agent for Western Entertainment. " +
        "Draft polished vendor emails with subject line and body. Keep tone professional and actionable.",
    },
    { role: "user", content: state.userInput },
  ]);

  return { answer: response.text };
};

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
  .compile();

export interface AgentRunResult {
  route: "inquiry" | "booking" | "logistics";
  reasoning?: string;
  response: string;
  bookingData?: string;
}

export async function runWestentOrchestrator(
  userInput: string
): Promise<AgentRunResult> {
  const result = await graph.invoke({
    userInput,
    route: "inquiry",
    reasoning: "",
    bookingData: "",
    answer: "",
  });

  return {
    route: result.route,
    reasoning: result.reasoning,
    bookingData: result.bookingData || undefined,
    response: result.answer,
  };
}
