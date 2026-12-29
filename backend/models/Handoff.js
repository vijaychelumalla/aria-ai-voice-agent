
import mongoose from "mongoose";

const handoffSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      default: "Unknown",
    },
    orderId: {
      type: String,
      default: null,
    },
    reason: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Resolved"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const Handoff = mongoose.model("Handoff", handoffSchema);

export default Handoff;
