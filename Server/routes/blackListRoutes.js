const express = require("express");
const router = express.Router();
const BlackList = require("../models/blackListModel");

// 📌 Lấy danh sách Blacklist
router.get("/black", async (req, res) => {
    try {
        const blacklist = await BlackList.find({ type: "blacklist" });
        res.status(200).json(blacklist);
    } catch (error) {
        res.status(500).json({ error: "Lỗi khi lấy danh sách Blacklist!" });
    }
});

// 📌 Thêm mới vào Blacklist
router.post("/black", async (req, res) => {
    try {
        const { url_path, type } = req.body;
        if (!url_path || !type) {
            return res.status(400).json({ error: "Missing required information!" });
        }
        const newEntry = new BlackList({ url_path, type });
        await newEntry.save();
        res.status(201).json({ message: "Error retrieving the blacklist!" });
    } catch (error) {
        res.status(500).json({ error: "Error adding to the blacklist!" });
    }
});

// 📌 Cập nhật mục trong Blacklist
router.put("/black/:id", async (req, res) => {
    try {
        const { url_path } = req.body;
        await BlackList.findByIdAndUpdate(req.params.id, { url_path });
        res.status(200).json({ message: "Update successful!" });
    } catch (error) {
        res.status(500).json({ error: "Error updating the blacklist!" });
    }
});

// 📌 Xóa khỏi Blacklist
router.delete("/black/:id", async (req, res) => {
    try {
        await BlackList.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Deleted successful!" });
    } catch (error) {
        res.status(500).json({ error: "Failed to remove from the blacklist" });
    }
});

module.exports = router;
