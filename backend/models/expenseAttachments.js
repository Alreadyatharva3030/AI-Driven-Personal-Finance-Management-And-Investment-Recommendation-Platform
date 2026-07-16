const mongoose = require("mongoose");

const expenseAttachmentSchema = new mongoose.Schema(
  {
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "financemanagement",
      required: false, // optional
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    type: {
      type: String,
      enum: ["bill", "transaction_screenshot"],
      required: true,
    },
    filePath: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

expenseAttachmentSchema.index({ userId: 1, expenseId: 1 });

module.exports = mongoose.model("expenseattachments", expenseAttachmentSchema);
