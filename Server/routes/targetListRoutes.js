const express = require("express");
const router = express.Router();
const { handleValidationError } = require("../utils/ExceptionCatch");
const Target = require("../models/targetListModel");

// 📌 Get Target list with Parent info
router.get("/", async (req, res) => {
    try {
        const targetList = await Target.aggregate([
            {
                $lookup: {
                    from: "targets",            // Name of the parent collection (same as Target model)
                    localField: "parent_id",    // Field linking in the current collection
                    foreignField: "_id",        // Field linking in the parent collection
                    as: "parent_info"           // Name of the joined field
                }
            },
            {
                $addFields: {
                    parent: {
                        $cond: [
                            { $eq: ["$parent_id", null] }, "National level",  // When parent_id = null
                            {
                                $cond: [
                                    { $gt: [{ $size: "$parent_info" }, 0] },  // If parent exists
                                    {
                                        $concat: [
                                            { $arrayElemAt: ["$parent_info.target_name", 0] },
                                            " (",
                                            { $arrayElemAt: ["$parent_info.target_url", 0] },
                                            ")"
                                        ]
                                    },
                                    ""  // When not found
                                ]
                            }
                        ]
                    },
                    isNationalLevel: { 
                        $cond: { if: { $eq: ["$parent_id", null] }, then: 1, else: 0 }  // Mark national level
                    }
                }
            },
            { $sort: { isNationalLevel: -1, target_name: 1 } },  // National level first, then by name
            { $project: { parent_info: 0, isNationalLevel: 0 } }  // Remove temp fields
        ]);

        res.status(200).json(targetList);
    } catch (error) {
        console.error("Error fetching target list:", error.message);
        res.status(500).json({ message: "Error fetching target list!" });
    }
});

// 📌 Get national-level Targets (optionally exclude an ID)
router.get("/countries", async (req, res) => {
    try {
        const { excludeId } = req.query;

        // Build filter to exclude ID if provided
        const filter = { 
            $or: [{ parent_id: null }]
        };
        if (excludeId) {
            filter._id = { $ne: excludeId };
        }

        // Query national-level targets
        const targetList = await Target.find(filter, "_id target_name target_url");
        res.status(200).json(targetList);
    } catch (error) {
        console.error("Error fetching national-level targets:", error.message);
        res.status(500).json({ message: "Error fetching national-level targets!" });
    }
});

// 📌 Get Target list by parent_id
router.get("/targets", async (req, res) => {
    try {
        const { parent_id } = req.query;

        let query = { parent_id: { $exists: true, $ne: null } };
        // If parent_id is provided, filter by it
        if (parent_id) {
            query = { parent_id };
        }

        const targetList = await Target.find(query);
        res.status(200).json(targetList);
    } catch (error) {
        res.status(500).json({ message: "Error fetching child targets!" });
    }
});

// 📌 Create a new Target
router.post("/", async (req, res) => {
    try {
        const { target_name, target_url, parent_id } = req.body;
        if (!target_name || !target_url) {
            return res.status(400).json({ error: "Missing required information!" });
        }
        const newEntry = new Target({ target_name, target_url, parent_id });
        await newEntry.save();
        res.status(201).json({ message: "Added new target successfully!", data: newEntry });
    } catch (error) {
        res.status(500).json({ message: handleValidationError(error) });
    }
});

router.put("/:id", async (req, res) => {
    try {
        let { target_name, target_url, parent_id } = req.body;

        // Trim values if present
        target_name = target_name?.trim() || "";
        target_url = target_url?.trim() || "";

        await Target.findByIdAndUpdate(req.params.id, {
            target_name,
            target_url,
            parent_id
        });

        res.status(200).json({ message: "Updated target successfully!" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error updating target!" });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Find and delete the main target
        const deletedTarget = await Target.findByIdAndDelete(id);
        if (!deletedTarget) {
            return res.status(404).json({ message: "Target does not exist or has already been deleted!" });
        }

        // Find and delete child targets where parent_id equals the deleted ID
        const deletedChildren = await Target.deleteMany({ parent_id: id });

        res.status(200).json({ 
            message: `Deleted target and ${deletedChildren.deletedCount} child targets successfully!`,
        });
    } catch (error) {
        console.error("Error deleting target:", error.message);
        res.status(500).json({ message: "Error deleting target!" });
    }
});

module.exports = router;
