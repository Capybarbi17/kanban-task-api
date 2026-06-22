const express = require("express");
const cors = require("cors");
const boardRoutes = require("./routes/boardRoutes");
const taskRoutes = require("./routes/taskRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "Kanban Task API",
    status: "running",
    endpoints: {
      health: "GET /health",
      boards: "GET/POST /api/boards",
      boardById: "GET/PATCH/DELETE /api/boards/:id",
      tasks: "GET /api/tasks",
      taskById: "GET/PATCH/DELETE /api/tasks/:id",
    },
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/boards", boardRoutes);
app.use("/api/tasks", taskRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use(errorHandler);

module.exports = app;
