const { Router } = require("express");
const {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
} = require("../controllers/boardController");
const {
  addColumn,
  updateColumn,
  deleteColumn,
  reorderColumns,
} = require("../controllers/columnController");
const { createTask } = require("../controllers/taskController");

const router = Router();

router.get("/", getBoards);
router.post("/", createBoard);
router.get("/:id", getBoardById);
router.patch("/:id", updateBoard);
router.delete("/:id", deleteBoard);

router.post("/:boardId/columns", addColumn);
router.patch("/:boardId/columns/reorder", reorderColumns);
router.patch("/:boardId/columns/:columnId", updateColumn);
router.delete("/:boardId/columns/:columnId", deleteColumn);

router.post("/:boardId/columns/:columnId/tasks", createTask);

module.exports = router;
