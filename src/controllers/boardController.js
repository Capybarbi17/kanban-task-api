const Board = require("../models/Board");
const Column = require("../models/Column");
const Task = require("../models/Task");
const asyncHandler = require("../middleware/asyncHandler");

const DEFAULT_COLUMNS = ["To Do", "In Progress", "Done"];

async function getBoardWithDetails(boardId) {
  const board = await Board.findById(boardId);
  if (!board) {
    return null;
  }

  const columns = await Column.find({ boardId }).sort({ order: 1 });
  const tasks = await Task.find({ boardId }).sort({ order: 1 });

  const columnsWithTasks = columns.map((column) => ({
    ...column.toObject(),
    tasks: tasks.filter((task) => task.columnId.equals(column._id)),
  }));

  return {
    ...board.toObject(),
    columns: columnsWithTasks,
  };
}

const getBoards = asyncHandler(async (req, res) => {
  const boards = await Board.find().sort({ createdAt: -1 });
  res.json(boards);
});

const getBoardById = asyncHandler(async (req, res) => {
  const board = await getBoardWithDetails(req.params.id);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }
  res.json(board);
});

const createBoard = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const board = await Board.create({ name });

  const columns = await Column.insertMany(
    DEFAULT_COLUMNS.map((columnName, index) => ({
      boardId: board._id,
      name: columnName,
      order: index,
    }))
  );

  res.status(201).json({
    ...board.toObject(),
    columns: columns.map((column) => ({ ...column.toObject(), tasks: [] })),
  });
});

const updateBoard = asyncHandler(async (req, res) => {
  const board = await Board.findByIdAndUpdate(
    req.params.id,
    { name: req.body.name },
    { new: true, runValidators: true }
  );

  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  res.json(board);
});

const deleteBoard = asyncHandler(async (req, res) => {
  const board = await Board.findById(req.params.id);
  if (!board) {
    return res.status(404).json({ message: "Board not found" });
  }

  await Task.deleteMany({ boardId: board._id });
  await Column.deleteMany({ boardId: board._id });
  await board.deleteOne();

  res.json({ message: "Board deleted" });
});

module.exports = {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
};
