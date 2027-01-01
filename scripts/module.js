import { MODULE_ID, updateCustomFeats } from "./feat-sections.js";
import { registerSettings } from "./settings.js";

Hooks.once('init', registerSettings);

Hooks.once("ready", updateCustomFeats);

window['pf2e-sf2e-extra-feat-slots'] = {
  generateSkillParagonFeat: generateSkillParagonFeat
}

const FEAT_PACKS = [
  [() => game.system.id === "pf2e", "pf2e.feats-srd"],
  [() => game.modules.get("sf2e-anachronism")?.active, "sf2e-anachronism.feats"],
  [() => game.system.id === "sf2e", "sf2e.feats"],
  [() => game.modules.get("pf2e-anachronism")?.active, "pf2e-anachronism.feats"],
  [() => game.modules.get("pf2e-feats-plus")?.active, "pf2e-feats-plus.player-options"]
];

async function generateSkillParagonFeat(skill) {
  const data = {
    name: `${skill.capitalize()} Paragon`,
    type: "feat",
    system: {
      rules: [{
        key: "ActiveEffectLike",
        mode: "upgrade",
        path: `system.skills.${skill}.rank`,
        value: "ternary(gte(@actor.level, 15), 4, ternary(gte(@actor.level, 7), 3, ternary(gte(@actor.level, 3), 2, 1)))"
      }]
    }
  };

  const excluded = ["archetype", "dedication", "mythic", ...Object.keys(CONFIG.PF2E.classTraits)];
  const translated = game.i18n.localize(CONFIG.PF2E.skills[skill].label).toLocaleLowerCase(game.i18n.lang);
  const packs = FEAT_PACKS.filter(([test]) => test()).map(([, id]) => game.packs.get(id)).filter(Boolean);

  for (const pack of packs) {
    const index = await pack.getIndex({
      fields: ["system.traits", "system.prerequisites.value", "system.level.value"]
    });

    for (const feat of index) {
      const traits = feat.system.traits?.value ?? [];
      if (!traits.includes("skill") || traits.some((t) => excluded.includes(t))) continue;
      if (feat.system.traits?.rarity !== "common") continue;

      const needsSkill = (feat.system.prerequisites?.value ?? [])
        .map((p) => p?.value?.toLowerCase() ?? "")
        .some((p) => p.includes(skill) || p.includes(translated));
      if (!needsSkill) continue;

      data.system.rules.push({
        key: "GrantItem",
        uuid: feat.uuid,
        allowDuplicate: false,
        reevaluateOnUpdate: true,
        predicate: [{ gte: ["self:level", feat.system.level.value] }]
      });
    }
  }

  return Item.create(data);
} 

Handlebars.registerHelper("pf2eSf2eExtraFeatSlotsFormatTagLabel", function (value) {
  const locKey = CONFIG.PF2E.featCategories[value];
  const formattedLabel = game.i18n.localize(locKey);
  return formattedLabel;
});