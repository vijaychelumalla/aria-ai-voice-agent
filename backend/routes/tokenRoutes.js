
import express from "express";
import { AccessToken } from "livekit-server-sdk";

const router = express.Router();

router.get("/token", async (req, res) => {
  try {
    const roomName = req.query.roomName || "aria-support-room";
    const participantName = req.query.participantName || "Customer";

    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: `${participantName}-${Date.now()}`,
        ttl: "10m",
      }
    );

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    });

    const jwt = await token.toJwt();

    res.status(200).json({
      success: true,
      token: jwt,
      url: process.env.LIVEKIT_URL,
      roomName,
    });
  } catch (error) {
    console.error("LiveKit token error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate LiveKit token",
    });
  }
});

export default router;
