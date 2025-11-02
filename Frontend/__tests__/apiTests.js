// Enable fetch mocks
import fetchMock from "jest-fetch-mock";
fetchMock.enableMocks();

import {
  registerUser,
  loginUser,
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../src/api.js";

beforeEach(() => {
  fetchMock.resetMocks();
});

describe("API function tests", () => {

  test("registerUser sends correct data and returns response", async () => {
    const mockResponse = { message: "User registered successfully" };
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await registerUser("John", "john@example.com", "pass123");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/auth/register",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "John",
          email: "john@example.com",
          password: "pass123",
        }),
      })
    );

    expect(result).toEqual(mockResponse);
  });

  test("loginUser posts credentials and returns token", async () => {
    const mockResponse = { token: "abc123" };
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await loginUser("john@example.com", "pass123");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/auth/login",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "john@example.com",
          password: "pass123",
        }),
      })
    );

    expect(result).toEqual(mockResponse);
  });

  test("getTasks fetches tasks with authorization header", async () => {
    const mockResponse = [{ id: 1, title: "Test Task" }];
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await getTasks("token123");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/tasks",
      expect.objectContaining({
        headers: { Authorization: "Bearer token123" },
      })
    );

    expect(result).toEqual(mockResponse);
  });

  test("createTask posts a new task and returns response", async () => {
    const newTask = { title: "New Task" };
    const mockResponse = { id: 1, ...newTask };
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await createTask("token123", newTask);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/tasks",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer token123",
          "Content-Type": "application/json",
        }),
        body: JSON.stringify(newTask),
      })
    );

    expect(result).toEqual(mockResponse);
  });

  test("updateTask sends PUT request and returns updated task", async () => {
    const updatedTask = { title: "Updated Task" };
    const mockResponse = { id: 1, ...updatedTask };
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await updateTask("token123", 1, updatedTask);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/tasks/1",
      expect.objectContaining({
        method: "PUT",
        headers: expect.objectContaining({
          Authorization: "Bearer token123",
          "Content-Type": "application/json",
        }),
        body: JSON.stringify(updatedTask),
      })
    );

    expect(result).toEqual(mockResponse);
  });

  test("deleteTask sends DELETE request and returns confirmation", async () => {
    const mockResponse = { success: true };
    fetchMock.mockResponseOnce(JSON.stringify(mockResponse));

    const result = await deleteTask("token123", 1);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/tasks/1",
      expect.objectContaining({
        method: "DELETE",
        headers: { Authorization: "Bearer token123" },
      })
    );

    expect(result).toEqual(mockResponse);
  });
});