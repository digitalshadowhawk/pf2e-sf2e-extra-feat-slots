import { MODULE_ID, updateCustomFeats } from "./feat-sections.js";
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const SLOTS_HINT = "Leaving this blank will not populate level based slots into the section. Otherwise, it expects a comma separated list. Entering the same number more than once will add additional slots at that level. Ex: 1, 1, 5, 7";

const ALL_LEVELS = Array.fromRange(20, 1);

const PRESETS = {
    ancestryParagon: [
        { suffix: "ancestry-paragon", label: "ancestryParagon.label", supported: ["ancestry"], levels: [1, 3, 7, 11, 15, 19] }
    ],
    skillParagon: [
        { suffix: "skill-paragon", label: "skillParagon.label", supported: ["bonus"], levels: [1] }
    ],
    magaambyaBenefits: [
        { suffix: "magaambya-branches", label: "magaambyaBenefits.categories.branchLabel", supported: ["bonus"], levels: [1] },
        { suffix: "magaambya-benefits", label: "magaambyaBenefits.categories.benefitsLabel", supported: ["bonus"], levels: ALL_LEVELS },
        { suffix: "magaambya-benefits-secondary", label: "magaambyaBenefits.categories.benefitsLabelSecondary", supported: ["bonus"], levels: ALL_LEVELS.filter((n) => n % 2 === 0) }
    ]
};

export class BonusFeatsConfig extends HandlebarsApplicationMixin(ApplicationV2) {
    constructor(object, options) {
        super(object, options);
        const moduleSettings = foundry.utils.duplicate(game.settings.get(MODULE_ID, "customFeatSections")) || [];
        this.featSections = moduleSettings || [];
    }

    static DEFAULT_OPTIONS = {
        id: "pf2e-sf2e-extra-feat-slots-edit-feat-sections",
        classes: ["edit-feat-sections", "pf2e-sf2e-extra-feat-slots"],
        window: {
            contentClasses: ["standard-form"],
            resizable: true,
            title: "pf2e-sf2e-extra-feat-slots.SETTINGS.config.title",
        },
        position: {
            width: 900
        },
        actions: {
            addSection: BonusFeatsConfig.addFeatSection,
            editSection: BonusFeatsConfig.editFeatSection,
            removeSection: BonusFeatsConfig.removeFeatSection,
            saveSections: BonusFeatsConfig.saveFeatSections,
            addPreset: BonusFeatsConfig.addPreset
        },
    };

    static PARTS = {
        main: {
            root: true,
            template: "modules/pf2e-sf2e-extra-feat-slots/templates/feat-config.hbs",
        }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        context.featSections = this.featSections;
        return context;
    }

    static addPreset() {
        const key = this.element.querySelector("#sectionPresets").value;
        for (const preset of PRESETS[key] ?? []) {
            const id = `${MODULE_ID}-${preset.suffix}`;
            if (this.featSections.some((s) => s.id === id)) continue;
            this.featSections.push({
                id,
                label: game.i18n.localize(`${MODULE_ID}.SETTINGS.${preset.label}`),
                supported: preset.supported,
                slots: preset.levels.map((level) => ({ id: foundry.utils.randomID(), level }))
            });
        }
        this.render();
    }

    static addFeatSection() {
        return this.#sectionDialog();
    }

    static editFeatSection(event, target) {
        return this.#sectionDialog(this.featSections.find((s) => s.id === target.dataset.sectionId));
    }

    static removeFeatSection(event, target) {
        this.featSections = this.featSections.filter((s) => s.id !== target.dataset.sectionId);
        this.render();
    }

    async #sectionDialog(section = null) {
        const { fields } = foundry.applications;
        const { StringField } = foundry.data.fields;
        const id = section?.id ?? `${MODULE_ID}-${foundry.utils.randomID()}`;

        const labelField = new StringField({ label: "Section Label", required: true })
            .toFormGroup({}, { name: "label", value: section?.label ?? "New Section" }).outerHTML;

        const options = Object.entries(CONFIG.PF2E.featCategories).map(([value, key]) => ({
            value,
            label: game.i18n.localize(key),
            selected: section?.supported?.includes(value) ?? false
        }));
        const supportedField = fields.createFormGroup({
            label: "Allowed Feat Types",
            input: fields.createMultiSelectInput({ type: "checkboxes", name: "supported", options })
        }).outerHTML;

        const slotsField = new StringField({ label: "Grant At Levels", hint: SLOTS_HINT })
            .toFormGroup({}, { name: "slots", value: section?.slots.map((s) => s.level).join(", ") ?? "" }).outerHTML;

        const data = await foundry.applications.api.DialogV2.wait({
            id: "pf2e-sf2e-extra-feat-slots-add-section-dialog",
            window: { title: section ? "Edit Section" : "Add Section" },
            position: { width: 600 },
            content: labelField + supportedField + slotsField,
            buttons: [{
                action: "save",
                label: section ? "Edit" : "Add",
                icon: section ? "fa-regular fa-pencil" : "fa-regular fa-plus",
                default: true,
                callback: (event, button) => new foundry.applications.ux.FormDataExtended(button.form).object
            }],
            rejectClose: false
        });
        if (!data) return;

        const levels = data.slots ? data.slots.split(/,\s*/).map(Number).sort((a, b) => a - b) : [];
        const updated = {
            id,
            label: data.label || "Custom Feat Section",
            supported: data.supported || [],
            slots: levels.map((level) => ({ id: `${id}-${foundry.utils.randomID()}`, level }))
        };

        const idx = this.featSections.findIndex((s) => s.id === id);
        if (idx === -1) this.featSections.push(updated);
        else this.featSections[idx] = updated;
        this.render();
    }

    static async saveFeatSections(event) {
        await game.settings.set(MODULE_ID, "customFeatSections", this.featSections); 
        await updateCustomFeats();
        ui.notifications.notify("Feat sections updated. Changes should be visible on all sheets immediately.");
        this.close();
    }
}