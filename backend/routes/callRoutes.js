
import express from "express";
import { randomUUID } from "crypto";
import Call from "../models/Call.js";

const router = express.Router();

// Save a new call
router.post("/", async (req, res) => {
  try {
    const {
      callId,
      customerName,
      customerIntent,
      orderId,
      customerVerified,
      resolutionStatus,
      transcript,
      toolsUsed,
      handedOffToHuman,
      language,
      customerSentiment,
      voiceSettings,
      callSummary,
      startedAt,
      endedAt,
      durationSeconds,
    } = req.body;

    const newCall = await Call.create({
      callId: callId || randomUUID(),
      customerName,
      customerIntent,
      orderId,
      customerVerified,
      resolutionStatus,
      transcript,
      toolsUsed,
      handedOffToHuman,
      language,
      customerSentiment,
      voiceSettings,
      callSummary,
      startedAt,
      endedAt,
      durationSeconds,
    });

    return res.status(201).json({
      success: true,
      message: "Call history saved successfully",
      call: newCall,
    });

  } catch (error) {
    console.error("Save call error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save call history",
    });
  }
});

// Get all call history
router.get("/", async (req, res) => {
  try {
    const calls = await Call.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: calls.length,
      calls,
    });

  } catch (error) {
    console.error("Fetch calls error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch call history",
    });
  }
});



// Update an existing call

router.patch("/:callId", async (req, res) => {
  try {
    const allowedFields = [
      "resolutionStatus",
      "transcript",
      "toolsUsed",
      "handedOffToHuman",
      "customerSentiment",
      "callSummary",
      "endedAt",
      "durationSeconds",
      "customerVerified",
      "orderId",
      "customerName",
      "customerIntent",
      "language",
      "voiceSettings",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedCall = await Call.findOneAndUpdate(
      { callId: req.params.callId },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCall) {
      return res.status(404).json({
        success: false,
        message: "Call not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Call history updated successfully",
      call: updatedCall,
    });
  } catch (error) {
    console.error("Update call error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update call history",
    });
  }
});



export default router;
