import { MODULE_ID, updateCustomFeats } from "./feat-sections.js";
import { registerSettings } from "./settings.js";

Hooks.once('init', registerSettings);

Hooks.once("ready", updateCustomFeats);

window['pf2e-sf2e-extra-feat-slots'] = {
  generateSkillParagonFeat: generateSkillParagonFeat
}

async function generateSkillParagonFeat(skill) {
  let packFinder = [];

  if (game.system.id === "pf2e")
    packFinder.push("pf2e.feats-srd");
  if (game.modules.get("sf2e-anachronism")?.active)
    packFinder.push("sf2e-anachronism.feats");
  if (game.system.id === "sf2e")
    packFinder.push("sf2e.feats");
  if (game.modules.get("pf2e-anachronism")?.active)
    packFinder.push("pf2e-anachronism.feats");
  if (game.modules.get("pf2e-feats-plus")?.active)
    packFinder.push("pf2e-feats-plus.player-options");

  const packs = packFinder;

  const baseItemData = `{
    "name": "`+ skill.charAt(0).toUpperCase() + skill.slice(1) + ` Paragon",
    "type": "feat",
    "system": {
      "rules": [{
        "key": "ActiveEffectLike",
        "mode": "upgrade",
        "path": "system.skills.`+ skill + `.rank",
        "value": "ternary(gte(@actor.level, 15), 4, ternary(gte(@actor.level, 7), 3, ternary(gte(@actor.level, 3), 2, 1)))"
      }]
    }
  }`;

  let data = JSON.parse(baseItemData);

  const excluded = ["archetype", "dedication", "mythic", ...Object.keys(CONFIG.PF2E.classTraits)];
  const skillNames = Object.entries(CONFIG.PF2E.skills).map(([key, value]) => [
    key,
    game.i18n.localize(value.label).toLocaleLowerCase(game.i18n.lang)
  ]);

  for (const pack of packs) {
    const idx = await game.packs.get(pack).getIndex({
      fields: ["system.traits", "system.prerequisites.value", "system.level.value"]
    });

    const skillFeats = idx.filter(e => {
      const traits = e.system.traits?.value ?? [];
      return traits.includes("skill")
        && !traits.some(t => excluded.includes(t))
        && e.system.traits?.rarity === "common";
    });

    for (const featData of skillFeats) {
      const prerequisites = (featData.system.prerequisites?.value ?? [])
        .map(p => p?.value?.toLowerCase() ?? "");

      const skills = new Set();
      for (const prereq of prerequisites) {
        for (const [key, translated] of skillNames) {
          if (prereq.includes(key) || prereq.includes(translated)) skills.add(key);
        }
      }

      if (!skills.has(skill)) continue;

      data.system.rules.push({
        key: "GrantItem",
        uuid: featData.uuid,
        allowDuplicate: false,
        reevaluateOnUpdate: true,
        predicate: [{ gte: ["self:level", featData.system.level.value] }]
      });
    }
  }

  Item.create(data);
}

Handlebars.registerHelper("pf2eSf2eExtraFeatSlotsFormatTagLabel", function (value) {
  const locKey = CONFIG.PF2E.featCategories[value];
  const formattedLabel = game.i18n.localize(locKey);
  return formattedLabel;
});