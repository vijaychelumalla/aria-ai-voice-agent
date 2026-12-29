
import express from "express";
import Order from "../models/Order.js";
import Handoff from "../models/Handoff.js";

const router = express.Router();

// Aria AI Tool: Get Order Details
router.post("/get-order-details", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Please provide Order ID and last 4 phone digits",
      });
    }

    if (!/^\d{4}$/.test(String(phoneLast4))) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 4 digits",
      });
    }

    const order = await Order.findOne({
      orderId: String(orderId).trim().toUpperCase(),
      phoneLast4: String(phoneLast4),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Order verification failed",
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
      tool: "get_order_details",
      message: "Customer verified successfully",
      order: {
        orderId: order.orderId,
        customerName: order.customerName,
        items: order.items,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        status: order.status,
        courier: order.courier,
        trackingNumber: order.trackingNumber,
        expectedDelivery: order.expectedDelivery,
        deliveredAt: order.deliveredAt,
      },
    });

  } catch (error) {
    console.error("Aria order tool error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details",
    });
  }
});


// Aria AI Tool: Cancel Order
router.post("/cancel-order", async (req, res) => {
  try {
    const { orderId, phoneLast4, confirmed } = req.body;

    if (!orderId || !phoneLast4 || confirmed !== true) {
      return res.status(400).json({
        success: false,
        message: "Order details and customer confirmation are required",
      });
    }

    if (!/^\d{4}$/.test(String(phoneLast4))) {
      return res.status(400).json({
        success: false,
        message: "Enter exactly 4 phone digits",
      });
    }

    const order = await Order.findOne({
      orderId: String(orderId).trim().toUpperCase(),
      phoneLast4: String(phoneLast4),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Order verification failed",
      });
    }

    if (order.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its status is ${order.status}`,
      });
    }

    order.status = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      tool: "cancel_order",
      message: "Order cancelled successfully",
     order: {
  orderId: order.orderId,
  customerName: order.customerName,
  status: order.status,
},
    });

  } catch (error) {
    console.error("Agent cancel error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order",
    });
  }
});

// Get all Human Support Requests
router.get("/handoffs", async (req, res) => {
  try {
    const handoffs = await Handoff.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: handoffs.length,
      handoffs,
    });
  } catch (error) {
    console.error("Fetch handoffs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch human support requests",
    });
  }
});


router.patch("/handoffs/:id/resolve", async (req, res) => {
  try {
    const handoff = await Handoff.findByIdAndUpdate(
      req.params.id,
      { status: "Resolved" },
      { returnDocument: true, runValidators: true }
    );

    if (!handoff) {
      return res.status(404).json({
        success: false,
        message: "Handoff request not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Handoff marked as resolved",
      handoff,
    });
  } catch (error) {
    console.error("Resolve handoff error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to resolve handoff",
    });
  }
});


router.post("/transfer-to-human", async (req, res) => {
  try {
    const { customerName, orderId, reason, summary } = req.body;

    if (!reason || !summary) {
      return res.status(400).json({
        success: false,
        message: "Reason and summary are required",
      });
    }

    const handoff = await Handoff.create({
      customerName: customerName || "Unknown",
      orderId: orderId || null,
      reason,
      summary,
    });

    return res.status(201).json({
      success: true,
      tool: "transfer_to_human",
      message: "Customer request transferred to human support",
      handoff: {
        id: handoff._id,
        status: handoff.status,
        reason: handoff.reason,
      },
    });
  } catch (error) {
    console.error("Handoff error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to transfer customer request",
    });
  }
});

export default router;
