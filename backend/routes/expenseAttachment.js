const express = require("express");
const fs = require("fs");
const path = require("path");
const ExpenseAttachment = require("../models/expenseAttachments");
const verifyToken = require("../middleware/auth");

const router = express.Router();

// ✅ Upload Base64 image (can be uploaded before expense)
router.post("/upload", verifyToken, async (req, res) => {
  try {
    const { type, base64Image } = req.body;

    if (!type || !base64Image) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const userId = req.user.id;

    const matches = base64Image.match(/^data:(.+);base64,(.+)$/);
    if (!matches) return res.status(400).json({ message: "Invalid base64 image" });

    const mimeType = matches[1];
    const imageBuffer = Buffer.from(matches[2], "base64");
    const extension = mimeType.split("/")[1];

    const fileName = `receipt-${Date.now()}.${extension}`;
    const filePath = path.join(__dirname, "../uploads", fileName);

    fs.writeFileSync(filePath, imageBuffer);

    const attachment = new ExpenseAttachment({
      expenseId: null, // not linked yet
      userId,
      type,
      filePath: `/uploads/${fileName}`,
      fileName,
      fileSize: imageBuffer.length,
    });

    await attachment.save();

    res.status(201).json({ message: "Image uploaded successfully", attachment });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Failed to upload image" });
  }
});

// ✅ Link uploaded attachments to an expense
router.put("/link/:expenseId", verifyToken, async (req, res) => {
  try {
    const { attachmentIds } = req.body; // array of attachment _id
    const { expenseId } = req.params;

    await ExpenseAttachment.updateMany(
      { _id: { $in: attachmentIds }, userId: req.user.id },
      { expenseId }
    );

    res.json({ message: "Attachments linked successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to link attachments" });
  }
});

// ✅ Get attachments for an expense
router.get("/:expenseId", verifyToken, async (req, res) => {
  try {
    const attachments = await ExpenseAttachment.find({
      expenseId: req.params.expenseId,
      userId: req.user.id,
    });
    res.json(attachments);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ message: "Failed to fetch attachments" });
  }
});

module.exports = router;
