import express from "express";
import axios from "axios";

const app = express();
const PORT = 3001;

// Get all universes owned by a user
app.get("/api/user/:userId/universes", async (req, res) => {
  const { userId } = req.params;
  let cursor = "";
  let universes = [];

  try {
    while (true) {
      const url = `https://games.roproxy.com/v2/users/${userId}/games?limit=50&cursor=${cursor || ""}`;
      const response = await axios.get(url);
      const data = response.data;
      if (!data?.data?.length) break;

      universes.push(...data.data.map(game => game.id));
      if (!data.nextPageCursor) break;
      cursor = data.nextPageCursor;
    }

    res.json({ count: universes.length, universes });
  } catch (err) {
    console.error("Error fetching universes:", err.message);
    res.status(500).json({ error: "Failed to fetch universes" });
  }
});

// Get all gamepasses for a universe
app.get("/api/universe/:universeId/gamepasses", async (req, res) => {
  const { universeId } = req.params;
  let token = "";
  let passes = [];

  try {
    while (true) {
      const url = `https://apis.roproxy.com/game-passes/v1/universes/${universeId}/game-passes?passView=Full&pageSize=100${token ? `&pageToken=${token}` : ""}`;
      const response = await axios.get(url);
      const data = response.data;

      if (!data?.gamePasses?.length) break;
      passes.push(...data.gamePasses.filter(p => p.isForSale));

      if (!data.nextPageToken) break;
      token = data.nextPageToken;
    }

    res.json({ count: passes.length, passes });
  } catch (err) {
    console.error("Error fetching gamepasses:", err.message);
    res.status(500).json({ error: "Failed to fetch gamepasses" });
  }
});

// Test endpoint
app.get("/test/:universeId", async (req, res) => {
  const { universeId } = req.params;
  const url = `https://apis.roproxy.com/game-passes/v1/universes/${universeId}/game-passes?passView=Full&pageSize=100`;
  try {
    const response = await axios.get(url);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`✅ Proxy server running on port ${PORT}`));
