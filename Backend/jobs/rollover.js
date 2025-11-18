// jobs/rollover.js
import cron from "node-cron";
import pool from "../db.js";

export default function startRolloverJob() {
  // Runs daily at 00:30 server time
  cron.schedule("30 0 * * *", async () => {
    try {
      const [result] = await pool.execute(
        `UPDATE events
         SET start_time = DATE_ADD(start_time, INTERVAL 1 DAY)
         WHERE rollover = 1 AND DATE(start_time) <= CURDATE()`
      );

      console.log("Rollover job executed, rows affected:", result.affectedRows);
    } catch (err) {
      console.error("Rollover job error:", err);
    }
  });

  console.log("Rollover job scheduled (runs daily at 00:30)");
}