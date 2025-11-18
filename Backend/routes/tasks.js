import express from "express";
import pool from "../db.js";
import authenticateToken from "../middleware/auth.js";

const router = express.Router();

/* Utility: Re-rank tasks within a priority level after delete or change */
async function rerankPriorityTasks(userId, level) {
  const [rows] = await pool.execute(
    `SELECT id FROM tasks 
     WHERE user_id = ? AND priority_level = ?
     ORDER BY priority_rank ASC`,
    [userId, level]
  );

  // Reassign 1,2,3,...
  let rank = 1;
  for (const row of rows) {
    await pool.execute(
      `UPDATE tasks SET priority_rank = ? WHERE id = ?`,
      [rank, row.id]
    );
    rank++;
  }
}

/* Utility: get next priority rank */
async function getNextRank(userId, level) {
  const [rows] = await pool.execute(
    `SELECT MAX(priority_rank) AS maxRank 
     FROM tasks 
     WHERE user_id = ? AND priority_level = ?`,
    [userId, level]
  );

  return (rows[0].maxRank || 0) + 1;
}

/* CREATE TASK */
router.post("/", authenticateToken, async (req, res) => {
  const { title, description, start_time, end_time, rollover, priority_level, color } = req.body;

  if (!title || !start_time)
    return res.status(400).json({ error: "Title & start_time required" });

  try {
    let priority_rank = null;

    if (priority_level) {
      priority_rank = await getNextRank(req.user.id, priority_level);
    }

    await pool.execute(
      `INSERT INTO tasks 
       (user_id, title, description, start_time, end_time, rollover, priority_level, priority_rank, color)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        description || null,
        start_time,
        end_time || null,
        rollover ? 1 : 0,
        priority_level || null,
        priority_rank,
        color || null,
      ]
    );

    res.status(201).json({ message: "Task created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/* GET ALL TASKS */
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

/* SEARCH TASKS */
router.get("/search", authenticateToken, async (req, res) => {
  const { q } = req.query;
  const term = q?.trim().toLowerCase();

  if (!term || term.length < 2) return res.json([]);

  try {
    const [rows] = await pool.execute(
      `SELECT *
       FROM tasks
       WHERE user_id = ?
       AND (
          LOWER(title) = ? 
          OR LOWER(title) LIKE CONCAT('% ', ?, ' %')
          OR LOWER(title) LIKE CONCAT(?, ' %')
          OR LOWER(title) LIKE CONCAT('% ', ?)
       )
       ORDER BY start_time`,
      [req.user.id, term, term, term, term]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/* UPDATE TASK */
router.put("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, start_time, end_time, rollover, priority_level, color } = req.body;

  try {
    // Get old priority
    const [existing] = await pool.execute(
      "SELECT priority_level FROM tasks WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (!existing.length) return res.status(404).json({ error: "Task not found" });

    const oldLevel = existing[0].priority_level;

    let newRank = null;

    // If priority changed, get new rank
    if (priority_level) {
      if (oldLevel !== priority_level) {
        newRank = await getNextRank(req.user.id, priority_level);
      }
    }

    await pool.execute(
      `UPDATE tasks
       SET title = ?, description = ?, start_time = ?, end_time = ?, rollover = ?,
           priority_level = ?, priority_rank = ?, color = ?
       WHERE id = ? AND user_id = ?`,
      [
        title,
        description,
        start_time,
        end_time,
        rollover ? 1 : 0,
        priority_level || null,
        priority_level ? newRank : null,
        color || null,
        id,
        req.user.id,
      ]
    );

    // Rerank old group if priority changed
    if (priority_level && oldLevel !== priority_level && oldLevel) {
      await rerankPriorityTasks(req.user.id, oldLevel);
    }

    res.json({ message: "Task updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/* DELETE TASK */
router.delete("/:id", authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    // Get priority level to rerank after delete
    const [oldTask] = await pool.execute(
      "SELECT priority_level FROM tasks WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    await pool.execute(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (oldTask.length && oldTask[0].priority_level) {
      await rerankPriorityTasks(req.user.id, oldTask[0].priority_level);
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/* COMPLETE TASK */
router.put("/:id/complete", authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.execute(
      `UPDATE tasks SET completed = 1 WHERE id = ? AND user_id = ?`,
      [id, req.user.id]
    );

    res.json({ message: "Task completed!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

/* UNCOMPLETE TASK */
router.put("/:id/uncomplete", authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.execute(
      `UPDATE tasks SET completed = 0 WHERE id = ? AND user_id = ?`,
      [id, req.user.id]
    );

    res.json({ message: "Task marked incomplete!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

export default router;