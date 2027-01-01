export const MODULE_ID = "pf2e-sf2e-extra-feat-slots";

const LEGACY_SECTION_IDS = [
  "ancestryParagon", "skillParagon", "magaambyaBranches",
  "magaambyaBenefits", "magaambyaBenefitsSecondary", "custom"
];

export async function updateCustomFeats() {
  if (!game.user.isGM) return;
  const custom = game.settings.get(MODULE_ID, "customFeatSections") ?? [];
  const current = game.settings.get(game.system.id, "campaignFeatSections") ?? [];
  const byId = new Map(custom.map((s) => [s.id, s]));

  const kept = current
    .filter((s) => !LEGACY_SECTION_IDS.includes(s.id))
    .filter((s) => !s.id.startsWith(`${MODULE_ID}-`) || byId.has(s.id))
    .map((s) => byId.get(s.id) ?? s);

  const keptIds = new Set(kept.map((s) => s.id));
  const next = [...kept, ...[...byId.values()].filter((s) => !keptIds.has(s.id))];

  if (JSON.stringify(next) !== JSON.stringify(current)) {
    await game.settings.set(game.system.id, "campaignFeatSections", next);
  }
}