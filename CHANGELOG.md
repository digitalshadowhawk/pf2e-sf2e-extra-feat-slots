# Changelog

## 0.3.0
- Standardized repo layout and release workflow
- Compendium pack source moved to `packs/_source/`
- Removed the unused `scripts/lib/lib.js` entry and the duplicate SCSS stylesheet
- Updated License
- Removed legacy settings from pre-0.1.0
- Fixed circular import
- Merged add and edit dialogs for custom feat sections
- Condensed presets to avoid repeat code
- Refined matching logic for prerequisite skills
- Updated API access format
- Updated removal macro listed in README.md  

## 0.2.4
- Fixed Skill Paragon feat generation logic

## 0.2.3
- Fixed feat slots being given the same ID when added at identical levels
- Added support for PF2e anachronism

## 0.2.2
- Verified on Foundry v14

## 0.2.1
- added support for Feats+
- improved localization support
- removed pre-made dummy feats compendiums for skill paragon
- separated the two remaining macros from a compendium into their own files for ease of editing

## 0.2.0
- added a macro and logic to generate dummy feats for Skill Paragon that adjusts based on what system and modules are enabled
- changed Skill Paragon feat slots to bonus feats rather than skill feats, to avoid them showing up in skill feat filtered lists in the compendium browser

## 0.1.1
- Added missing CSS

## 0.1.0
- added AppV2 window to settings to better enable custom feat sections -- feat type filters, custom level selection, and naming, as well as the option for multiple custom sections
- converted all current feat sections to presets that can be added through the new settings window
- hid all old settings for the module and added checks to disable them all and remove old feat sections

## 0.0.6
- Refactored settings registration for feat slots

## 0.0.5
- Added a Custom Feat section

## 0.0.4
- Added missing SF2e feats
- Minor macro bug fix

## 0.0.3
- Fixed a bug when disabling the SF2e section, and added a macro to remove old feat sections

## 0.0.2
- Added SF2e Skill Paragon feats (some still missing)

## 0.0.1
- Initial release with PF2e Skill Paragon feats