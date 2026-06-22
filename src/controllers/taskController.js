const Board = require("../models/Board");
const Column = require("../models/Column");
const Task = require("../models/Task");
const { PRIORITIES } = require("../models/Task");
const asyncHandler = require("../middleware/asyncHandler");

async function getNextTaskOrder(columnId) {
  const lastTask = await Task.findOne({ columnId }).sort({ order: -1 }).select("order");
  return lastTask ? lastTask.order + 1 : 0;
}

async function assertColumnOnBoard(boardId, columnId) {
  const column = await Column.findOne({ _id: columnId, boardId });
  if (!column) {
    const error = new Error("Column not found on this board");
    error.status = 404;
    throw error;
  }
  return column;
}

const getTasks = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.boardId) {
    filter.boardId = req.query.boardId;
  }
  if (req.query.columnId) {
    filter.columnId = req.query.columnId;
  }
  if (req.query.priority) {
    if (!PRIORITIES.includes(req.query.priority)) {
      return res.status(400).json({
        message: `priority must be one of: ${PRIORITIES.join(", ")}`,
      });
    }
    filter.priority = req.query.priority;
  }
  if (req.query.title) {
    filter.title = { $regex: req.query.title, $options: "i" };
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  res.json({
    data: tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  res.json(task);
});

const createTask = asyncHandler(async (req, res) => {
  const { boardId, columnId } = req.params;
  const board = await Board.findById(boardId);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  await assertColumnOnBoard(boardId, columnId);

  const order = await getNextTaskOrder(columnId);
  const task = await Task.create({
    boardId,
    columnId,
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority,
    order,
  });

  res.status(201).json(task);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const { title, description, priority } = req.body;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;

  await task.save();
  res.json(task);
});

const moveTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  const { columnId } = req.body;
  if (!columnId) {
    return res.status(400).json({ message: "columnId is required" });
  }

  await assertColumnOnBoard(task.boardId, columnId);

  task.columnId = columnId;
  task.order = await getNextTaskOrder(columnId);
  await task.save();

  res.json(task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }
  res.json({ message: "Task deleted" });
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
};
