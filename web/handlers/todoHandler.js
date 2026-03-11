import express from "express";
import { todoRepository } from "../helpers/todoRepository.js";

const router = express.Router();

// Lấy danh sách task, hỗ trợ search và phân trang
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";

    const todos = await todoRepository.getTodos(page, limit, search);
    res.status(200).json({ success: true, ...todos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Thêm một task mới
router.post("/", async (req, res) => {
  try {
    const { title, completed } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: "Title is required" });
    }
    const newTodo = await todoRepository.createTodo({ title, completed: !!completed });
    res.status(201).json({ success: true, data: newTodo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update một task
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const data = req.body;
    const updatedTodo = await todoRepository.updateTodo(id, data);
    res.status(200).json({ success: true, data: updatedTodo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Xóa một task
router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    await todoRepository.deleteTodo(id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// API phụ: dùng để tạo task từ Postman mà không bị vướng auth Shopify
router.post("/public/create", async (req, res) => {
  try {
    const { title, completed } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, error: "Title is required" });
    }
    const newTodo = await todoRepository.createTodo({ title, completed: !!completed });
    res.status(201).json({ success: true, data: newTodo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
