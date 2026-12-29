
import mongoose from "mongoose";

const callSchema = new mongoose.Schema(
  {
    callId: {
      type: String,
      required: true,
      unique: true,
    },

    customerName: {
      type: String,
      default: "Unknown",
    },

    customerIntent: {
      type: String,
      default: "Unknown",
    },

    orderId: {
      type: String,
      default: null,
    },

    customerVerified: {
      type: Boolean,
      default: false,
    },

    resolutionStatus: {
      type: String,
      enum: ["Resolved", "Pending", "Unresolved"],
      default: "Unresolved",
    },

    transcript: [
      {
        speaker: {
          type: String,
          enum: ["Customer", "Aria"],
        },
        message: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    toolsUsed: {
      type: [String],
      default: [],
    },

    handedOffToHuman: {
      type: Boolean,
      default: false,
    },

    language: {
      type: String,
      default: "English",
    },

    customerSentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
      default: "Neutral",
    },

    voiceSettings: {
      speed: {
        type: Number,
        default: 1,
      },
      tone: {
        type: String,
        default: "Friendly",
      },
      replyLength: {
        type: String,
        default: "Short",
      },
    },

    callSummary: {
      type: String,
      default: "",
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    durationSeconds: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Call = mongoose.model("Call", callSchema);

export default Call;
