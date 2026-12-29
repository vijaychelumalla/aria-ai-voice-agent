
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Order from "../models/Order.js";

dotenv.config();

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const seedOrders = async () => {
  try {
    await connectDB();

    // Existing demo orders remove only
    await Order.deleteMany({
      orderId: {
        $in: [
          "ORD-101",
          "ORD-102",
          "ORD-103",
          "ORD-104",
          "ORD-105",
          "ORD-106",
        ],
      },
    });

    const orders = [
      {
        orderId: "ORD-101",
        customerName: "Priya Sharma",
        phoneLast4: "4321",
        items: [{ name: "Vitamin C Serum 30ml" }],
        totalAmount: 699,
        paymentMethod: "Prepaid",
        status: "Out for Delivery",
        courier: "BlueDart",
        trackingNumber: "BD-982103",
        expectedDelivery: new Date(),
      },
      {
        orderId: "ORD-102",
        customerName: "Rahul Verma",
        phoneLast4: "8890",
        items: [{ name: "Hydrating Sunscreen SPF50" }],
        totalAmount: 499,
        paymentMethod: "Prepaid",
        status: "Delivered",
        courier: "Delhivery",
        trackingNumber: "DL-441029",
        deliveredAt: daysAgo(14),
      },
      {
        orderId: "ORD-103",
        customerName: "Ananya Patel",
        phoneLast4: "1177",
        items: [
          { name: "Green Tea Face Wash" },
          { name: "Green Tea Toner" },
        ],
        totalAmount: 850,
        paymentMethod: "COD",
        status: "Processing",
        orderedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
      {
        orderId: "ORD-104",
        customerName: "Karan Mehta",
        phoneLast4: "5602",
        items: [{ name: "Night Repair Cream" }],
        totalAmount: 1250,
        paymentMethod: "Prepaid",
        status: "Delivered",
        courier: "BlueDart",
        trackingNumber: "BD-982377",
        deliveredAt: daysAgo(3),
      },
      {
        orderId: "ORD-105",
        customerName: "Sneha Iyer",
        phoneLast4: "7345",
        items: [{ name: "Skincare Gift Box" }],
        totalAmount: 2799,
        paymentMethod: "Prepaid",
        status: "Shipped",
        courier: "Delhivery",
        trackingNumber: "DL-441506",
        expectedDelivery: new Date(Date.now() + 2 * 86400000),
      },
      {
        orderId: "ORD-106",
        customerName: "Imran Khan",
        phoneLast4: "2468",
        items: [{ name: "Rose Toner (glass bottle)" }],
        totalAmount: 450,
        paymentMethod: "COD",
        status: "Delivered",
        courier: "BlueDart",
        trackingNumber: "BD-982410",
        deliveredAt: daysAgo(1),
      },
    ];

    await Order.insertMany(orders);

    console.log("Successfully inserted 6 sample orders!");

  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

seedOrders();
