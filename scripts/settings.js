import { MODULE_ID } from "./feat-sections.js";
import { BonusFeatsConfig } from "./BonusFeatsConfig.js";

export function registerSettings() {
  game.settings.registerMenu(MODULE_ID, "featsConfigEditor", {
    name: `${MODULE_ID}.SETTINGS.gameSettings.configure`,
    label: `${MODULE_ID}.SETTINGS.gameSettings.configure`,
    hint: `${MODULE_ID}.SETTINGS.gameSettings.instructions`,
    icon: "fas fa-wrench",
    type: BonusFeatsConfig,
    restricted: true
  });

  game.settings.register(MODULE_ID, "customFeatSections", {
    scope: "world",
    config: false,
    type: Object,
    default: []
  });
}