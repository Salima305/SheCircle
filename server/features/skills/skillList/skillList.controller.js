const skillListService = require("./skillList.service");

const getSkills = async (req, res) => {
  try {
    const skill = await skillListService.getSkills();
    return res.status(200).json({ success: true, data: skill });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const createSkill = async (req, res) => {
  try {
    const skill = await skillListService.createSkill({
      name: req.body.name,
      category: req.body.category,
    });
    res.status(201).json({
      success: true,
      message: "Skill added successfully",
      data: skill,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { getSkills, createSkill };
