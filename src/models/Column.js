const mongoose = require("mongoose");

const columnSchema = new mongoose.Schema(
  {
    boardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Column name is required"],
      trim: true,
      maxlength: 50,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

columnSchema.index({ boardId: 1, order: 1 });

module.exports = mongoose.model("Column", columnSchema);
