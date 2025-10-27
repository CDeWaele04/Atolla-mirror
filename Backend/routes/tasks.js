import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/auth.js";

const router = express.Router();

// Create task
router.post("/", authenticateToken, async (req, res) => {
  const { title, description, start_time, end_time, rollover } = req.body;
  if (!title || !start_time) return res.status(400).json({ error: "Title & start_time required" });

  try {
    await pool.execute(
      `INSERT INTO tasks (user_id, title, description, start_time, end_time, rollover)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description || null, start_time, end_time || null, rollover ? 1 : 0]
    );
    res.status(201).json({ message: "Task created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get all tasks for user
router.get("/", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM tasks WHERE user_id = ? ORDER BY start_time",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Update task
router.put("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, start_time, end_time, rollover } = req.body;

  try {
    await pool.execute(
      `UPDATE tasks
       SET title = ?, description = ?, start_time = ?, end_time = ?, rollover = ?
       WHERE id = ? AND user_id = ?`,
      [title, description, start_time, end_time, rollover ? 1 : 0, id, req.user.id]
    );
    res.json({ message: "Task updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Delete task
router.delete("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.execute(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );
    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;