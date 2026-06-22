const Board = require("../models/Board");
const Column = require("../models/Column");
const Task = require("../models/Task");
const asyncHandler = require("../middleware/asyncHandler");

async function assertBoardExists(boardId) {
  const board = await Board.findById(boardId);
  if (!board) {
    const error = new Error("Board not found");
    error.status = 404;
    throw error;
  }
  return board;
}

const addColumn = asyncHandler(async (req, res) => {
  await assertBoardExists(req.params.boardId);

  const lastColumn = await Column.findOne({ boardId: req.params.boardId })
    .sort({ order: -1 })
    .select("order");

  const column = await Column.create({
    boardId: req.params.boardId,
    name: req.body.name,
    order: lastColumn ? lastColumn.order + 1 : 0,
  });

  res.status(201).json(column);
});

const updateColumn = asyncHandler(async (req, res) => {
  const column = await Column.findOne({
    _id: req.params.columnId,
    boardId: req.params.boardId,
  });

  if (!column) {
    return res.status(404).json({ message: "Column not found" });
  }

  if (req.body.name !== undefined) {
    column.name = req.body.name;
  }
  if (req.body.order !== undefined) {
    column.order = req.body.order;
  }

  await column.save();
  res.json(column);
});

const deleteColumn = asyncHandler(async (req, res) => {
  const column = await Column.findOneAndDelete({
    _id: req.params.columnId,
    boardId: req.params.boardId,
  });

  if (!column) {
    return res.status(404).json({ message: "Column not found" });
  }

  await Task.deleteMany({ columnId: column._id });
  res.json({ message: "Column deleted" });
});

const reorderColumns = asyncHandler(async (req, res) => {
  await assertBoardExists(req.params.boardId);

  const { columnIds } = req.body;
  if (!Array.isArray(columnIds) || columnIds.length === 0) {
    return res.status(400).json({ message: "columnIds must be a non-empty array" });
  }

  const columns = await Column.find({ boardId: req.params.boardId });
  const columnIdSet = new Set(columns.map((c) => c._id.toString()));

  for (const id of columnIds) {
    if (!columnIdSet.has(id)) {
      return res.status(400).json({ message: `Invalid column id: ${id}` });
    }
  }

  await Promise.all(
    columnIds.map((id, index) =>
      Column.findByIdAndUpdate(id, { order: index })
    )
  );

  const updated = await Column.find({ boardId: req.params.boardId }).sort({
    order: 1,
  });
  res.json(updated);
});

module.exports = {
  addColumn,
  updateColumn,
  deleteColumn,
  reorderColumns,
};
