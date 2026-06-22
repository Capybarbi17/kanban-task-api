const { Router } = require("express");
const {
  getTasks,
  getTaskById,
  updateTask,
  moveTask,
  deleteTask,
} = require("../controllers/taskController");

const router = Router();

router.get("/", getTasks);
router.get("/:id", getTaskById);
router.patch("/:id", updateTask);
router.patch("/:id/move", moveTask);
router.delete("/:id", deleteTask);

module.exports = router;
