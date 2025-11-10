const cron = require('node-cron');
const pool = require('../db');

function startRolloverJob() {
  // Runs daily at 00:30
  cron.schedule('30 0 * * *', async () => {
    try {
      // Example: move events with rollover=true forward by 1 day if their start_date <= today
      const [result] = await pool.execute(
        `UPDATE events
         SET start_time = DATE_ADD(start_time, INTERVAL 1 DAY)
         WHERE rollover = 1 AND DATE(start_time) <= CURDATE()`
      );
      console.log('Rollover job executed, rows affected:', result.affectedRows);
    } catch (err) {
      console.error('Rollover job error:', err);
    }
  });
}

module.exports = startRolloverJob;