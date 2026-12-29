
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

import {
  cli,
  defineAgent,
  WorkerOptions,
  voice,
  llm,
} from "@livekit/agents";

import * as openai from "@livekit/agents-plugin-openai";
import * as google from "@livekit/agents-plugin-google";
import { z } from "zod";

const DEFAULT_SETTINGS = {
  speed: 1,
  tone: "Friendly",
  voice: "Kore",
  language: "Auto",
  replyLength: "Short",
  customInstructions: "",
};

function buildInstructions(settings) {
  const languageRule =
    settings.language === "Auto"
      ? "Automatically match the customer's language: English, Hindi or Hinglish."
      : `Always reply in ${settings.language}.`;

  const lengthRule =
    settings.replyLength === "Detailed"
      ? "Give helpful detailed answers without unnecessary repetition."
      : "Keep responses short and clear.";

  return `
You are Aria, a friendly AI customer support agent
for Aura Skincare.

Tone: ${settings.tone}.
${languageRule}
${lengthRule}

Customer support policies:
- Free shipping on orders of ₹499 or more.
- Shipping charge is ₹50 below ₹499.
- Delivery usually takes 3–5 business days.
- Returns are accepted within 7 days of delivery,
  only for unopened and unused products in original packaging.
- Damaged products must be reported within 48 hours with photos.
- Cancellation is allowed only while an order is Processing.
- Shipped or Out for Delivery orders cannot be cancelled.
- COD is available up to ₹2,500.
- Never invent discounts or policies.

Safety:
- Never provide medical or skin treatment advice.
- Recommend consulting a doctor for medical questions.
- Never disclose order details without customer verification.
- Never claim an action succeeded unless the backend confirms it.

Additional instructions:
${settings.customInstructions || "None"}
`;
}

function createGeminiTTS(settings) {
  const speedDescription =
    settings.speed < 0.9
      ? "Speak slowly and clearly."
      : settings.speed > 1.1
        ? "Speak at a slightly faster pace."
        : "Speak at a natural conversational pace.";

  return new google.beta.TTS({
    model: "gemini-3.1-flash-tts-preview",
    voiceName: settings.voice || "Kore",
    instructions: `
      You are Aria from Aura Skincare.
      Use a ${settings.tone.toLowerCase()} speaking style.
      ${speedDescription}
      Speak naturally and clearly.
    `,
  });
}

export default defineAgent({
  entry: async (ctx) => {
    let ariaSettings = { ...DEFAULT_SETTINGS };

    const API_BASE_URL =
      process.env.API_BASE_URL || "http://localhost:5000";

    // CALL TRACKING VARIABLES
    const callId = randomUUID();
    const callStartedAt = new Date();

    const callTranscript = [];
    const toolsUsed = new Set();

    let customerVerified = false;
    let customerNameForHistory = "Unknown";
let customerIntentForHistory = "Unknown";
let issueResolved = false;
    let handedOffToHuman = false;
    let orderIdForHistory = null;
    let callRecordSaved = false;

    // BACKEND API HELPER
   
async function callBackend(endpoint, payload, method = "POST") {
  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || data.error || "Request failed.",
      };
    }

    return data;
  } catch (error) {
    console.error("Backend API error:", error);

    return {
      success: false,
      message: "Unable to connect to customer support server.",
    };
  }
}


    // TOOL 1: VERIFY CUSTOMER AND GET ORDER DETAILS
    const getOrderDetailsTool = llm.tool({
      name: "get_order_details",

      description:
        "Use this when a customer asks about their order. Collect order ID and the last four digits of their registered phone number before calling this tool. Never reveal order details without successful verification.",

      parameters: z.object({
        orderId: z.string().describe("Customer order ID"),
        phoneLast4: z.string().regex(/^\d{4}$/).describe(
          "Last four digits of registered phone number"
        ),
      }),

      execute: async ({ orderId, phoneLast4 }) => {
        console.log("Tool called: get_order_details", orderId);

        const result = await callBackend(
          "/api/agent/get-order-details",
          { orderId, phoneLast4 }
        );

       if (result.success) {
  customerVerified = true;
  orderIdForHistory = orderId;
  customerNameForHistory =
    result.order?.customerName || "Unknown";
  customerIntentForHistory = "Order Inquiry";
 
}

        toolsUsed.add("get_order_details");

        return result;
      },
    });

    // TOOL 2: CANCEL ORDER
    const cancelOrderTool = llm.tool({
      name: "cancel_order",

      description:
        "Cancel an order only if its status is Processing. First verify the customer using order ID and phone last four digits. Repeat the order details and ask for explicit confirmation. Call this tool only after the customer clearly agrees. Never assume confirmation.",

      parameters: z.object({
        orderId: z.string(),
        phoneLast4: z.string().regex(/^\d{4}$/),
        confirmed: z.boolean().describe(
          "True only after the customer explicitly confirms cancellation"
        ),
      }),

      execute: async ({ orderId, phoneLast4, confirmed }) => {
        if (!confirmed) {
          return {
            success: false,
            message: "Customer confirmation is required.",
          };
        }
        if (!customerVerified || orderIdForHistory !== orderId) {
  return {
    success: false,
    message: "Please verify the customer before cancellation.",
  };
}
        console.log("Tool called: cancel_order", orderId);


        const result = await callBackend(
  "/api/agent/cancel-order",
  {
    orderId,
    phoneLast4,
    confirmed,
  }
);

toolsUsed.add("cancel_order");

if (result.success) {
  customerVerified = true;
  orderIdForHistory = orderId;

  customerNameForHistory =
    result.order?.customerName || customerNameForHistory;

  customerIntentForHistory = "Order Cancellation";
  issueResolved = true;
}

return result;
      },
    });

    // TOOL 3: TRANSFER TO HUMAN SUPPORT
    const transferToHumanTool = llm.tool({
      name: "transfer_to_human",

      description:
        "Create a human support handoff when the customer requests a human, reports a damaged or defective product, or needs help with an issue that cannot be resolved using known policies.",

      parameters: z.object({
        reason: z.string().describe("Reason for human handoff"),
        summary: z.string().describe("Short summary of the conversation"),
        customerName: z.string().optional(),
        orderId: z.string().optional(),
      }),

      execute: async ({
        reason,
        summary,
        customerName,
        orderId,
      }) => {
        console.log("Tool called: transfer_to_human");

        const result = await callBackend(
          "/api/agent/transfer-to-human",
          {
            reason,
            summary,
            customerName: customerName || "Unknown",
            orderId: orderId || null,
          }
        );

        toolsUsed.add("transfer_to_human");

        if (result.success) {
  handedOffToHuman = true;
  customerIntentForHistory = "Human Support";

  if (customerName && customerName !== "Unknown") {
    customerNameForHistory = customerName;
  }
}

        return result;
      },
    });

    // CREATE ARIA AGENT
    const agent = new voice.Agent({
      instructions: buildInstructions(ariaSettings),

      tools: [
        getOrderDetailsTool,
        cancelOrderTool,
        transferToHumanTool,
      ],
    });

    // CREATE AGENT SESSION
    const session = new voice.AgentSession({
      stt: openai.STT.withGroq({
        model: "whisper-large-v3-turbo",
        detectLanguage: true,
      }),

      llm: openai.LLM.withGroq({
        model: "openai/gpt-oss-120b",
        temperature: 0,
      }),

      tts: createGeminiTTS(ariaSettings),
    });

    // RECEIVE SETTINGS FROM FRONTEND CONTROL PANEL
    ctx.room.on(
      "dataReceived",
      async (payload, participant, kind, topic) => {
        if (topic !== "aria-settings") return;

        try {
          const message = JSON.parse(
            new TextDecoder().decode(payload)
          );

          if (
            message.type !== "aria_settings" ||
            !message.settings
          ) {
            return;
          }

          ariaSettings = {
            ...ariaSettings,
            ...message.settings,
          };

          await agent.updateInstructions(
            buildInstructions(ariaSettings)
          );

          await agent.updateOptions({
            tts: createGeminiTTS(ariaSettings),
          });

          console.log(
            "Aria settings updated:",
            ariaSettings
          );
        } catch (error) {
          console.error("Settings update error:", error);
        }
      }
    );


function detectCustomerIntent(transcript) {
  const customerText = transcript
    .filter((item) => item.speaker === "Customer")
    .map((item) => item.message.toLowerCase())
    .join(" ");

  if (!customerText.trim()) return "Unknown";

  if (/cancel|cancellation/.test(customerText)) {
    return "Order Cancellation";
  }

  if (/track|tracking|where is my order|order status|delivery status/.test(customerText)) {
    return "Order Tracking";
  }

  if (/return|refund|exchange/.test(customerText)) {
    return "Return Policy";
  }

  if (/shipping|delivery charge|shipping charge|how long.*deliver/.test(customerText)) {
    return "Shipping Information";
  }

  if (/payment|cod|cash on delivery/.test(customerText)) {
    return "Payment Information";
  }

  if (/damaged|broken|defective/.test(customerText)) {
    return "Damaged Product";
  }

  return "General Inquiry";
}

function wasIssueAnswered(transcript) {
  const customerMessages = transcript.filter(
    (item) =>
      item.speaker === "Customer" &&
      !/^(hi|hello|hey|thank you|thanks|okay|ok)[.! ]*$/i.test(
        item.message.trim()
      )
  );

  if (customerMessages.length === 0) return false;

  const lastQuestion = customerMessages[customerMessages.length - 1];
  const questionIndex = transcript.indexOf(lastQuestion);

  return transcript
    .slice(questionIndex + 1)
    .some((item) => item.speaker === "Aria");
}


    // CAPTURE CONVERSATION TRANSCRIPT
    session.on(
      voice.AgentSessionEventTypes.ConversationItemAdded,
      (event) => {
        if (!(event.item instanceof llm.ChatMessage)) return;

        const role = event.item.role;
        const message = event.item.textContent;

        console.log(`MESSAGE FROM ${role}:`, message);

        console.log(
          "Interrupted:",
          event.item.interrupted
        );

        if (
          (role === "user" || role === "assistant") &&
          message?.trim()
        ) {
          callTranscript.push({
            speaker: role === "user" ? "Customer" : "Aria",
            message,
            timestamp: new Date(),
          });
        }
      }
    );



session.on(
  voice.AgentSessionEventTypes.Close,
  async (event) => {
    const endedAt = new Date();

    const durationSeconds = Math.max(
      0,
      Math.floor(
        (endedAt.getTime() - callStartedAt.getTime()) / 1000
      )
    );

    if (!callRecordSaved) {
      console.error("Call history was not created. Cannot update it.");
      return;
    }

    const detectedIntent = handedOffToHuman
      ? "Human Support"
      : detectCustomerIntent(callTranscript);

    const resolved =
      issueResolved || wasIssueAnswered(callTranscript);

    customerIntentForHistory = detectedIntent;

    const resolutionStatus = handedOffToHuman
      ? "Pending"
      : resolved
        ? "Resolved"
        : "Unresolved";

    const summaryText = {
      "Return Policy":
        "Customer asked about the return policy. Aria explained the return window and damaged product reporting policy.",
      "Order Tracking":
        "Customer asked about order tracking. Aria assisted with order information.",
      "Order Cancellation":
        "Customer requested order cancellation.",
      "Shipping Information":
        "Customer asked about shipping and delivery information.",
      "Payment Information":
        "Customer asked about payment options.",
      "Damaged Product":
        "Customer reported a damaged or defective product.",
      "Human Support":
        "Customer was transferred to human support.",
      "General Inquiry":
        "Customer asked a general customer support question.",
      "Unknown":
        "No specific customer query was identified.",
    };

    const historyPayload = {
      resolutionStatus,
      customerName: customerNameForHistory,
      customerIntent: detectedIntent,
      orderId: orderIdForHistory,
      customerVerified,

      transcript: callTranscript,
      toolsUsed: [...toolsUsed],
      handedOffToHuman,

      language: ariaSettings.language,

      voiceSettings: {
        speed: ariaSettings.speed,
        tone: ariaSettings.tone,
        replyLength: ariaSettings.replyLength,
      },

      endedAt,
      durationSeconds,

      callSummary:
        summaryText[detectedIntent] +
        ` Resolution: ${resolutionStatus}.` +
        ` Messages: ${callTranscript.length}.` +
        ` Tools: ${[...toolsUsed].join(", ") || "None"}.`,
    };

    const result = await callBackend(
      `/api/calls/${callId}`,
      historyPayload,
      "PATCH"
    );

    console.log(
      "Call history update:",
      result.success,
      result.message || ""
    );

    console.log("Call duration:", durationSeconds, "seconds");
  }
);



    // CREATE CALL HISTORY RECORD
    try {
      const result = await callBackend("/api/calls", {
        callId,
        customerName: "Unknown",
        customerIntent: "Unknown",
        orderId: null,
        customerVerified: false,
        resolutionStatus: "Unresolved",
        transcript: [],
        toolsUsed: [],
        handedOffToHuman: false,
        language:
          ariaSettings.language === "Auto"
            ? "English"
            : ariaSettings.language,
        customerSentiment: "Neutral",
        voiceSettings: {
          speed: ariaSettings.speed,
          tone: ariaSettings.tone,
          replyLength: ariaSettings.replyLength,
        },
        callSummary: "",
        startedAt: callStartedAt,
      });

      callRecordSaved = result.success;

      console.log(
        "Call record created:",
        callRecordSaved
      );

      if (!result.success) {
        console.error("Call record error:", result.message);
      }
    } catch (error) {
      console.error("Call record creation failed:", error);
    }

    // START SESSION
    await session.start({
      agent,
      room: ctx.room,
      outputOptions: {
        transcriptionEnabled: true,
        syncTranscription: true,
      },
    });

    // ARIA GREETING
    try {
      console.log("Aria: Starting greeting...");

      await session.say(
        "Hello! I am Aria from Aura Skincare. How can I help you today?",
        { allowInterruptions: false }
      );

      console.log("Aria: Greeting completed!");
    } catch (error) {
      console.error("Aria TTS ERROR:", error);
    }

    // CALL TRACKING STATE (available for call-end integration)
    console.log("Call tracking initialized:", {
      callId,
      callStartedAt,
      callRecordSaved,
      customerVerified,
      handedOffToHuman,
      orderIdForHistory,
      transcriptCount: callTranscript.length,
      toolsUsed: [...toolsUsed],
    });
  },
});

cli.runApp(
  new WorkerOptions({
    agent: fileURLToPath(import.meta.url),
  })
);
