// tasks.test.js

import { jest, test, expect, afterEach } from "@jest/globals";

const mockExecute = jest.fn();
const mockEnd = jest.fn();

jest.unstable_mockModule("./db.js", () => ({
  __esModule: true,
  default: { execute: mockExecute, end: mockEnd },
}));

jest.unstable_mockModule("./middleware/auth.js", () => ({
  __esModule: true,
  default: (req, res, next) => {
    req.user = { id: 1 }; // simulate logged-in user
    next();
  },
}));

const { default: app } = await import("./server.js");
const { default: pool } = await import("./db.js");
import request from "supertest";

test("POST /api/tasks creates a task successfully", async () => {
  pool.execute.mockResolvedValueOnce();
  const response = await request(app)
    .post("/api/tasks")
    .set("Authorization", "Bearer mocktoken")
    .send({ title: "New Task", start_time: "2025-11-03T10:00:00" });

  expect(response.status).toBe(201);
  expect(response.body.message).toBe("Task created");
});

test("POST /api/tasks returns 400 if title missing", async () => {
  const response = await request(app)
    .post("/api/tasks")
    .send({ start_time: "2025-11-03T10:00:00" });
  expect(response.status).toBe(400);
});

test("GET /api/tasks returns all tasks for user", async () => {
  const mockTasks = [{ id: 1, title: "Task A" }];
  pool.execute.mockResolvedValueOnce([mockTasks]);

  const res = await request(app)
    .get("/api/tasks")
    .set("Authorization", "Bearer mocktoken");

  expect(res.status).toBe(200);
  expect(res.body).toEqual(mockTasks);
});

test("PUT /api/tasks/:id updates a task successfully", async () => {
  pool.execute.mockResolvedValueOnce();

  const res = await request(app)
    .put("/api/tasks/1")
    .set("Authorization", "Bearer mocktoken")
    .send({ title: "Updated", start_time: "2025-11-03T10:00:00" });

  expect(res.status).toBe(200);
  expect(res.body.message).toBe("Task updated");
});

test("DELETE /api/tasks/:id deletes a task", async () => {
  pool.execute.mockResolvedValueOnce();

  const res = await request(app)
    .delete("/api/tasks/1")
    .set("Authorization", "Bearer mocktoken");

  expect(res.status).toBe(200);
  expect(res.body.message).toBe("Task deleted");
});

test("GET /api/tasks returns 500 on database error", async () => {
  pool.execute.mockRejectedValueOnce(new Error("DB error"));

  const res = await request(app)
    .get("/api/tasks")
    .set("Authorization", "Bearer mocktoken");

  expect(res.status).toBe(500);
  expect(res.body.error).toBe("Database error");
});

afterEach(() => {
  jest.clearAllMocks();
});
