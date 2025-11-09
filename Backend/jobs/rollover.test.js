jest.mock('node-cron', () => ({
  schedule: jest.fn(),
}));

jest.mock('../db', () => ({
  execute: jest.fn().mockResolvedValue([{ affectedRows: 5 }]),
}));

const cron = require('node-cron');
const pool = require('../db');
const startRolloverJob = require('./rollover');

describe('startRolloverJob', () => {
  test('should call cron.schedule with the correct time expression', () => {
    startRolloverJob();
    expect(cron.schedule).toHaveBeenCalledWith(
      '30 0 * * *',
      expect.any(Function)
    );
  });

  test('should run the scheduled function without throwing', async () => {
    startRolloverJob();
    const scheduledCallback = cron.schedule.mock.calls[0][1];
    await expect(scheduledCallback()).resolves.not.toThrow();
  });

  test('should call pool.execute inside the scheduled callback', async () => {
    startRolloverJob();
    const scheduledCallback = cron.schedule.mock.calls[0][1];
    await scheduledCallback();
    expect(pool.execute).toHaveBeenCalled();
  });

  test('should pass the correct SQL query to pool.execute', async () => {
    startRolloverJob();
    const scheduledCallback = cron.schedule.mock.calls[0][1];
    await scheduledCallback();
    const query = pool.execute.mock.calls[0][0];
    expect(query).toMatch(/UPDATE events/);
  });

  test('should log affected rows when successful', async () => {
    console.log = jest.fn();
    startRolloverJob();
    const scheduledCallback = cron.schedule.mock.calls[0][1];
    await scheduledCallback();
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('Rollover job executed'),
      5
    );
  });

  test('should log errors if pool.execute throws error', async () => {
    console.error = jest.fn();
    pool.execute.mockRejectedValueOnce(new Error('DB error'));
    startRolloverJob();
    const scheduledCallback = cron.schedule.mock.calls[0][1];
    await scheduledCallback();
    expect(console.error).toHaveBeenCalled();
  });
});
