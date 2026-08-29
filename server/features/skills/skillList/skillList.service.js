const SkillList = require("./skillList.model");

const getSkills = async () => {
  const skills = await SkillList.find();
  return skills;
};

const createSkill = async ({ name, category }) => {
  const existing = await SkillList.findOne({
    name: { $regex: new RegExp(`^${name}$`, "i") },
  });
  if (existing) {
    throw new Error("The skill already exists");
  }
  const skill = await SkillList.create({ name, category });
  return skill;
};

module.exports = { getSkills, createSkill };
