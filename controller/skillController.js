const mongoose = require("mongoose");
const Skills = require("../models/Skils");

const createSkill = async (req, res) => {
  try {
    const { name, proficiency, description } = req.body;
    const newSkill = new Skills({
      skill: name,
      proficiency,
      description,
      order: 1,
    });

    const existingSkills = await Skills.find().sort({ order: 1, createdAt: -1 }).select("_id").lean();
    if (existingSkills.length > 0) {
      await Skills.bulkWrite(
        existingSkills.map((skill, index) => ({
          updateOne: {
            filter: { _id: skill._id },
            update: { $set: { order: index + 2 } },
          },
        })),
      );
    }
    await newSkill.save();
    res.status(201).json(newSkill);
  } catch (error) {
    res.status(500).json({ error: "Failed to create skill" });
  }
};

const getSkills = async (req, res) => {
  try {
    const skills = await Skills.find().sort({ order: 1, createdAt: -1 });
    res.status(200).json(skills);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve skills" });
  }
};

const getSkillById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const skill = await Skills.findById(id);
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    res.status(200).json(skill);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve skill" });
  }
};

const updateSkill = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, proficiency, description } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const skill = await Skills.findByIdAndUpdate(
      id,
      { skill: name, proficiency, description },
      { new: true },
    );

    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    res.status(200).json(skill);
  } catch (error) {
    res.status(500).json({ error: "Failed to update skill" });
  }
};

const reorderSkills = async (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (
      !Array.isArray(orderedIds) ||
      orderedIds.some((id) => !mongoose.Types.ObjectId.isValid(id)) ||
      new Set(orderedIds).size !== orderedIds.length
    ) {
      return res.status(400).json({ error: "Invalid skill order" });
    }

    const skillCount = await Skills.countDocuments();
    const matchingCount = await Skills.countDocuments({ _id: { $in: orderedIds } });
    if (skillCount !== orderedIds.length || matchingCount !== orderedIds.length) {
      return res.status(400).json({ error: "Skill order must include every skill" });
    }

    await Skills.bulkWrite(
      orderedIds.map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { order: index + 1 } },
        },
      })),
    );
    res.status(200).json({ message: "Skill order saved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save skill order" });
  }
};

const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid ID" });
    }
    const skill = await Skills.findByIdAndDelete(id);
    if (!skill) {
      return res.status(404).json({ error: "Skill not found" });
    }
    res.status(200).json({ message: "Skill deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete skill" });
  }
};

module.exports = {
  createSkill,
  getSkills,
  getSkillById,
  updateSkill,
  reorderSkills,
  deleteSkill,
};
