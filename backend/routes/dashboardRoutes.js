
import express from "express";
import Call from "../models/Call.js";
import Handoff from "../models/Handoff.js";

const router = express.Router();

// Manager dashboard summary
router.get("/summary", async (req, res) => {
  try {
    const totalCalls = await Call.countDocuments();

    const resolvedCalls = await Call.countDocuments({
      resolutionStatus: "Resolved",
    });

    const pendingCalls = await Call.countDocuments({
      resolutionStatus: "Pending",
    });

    const unresolvedCalls = await Call.countDocuments({
      resolutionStatus: "Unresolved",
    });

    const humanHandoffs = await Handoff.countDocuments({
      status: "Pending",
    });

    const totalDuration = await Call.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$durationSeconds" },
        },
      },
    ]);

    const topIntents = await Call.aggregate([
      {
        $group: {
          _id: "$customerIntent",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const resolutionRate =
      totalCalls > 0
        ? Number(((resolvedCalls / totalCalls) * 100).toFixed(2))
        : 0;

    return res.status(200).json({
      success: true,
      dashboard: {
        totalCalls,
        resolvedCalls,
        pendingCalls,
        unresolvedCalls,
        humanHandoffs,
        resolutionRate,
        totalDurationSeconds: totalDuration[0]?.total || 0,
        topIntents,
      },
    });

  } catch (error) {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard",
    });
  }
});

export default router;
