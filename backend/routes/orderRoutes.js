
import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// Get all demo orders (manager/testing use)
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find()
      .select("-phoneLast4")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
});

// Verify customer and get order details
router.post("/verify", async (req, res) => {
  try {
    const { orderId, phoneLast4 } = req.body;

    if (!orderId || !phoneLast4) {
      return res.status(400).json({
        success: false,
        message: "Order ID and phone last 4 digits are required",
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
    });

    if (!order || order.phoneLast4 !== String(phoneLast4)) {
      return res.status(404).json({
        success: false,
        verified: false,
        message: "Order ID or phone verification failed",
      });
    }

    return res.status(200).json({
      success: true,
      verified: true,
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
    console.error("Order verification error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});


// Cancel order
router.post("/cancel", async (req, res) => {
  try {
    const { orderId, phoneLast4, confirmed } = req.body;

    // Check required fields
    if (!orderId || !phoneLast4 || confirmed !== true) {
      return res.status(400).json({
        success: false,
        message: "Order ID, phone digits and confirmation are required",
      });
    }

    // Validate phone digits
    if (!/^\d{4}$/.test(String(phoneLast4))) {
      return res.status(400).json({
        success: false,
        message: "Enter exactly 4 phone digits",
      });
    }

    // Verify customer
    const order = await Order.findOne({
      orderId: String(orderId).trim().toUpperCase(),
      phoneLast4: String(phoneLast4),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order verification failed",
      });
    }

    // Only Processing orders can be cancelled
    if (order.status !== "Processing") {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because its status is ${order.status}`,
      });
    }

    // Cancel order
    order.status = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: {
        orderId: order.orderId,
        status: order.status,
      },
    });

  } catch (error) {
    console.error("Cancel order error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export default router;
