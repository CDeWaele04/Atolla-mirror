// routes/events.js
import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/auth.js";

const router = express.Router();

// Create event
router.post("/", authenticateToken, async (req, res) => {
  const { title, description, start_time, end_time, rollover } = req.body;
  if (!title || !start_time)
    return res.status(400).json({ error: "Title and start_time required" });

  try {
    await pool.execute(
      `INSERT INTO events (user_id, title, description, start_time, end_time, rollover)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description || null, start_time, end_time || null, rollover ? 1 : 0]
    );
    res.status(201).json({ message: "Event created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get events for logged-in user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM events WHERE user_id = ? ORDER BY start_time",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ✅ Export as ES module
export default router;