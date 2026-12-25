// Locale metadata and the English UI dictionary.
// The translated catalogues in /assets/i18n are generated from this file, the
// source data, and the visible English text in index.html. Missing keys always
// fall back to English so the interface degrades gracefully.

export const DEFAULT_LOCALE = 'en';

export const LANGUAGES = [
  { code: 'en', bcp47: 'en', native: 'English', english: 'English', short: 'EN', target: 'en' },
  { code: 'ja', bcp47: 'ja', native: '日本語', english: 'Japanese', short: 'JA', target: 'ja' },
  { code: 'zh-Hant', bcp47: 'zh-Hant', native: '繁體中文', english: 'Traditional Chinese', short: '繁', target: 'zh-TW' },
  { code: 'zh-Hans', bcp47: 'zh-Hans', native: '简体中文', english: 'Simplified Chinese', short: '简', target: 'zh-CN' },
  { code: 'ko', bcp47: 'ko', native: '한국어', english: 'Korean', short: 'KO', target: 'ko' },
  { code: 'th', bcp47: 'th', native: 'ไทย', english: 'Thai', short: 'TH', target: 'th' },
  { code: 'vi', bcp47: 'vi', native: 'Tiếng Việt', english: 'Vietnamese', short: 'VI', target: 'vi' },
  { code: 'id', bcp47: 'id', native: 'Bahasa Indonesia', english: 'Indonesian', short: 'ID', target: 'id' },
  { code: 'ms', bcp47: 'ms', native: 'Bahasa Melayu', english: 'Malay', short: 'MS', target: 'ms' },
  { code: 'fil', bcp47: 'fil', native: 'Filipino', english: 'Filipino', short: 'FIL', target: 'tl' },
  { code: 'hi', bcp47: 'hi', native: 'हिन्दी', english: 'Hindi', short: 'HI', target: 'hi' },
  { code: 'bn', bcp47: 'bn', native: 'বাংলা', english: 'Bengali', short: 'BN', target: 'bn' },
];

const TAG_MAP = {
  en: 'en', ja: 'ja', ko: 'ko', th: 'th', vi: 'vi', id: 'id', in: 'id', ms: 'ms',
  fil: 'fil', tl: 'fil', hi: 'hi', bn: 'bn',
};

export function languageByCode(code) {
  return LANGUAGES.find((lang) => lang.code.toLowerCase() === String(code || '').toLowerCase()) || null;
}

/** Map a browser/BCP-47 language tag to one of our catalogues. */
export function mapLanguageTag(tag) {
  const raw = String(tag || '').trim().toLowerCase().replace(/_/g, '-');
  if (!raw) return null;
  if (raw === 'zh' || raw.startsWith('zh-')) {
    if (/(?:^|-)zh-(?:tw|hk|mo|hant)(?:-|$)/.test(raw) || raw === 'zh-hant') return 'zh-Hant';
    if (/(?:^|-)zh-(?:cn|sg|hans)(?:-|$)/.test(raw) || raw === 'zh-hans') return 'zh-Hans';
    return 'zh-Hans';
  }
  return TAG_MAP[raw.split('-')[0]] || null;
}

/** Pick the best supported locale from navigator.languages. */
export function detectBrowserLanguage(languages) {
  const list = Array.isArray(languages) ? languages : [languages];
  for (const tag of list) {
    const code = mapLanguageTag(tag);
    if (code) return code;
  }
  return DEFAULT_LOCALE;
}

/** Safe {0}, {1}… substitution; unknown placeholders are left untouched. */
export function formatString(template, vars) {
  if (template == null) return '';
  if (!vars) return String(template);
  return String(template).replace(/\{(\w+)\}/g, (whole, key) => (
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : whole
  ));
}

export const EN_UI = {
  'meta.title': 'Mini 4WD Lab — Tamiya tuning calculator & field guide',
  'meta.description': 'Mix a Tamiya Mini 4WD motor, gear ratio and tire, then see the theoretical speed and wheel RPM instantly. Search the motor, gear and tire library or read the tuning field guide.',
  'language.change': 'Change language',
  'language.changed': 'Language changed to {0}',
  'menu.open': 'Open navigation menu',
  'menu.close': 'Close navigation menu',

  'class.open': 'Open Class',
  'class.stock': 'Stock Class / B-Max',
  'class.openShort': 'Modified builds · Official Regulations',
  'class.stockShort': 'Limited modifications · Stock Class',
  'class.openBrief': 'Open Class · Full build within Tamiya’s Official Regulations: chassis cutting and holes, lightened parts and Tamiya grade-up parts are allowed (the original shape must remain identifiable). The official motor list applies to preset motors; custom RPM is always available. Chassis gear-fit and 22–35 mm tire diameter still apply.',
  'class.stockBrief': 'Stock Class / B-Max · Stock modification rules: no chassis cutting or shaving, no new screw holes and no part reshaping (limited official exceptions apply). Dash motors are allowed. Preset motors follow the same official list, while custom RPM is always available. Chassis gear-fit applies; only the five official tire sets are allowed.',

  'group.standard': 'Standard · single shaft',
  'group.pro': 'PRO · double shaft (MS / MA / ME only)',
  'option.motor': '{0} · {1}–{2} rpm',
  'option.customMotor': 'Custom motor · enter an RPM',
  'option.motorNotAllowed': '{0} · {1}–{2} rpm · not permitted',
  'option.customMotorNotAllowed': 'Custom motor · not on the official list',
  'chassis.name': '{0} chassis',
  'chassis.briefPro': '{0} · double-shaft PRO drive. Only compatible PRO motors can be selected.',
  'chassis.briefStandard': '{0} · single-shaft drive. Only compatible standard motors can be selected.',
  'chassis.announce': '{0} selected. Only compatible motors are available.',
  'chassis.drive.front': 'Front motor',
  'chassis.drive.mid': 'Midship',
  'chassis.drive.rear': 'Rear motor',
  'chassis.use': 'Use this chassis',
  'chassis.current': 'Current chassis',
  'chassis.ariaUse': 'Use {0} in the tune bench',
  'chassis.photoAlt': 'Official Tamiya chassis photo of {0}',
  'chassis.useNote': 'Pairs a compatible motor and legal gear',
  'chassis.currentNote': 'Selected in the tune bench',
  'chassis.spec.wheelbase': 'Wheelbase',
  'chassis.spec.weight': 'Weight',
  'chassis.spec.length': 'Length',
  'chassis.spec.width': 'Width',
  'chassis.spec.clearance': 'Ground clearance',
  'chassis.spec.gears': 'Approved ratios',
  'custom.motor': 'Custom motor',
  'custom.diameter': 'Custom diameter',
  'custom.tireLower': 'custom tire',
  'custom.tire': 'Custom tire',
  'custom.freeDiameter': 'Custom',
  'custom.freeTitle': 'Your own outer diameter',
  'custom.freeRange': '22–35 mm · rules range',

  'badge.standardChassis': 'Standard chassis',
  'badge.proChassisOnly': 'PRO chassis only',
  'badge.standardSingle': 'Standard · single shaft',
  'badge.proDouble': 'PRO · double shaft',
  'title.standardSingle': 'standard · single shaft',
  'title.proDouble': 'PRO · double shaft',
  'badge.tunedSeries': 'Tuned series',
  'badge.dashSeries': 'Dash series',
  'badge.tuned': 'Tuned',
  'badge.dash': 'Dash',
  'badge.notPermitted': 'Not permitted',
  'badge.modernRatio': 'Modern ratio',
  'badge.legacyRatio': 'Legacy · early chassis',
  'badge.smallDiameter': 'Small diameter',
  'badge.largeDiameter': 'Large diameter',

  'label.rpmAtLoad': 'RPM at load',
  'label.torque': 'Torque',
  'label.currentDraw': 'Current draw',
  'label.torqueAtLoad': 'Torque at load',
  'value.item': 'Item {0}',
  'value.itemArrow': 'Item {0} ↗',
  'motor.proDetailed': 'Double-shaft PRO motor: fits MS, MA and ME chassis only — not a standard single-shaft chassis.',
  'note.raceRestricted': 'Not for use in official Tamiya races in Japan. Check your event rules before racing.',
  'warning.pro': 'PRO motor: double-shaft design fits Mini 4WD PRO (MS, MA, ME) chassis only. Do not fit it to a standard single-shaft chassis.',

  'tire.briefCustom': '{0} mm outer diameter. Tamiya\'s official race rules allow 22–35 mm; double-check your event\'s class and width rule too.',
  'tire.briefNominal': 'Official nominal outer diameter: {0} mm.',
  'tire.stockOnly': 'Stock Class / B-Max allows Tamiya official tire sets only. Custom diameter is available in Open Class.',

  'toast.customMotor': 'Custom motor loaded — enter its RPM at 3.0 V',
  'toast.motorLoaded': '{0} loaded into the bench',
  'toast.gearLoaded': '{0} gear ratio loaded',
  'toast.customTire': 'Custom tire loaded — enter its outer diameter',
  'toast.tireLoaded': '{0} · {1} mm loaded',
  'toast.quickApplied': '{0} setup applied',
  'toast.classChanged': 'Class set to {0}',
  'toast.gearForChassis': 'Gear set to {0} to fit {1}.',
  'toast.gearNotFit': '{0} does not fit {1}.',
  'toast.motorNotPermitted': '{0} is not on Tamiya’s official permitted motor list.',
  'toast.tireForClass': 'Official tire sets only in Stock Class / B-Max. Tire set to {0}.',
  'toast.chassisChanged': '{0} selected. Motor set to {1}.',
  'toast.chassisForMotor': '{0} selected to match {1}.',
  'toast.reset': 'Default setup restored',
  'toast.copied': 'Setup copied — with a share link',
  'toast.copyFailed': 'Copy failed — select the setup text from the page',
  'announce.customMotor': 'Custom motor selected. Enter its rated RPM at 3.0 volts.',
  'announce.motorSelected': '{0} selected. {1}',
  'announce.proChassis': 'PRO chassis only.',
  'announce.standardChassis': 'Standard chassis.',
  'announce.opening': 'Opening {0}',
  'announce.loaded': 'Loaded {0}',

  'error.customRpmRequired': 'Enter a number from 1,000 to 60,000 rpm.',
  'error.customRpmRange': 'Keep the rated RPM between 1,000 and 60,000.',
  'error.customDiameterRequired': 'Enter a tire diameter from 22 to 35 mm.',
  'error.customDiameterRange': 'Keep the outer diameter between 22 and 35 mm.',

  'voltage.top': 'Top of rated range',
  'voltage.over': 'Above rated range · extrapolated',
  'voltage.midHigh': 'Mid-to-high rated voltage',
  'voltage.midLow': 'Mid-to-low rated voltage',
  'voltage.low': 'Bottom of rated range',

  'unit.spoken.kmh': 'kilometres per hour',
  'unit.spoken.mph': 'miles per hour',

  'result.subline': '{0} · {1} · {2} mm tire · {3} V',
  'result.window': '{0} – {1} {2}',
  'result.rangeAria': 'Battery voltage scale: 2.4 to 3.2 V. Marker at {4} V. Speed estimate over the scale: {0}–{1} {2}. Current estimate: {3} {2}.',
  'result.markerNote': 'Marker = your selected voltage: {0} V',
  'result.ratioAria': '{0} gear ratio — {1} {2}. Select this ratio.',
  'result.ratioAriaSelected': '{0} gear ratio — {1} {2}. Currently selected.',
  'result.announce': '{0} {1} theoretical speed at {2} volts. {3} wheel rpm.',
  'hero.note': 'at {0} V · scaled from the 3.0 V field',
  'hero.noteOver': 'at {0} V · extrapolated above rating',
  'warning.overVoltage': 'Above Tamiya’s published 3.0 V range: this is a theoretical extrapolation. Over-voltage can overheat or damage a motor; official race rules may not allow it.',
  'hero.gearLabel': '{0} gear',

  'worked.line': '{0} motor rpm ÷ {1} = {2} wheel rpm · {2} × π × {3} mm × 0.00006 = {4} km/h',
  'worked.lineWithMph': '{0} motor rpm ÷ {1} = {2} wheel rpm · {2} × π × {3} mm × 0.00006 = {4} km/h · {5} mph',
  'worked.noteTop': 'Tamiya\'s official {0} range is {1}–{2} rpm at 2.4–3.0 V (recommended load). This is the 3.0 V end of the published range.',
  'worked.noteBottom': 'Tamiya\'s official {0} range is {1}–{2} rpm at 2.4–3.0 V (recommended load). This is the conservative 2.4 V end.',
  'worked.noteInterpolated': 'At {0} V, the calculator interpolates {1} rpm between Tamiya\'s official {2} endpoints: {3} rpm at 2.4 V and {4} rpm at 3.0 V.',
  'worked.noteCustom': 'Custom motor: {0} rpm rated at 3.0 V, scaled in proportion to voltage. At {1} V the estimate is {2} rpm.',
  'worked.noteOver': 'At {0} V the calculator extrapolates {1} rpm beyond Tamiya’s published 3.0 V endpoint using the same slope. Treat this as a theoretical comparison only — it is not an official rating.',
  'worked.noteScaled': 'RPM scales with battery voltage from the 3.0 V field value: {2} rpm × {0} V ÷ 3.0 V = {1} rpm. Edit the Motor RPM at 3.0 V field to change the reference.',
  'worked.noteScaledOver': 'The field value is scaled above 3.0 V for comparison: {2} rpm × {0} V ÷ 3.0 V = {1} rpm. This is a theoretical extrapolation, not an official Tamiya rating.',

  'copy.header': 'Mini 4WD Lab — theoretical setup',
  'copy.class': 'Class: {0}',
  'copy.chassis': 'Chassis: {0}',
  'copy.motor': 'Motor: {0}',
  'copy.motorPreset': '{0} (Tamiya {1}; {2})',
  'copy.motorCustom': 'Custom motor · {0} rpm at 3.0 V',
  'copy.gear': 'Gear ratio: {0}',
  'copy.tires': 'Tires: {0}',
  'copy.tirePreset': '{0} mm {1} (Tamiya {2})',
  'copy.tireCustom': 'Custom diameter · {0} mm',
  'copy.supply': 'Battery voltage: {0} V',
  'copy.speed': 'Theoretical speed: {0} {1}',
  'copy.wheelExtra': ' · {0} wheel rpm',
  'copy.mphExtra': ' ({0} km/h)',
  'copy.formula': 'Formula: motor rpm ÷ gear ratio × π × tire diameter (mm) × 0.00006',

  'library.hints.motors': 'Tamiya official-list motors grouped by family. Dimmed entries are not permitted.',
  'library.hints.chassis': '21 Tamiya chassis with drive layout, official dimensions and approved gear ratios. Figures vary with setup and parts.',
  'library.hints.gears': 'Eight ratios from Tamiya\'s official matching list. Only sets approved for your current chassis are enabled.',
  'library.hints.tires': 'Five Tamiya tire sets, identified by their official outer diameter. Measure your own for custom.',
  'library.useMotor': 'Use this motor',
  'library.useRatio': 'Use this ratio',
  'library.useTires': 'Use these tires',
  'library.checkChassis': 'Check chassis fit',
  'library.gearNotFit': 'Not for {0}',
  'library.ariaUseMotor': 'Use {0} in the tune bench',
  'library.ariaUseRatio': 'Use {0} gear ratio in the tune bench',
  'library.ariaUseTire': 'Use {0} millimetre {1} in the tune bench',
  'library.ariaItem': 'Item {0} on Tamiya.com',
  'library.gearPairFallback': 'Confirm gear pairing on the official chart',
  'library.rpmRated': 'rpm · rated range',
  'library.outerDia': 'mm outer dia.',
  'library.legacySubtitle': 'Legacy ratio · confirm gear pairing',

  'search.countZero': '0 results for “{0}”',
  'search.countOne': '1 result for “{0}”',
  'search.countMany': '{0} results for “{1}”',
  'search.emptyCount': '{0} motors · {1} ratios · {2} tires · field guide',
  'search.emptyTitle': 'What are you tuning today?',
  'search.emptyCopy': 'Search a motor, gear ratio, tire or tuning topic. Every part can be loaded straight into the bench.',
  'search.noResultsTitle': 'No match for “{0}”.',
  'search.noResultsCopy': 'Try a shorter term, an item number, or one of these workshop favourites.',
  'search.suggestionsAria': 'Suggested searches',
  'search.suggestion.hyper': 'Hyper-Dash 3',
  'search.suggestion.ratio': '3.5 : 1',
  'search.suggestion.superHard': 'Super hard',
  'search.suggestion.pro': 'PRO motors',
  'search.suggestion.rules': 'Race rules',
  'search.suggestion.motor': 'motor',
  'search.suggestion.gear': 'gear',
  'search.suggestion.tire': 'tire',
  'search.suggestion.formula': 'formula',
  'search.suggestion.custom': 'custom',
  'search.group.motor': 'Motors',
  'search.group.gear': 'Gear ratios',
  'search.group.tire': 'Tire sets',
  'search.group.guide': 'Field notes & explainers',
  'search.meta.loadMotor': 'Load motor',
  'search.meta.loadRatio': 'Load ratio',
  'search.meta.loadTire': 'Load tire',
  'search.meta.openGuide': 'Open guide',
  'search.meta.read': 'Read',
  'search.meta.modern': 'Modern',
  'search.meta.legacy': 'Legacy',
  'search.title.gear': '{0} gear ratio',
  'search.title.tire': '{0} mm {1}',
  'search.guideCustom.title': 'Custom tire diameter',
  'search.guideCustom.subtitle': 'Bench tip · Measured tire size',
  'search.subtitle.motor': '{0} · {1}–{2} rpm · {3}',
  'search.subtitle.gear': '{0} · {1}',
  'search.subtitle.tire': '{0} · {1} · {2}',
  'gear.notFit': 'Not for this chassis',
  'gear.fitNote': 'Official gear sets for {0}. Greyed ratios do not fit this chassis.',
  'gear.tag.topSpeed': 'Top speed',
  'gear.tag.speedBiased': 'Speed',
  'gear.tag.balanced': 'Balanced',
  'gear.tag.accelBiased': 'Acceleration',
  'gear.tag.accelClimb': 'Accel+climb',
  'gear.performance.acceleration': 'Acceleration',
  'gear.performance.speed': 'Speed',
  'gear.performance.climbing': 'Climbing',
  'gear.performance.starAria': '{0}: {1} out of 5',
  'gear.performance.scale': '5 = strongest, 1 = weakest',
  'gear.performance.noRating': 'The reference chart does not include a star rating for this gear and layout.',
  'gear.performance.noOptions': 'The reference chart rates none of the ratios that fit this chassis.',
  'gear.performance.source': 'Stars transcribed from the supplied ROXAS Mini 4WD reference chart. Comparative guidance only — not official Tamiya ratings or a lap-time guarantee.',
  'gear.performance.chart.single': 'Single-shaft chart',
  'gear.performance.chart.dual': 'Dual-shaft chart',
  'gear.performance.chartAlias': 'Reference chart row: {0}:1 — applied to this 4.0:1 set.',
  'gear.advice.title': 'Gear advice',
  'gear.advice.ratingGroup': 'Performance ratings for {0}',
  'gear.advice.topSpeed': 'Top-speed gearing. Best for long straights and flat, open courses; acceleration and climbing pull are the weakest.',
  'gear.advice.speedBiased': 'Speed-leaning gearing. Suits flowing courses with few tight turns; it gives up some acceleration and climbing compared with the balanced gear.',
  'gear.advice.balanced': 'Balanced gearing. A strong starting point for mixed courses: acceleration, speed and climbing are scored evenly.',
  'gear.advice.accelBiased': 'Acceleration-leaning gearing. Quicker out of corners and stronger uphill than a balanced gear, with usable speed on short straights.',
  'gear.advice.accelClimb': 'Acceleration and climbing gearing. Best for technical, twisty or uphill layouts; top speed is the weakest.',
  'gear.advice.picks': 'Chart picks for {0}',
  'gear.advice.bestAllRound': 'Best all-round',
  'gear.advice.topSpeedPick': 'Top speed',
  'gear.advice.accelClimbPick': 'Accel + climbing',
  'motor.photoAlt': 'Official Tamiya product photo of {0}',

  "library.hints.dampers": "Seven Tamiya mass dampers for tuning landing bounce and stability. Product weights, materials and functions are based on official Tamiya product information.",
  "library.damperWeight": "Weight",
  "library.damperMaterial": "Material",
  "library.damperFunction": "Function",
  "library.damperContents": "In the set",
  "library.viewProduct": "Official product page",
  "library.damperNote": "Reference part · not used in the speed calculation",
  "search.group.damper": "Dampers",
  "search.meta.viewDamper": "View part",
  'sources.officialTamiya': 'Official Tamiya source ↗',

};
