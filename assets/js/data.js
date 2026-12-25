/* Mini 4WD Lab — source data
 * Motor figures: Tamiya's official Mini 4WD Motor Comparison Guide
 * (all ranges are shown there at 2.4–3.0 V; RPM and current are at recommended load).
 * Tire diameters and product names: Tamiya official product pages.
 * Gear ratios: Tamiya official Gear Ratio Matching List.
 * Chassis layouts: Tamiya's official Mini 4WD Chassis & Compatible Parts Catalogs.
 */

export const MOTOR_GUIDE_URL = 'https://d7z22c0gz59ng.cloudfront.net/cms/images/stories/mini4eventinfo/guide/motorguide_en.jpg';
export const PRODUCT_BASE = 'https://www.tamiya.com/english/products/';

export const MOTORS = [
  // Single-shaft — standard Mini 4WD chassis
  {
    id: 'torque-tuned-2',
    item: '15484',
    name: 'Torque-Tuned 2',
    shortName: 'Torque-Tuned 2',
    layout: 'standard',
    family: 'tuned',
    rpm: [12300, 14700],
    torque: [1.6, 2.0],
    current: [1.7, 2.0],
    summary: 'Torque-led delivery for twisty courses, slopes and lots of turns.',
    aliases: ['torque tuned', 'torque', 'tuned', 'technical', 'slope', 'acceleration'],
  },
  {
    id: 'atomic-tuned-2',
    item: '15486',
    name: 'Atomic-Tuned 2',
    shortName: 'Atomic-Tuned 2',
    layout: 'standard',
    family: 'tuned',
    rpm: [12700, 14900],
    torque: [1.5, 1.8],
    current: [1.8, 2.2],
    summary: 'A balanced tuned motor for mixed courses and newcomers to tuning.',
    aliases: ['atomic tuned', 'atomic', 'tuned', 'balanced', 'mixed', 'all round'],
  },
  {
    id: 'rev-tuned-2',
    item: '15485',
    name: 'Rev-Tuned 2',
    shortName: 'Rev-Tuned 2',
    layout: 'standard',
    family: 'tuned',
    rpm: [13400, 15200],
    torque: [1.2, 1.5],
    current: [1.6, 2.0],
    summary: 'A rev-happy tuned motor for fast courses with long straights. Small-diameter tires recommended by Tamiya.',
    aliases: ['rev tuned', 'rev', 'tuned', 'speed', 'straights', 'high rev'],
  },
  {
    id: 'light-dash',
    item: '15455',
    name: 'Light-Dash',
    shortName: 'Light-Dash',
    layout: 'standard',
    family: 'dash',
    rpm: [14600, 17800],
    torque: [1.3, 1.9],
    current: [1.5, 2.2],
    summary: 'The middle ground between the Atomic-Tuned and Hyper-Dash 3, with efficient current draw.',
    aliases: ['light dash', 'dash', 'light', 'midrange', 'efficient', 'advanced'],
  },
  {
    id: 'hyper-dash-3',
    item: '15477',
    name: 'Hyper-Dash 3',
    shortName: 'Hyper-Dash 3',
    layout: 'standard',
    family: 'dash',
    rpm: [17200, 21200],
    torque: [1.4, 1.9],
    current: [1.6, 3.0],
    summary: 'A high-performance all-rounder that Tamiya says is at home on a wide variety of courses.',
    aliases: ['hyper dash 3', 'hyper dash', 'hd3', 'dash', 'all round', 'balanced', 'speed'],
  },
  {
    id: 'power-dash',
    item: '15317',
    name: 'Power-Dash',
    shortName: 'Power-Dash',
    layout: 'standard',
    family: 'dash',
    rpm: [19900, 23600],
    torque: [1.5, 2.0],
    current: [2.5, 3.3],
    summary: 'High torque for technical circuits and course sections with plenty of slope.',
    aliases: ['power dash', 'dash', 'torque', 'power', 'technical', 'slope', 'hill'],
  },
  {
    id: 'sprint-dash',
    item: '15318',
    name: 'Sprint-Dash',
    shortName: 'Sprint-Dash',
    layout: 'standard',
    family: 'dash',
    rpm: [20700, 27200],
    torque: [1.3, 1.8],
    current: [2.8, 3.8],
    summary: 'A high-rev motor built for long straights and top-end speed. Small-diameter tires recommended by Tamiya.',
    aliases: ['sprint dash', 'dash', 'sprint', 'top speed', 'high rev', 'straights', 'small diameter'],
  },
  {
    id: 'ultra-dash',
    item: '15307',
    name: 'Ultra-Dash',
    shortName: 'Ultra-Dash',
    layout: 'standard',
    family: 'dash',
    rpm: [20400, 27500],
    torque: [1.4, 1.9],
    current: [4.0, 5.0],
    summary: 'An all-out super-high-speed motor for experienced tuners and time attack. High current draw.',
    aliases: ['ultra dash', 'dash', 'ultra', 'maximum speed', 'time attack', 'open class'],
    raceNote: 'Not for use in official Tamiya races in Japan.',
  },
  {
    id: 'plasma-dash',
    item: '15186',
    name: 'Plasma-Dash',
    shortName: 'Plasma-Dash',
    layout: 'standard',
    family: 'dash',
    rpm: [25000, 28000],
    torque: [1.4, 1.9],
    current: [4.1, 5.2],
    summary: 'High revs and strong torque, with a heat-sink end bell. Tamiya flags it for advanced racers.',
    aliases: ['plasma dash', 'plasma', 'dash', 'maximum speed', 'time attack', 'heat sink', 'open class'],
    raceNote: 'Not for use in official Tamiya races in Japan.',
  },

  // Double-shaft — Mini 4WD PRO chassis only
  {
    id: 'torque-tuned-2-pro',
    item: '15487',
    name: 'Torque-Tuned 2 Motor PRO',
    shortName: 'Torque-Tuned 2 PRO',
    layout: 'pro',
    family: 'tuned',
    rpm: [12200, 14400],
    torque: [1.6, 1.8],
    current: [1.7, 2.0],
    summary: 'Double-shaft torque motor for PRO chassis on technical courses with turns and slopes.',
    aliases: ['torque tuned pro', 'torque tuned 2 pro', 'torque pro', 'pro', 'double shaft', 'tuned', 'technical'],
  },
  {
    id: 'atomic-tuned-2-pro',
    item: '15489',
    name: 'Atomic-Tuned 2 Motor PRO',
    shortName: 'Atomic-Tuned 2 PRO',
    layout: 'pro',
    family: 'tuned',
    rpm: [12300, 14500],
    torque: [1.6, 1.8],
    current: [1.5, 1.7],
    summary: 'Double-shaft balance of speed and torque for mixed courses in a PRO chassis.',
    aliases: ['atomic tuned pro', 'atomic tuned 2 pro', 'atomic pro', 'pro', 'double shaft', 'tuned', 'balanced', 'mixed'],
  },
  {
    id: 'rev-tuned-2-pro',
    item: '15488',
    name: 'Rev-Tuned 2 Motor PRO',
    shortName: 'Rev-Tuned 2 PRO',
    layout: 'pro',
    family: 'tuned',
    rpm: [13200, 14900],
    torque: [1.2, 1.5],
    current: [1.5, 1.8],
    summary: 'Double-shaft rev motor for high-speed PRO courses with lots of straights. Small-diameter tires recommended by Tamiya.',
    aliases: ['rev tuned pro', 'rev tuned 2 pro', 'rev pro', 'pro', 'double shaft', 'tuned', 'high rev', 'speed'],
  },
  {
    id: 'light-dash-pro',
    item: '15402',
    name: 'Light-Dash Motor PRO',
    shortName: 'Light-Dash PRO',
    layout: 'pro',
    family: 'dash',
    rpm: [14600, 17800],
    torque: [1.3, 1.9],
    current: [1.5, 2.2],
    summary: 'Midpoint between the Torque-Tuned 2 PRO and Hyper-Dash PRO; makes the most of alkaline batteries.',
    aliases: ['light dash pro', 'light pro', 'pro', 'double shaft', 'dash', 'efficient', 'midrange'],
  },
  {
    id: 'hyper-dash-pro',
    item: '15375',
    name: 'Hyper-Dash Motor PRO',
    shortName: 'Hyper-Dash PRO',
    layout: 'pro',
    family: 'dash',
    rpm: [17200, 21200],
    torque: [1.4, 1.9],
    current: [1.6, 3.0],
    summary: 'A balanced, high-performance PRO motor for advanced setups on a range of courses.',
    aliases: ['hyper dash pro', 'hyper pro', 'pro', 'double shaft', 'dash', 'all round', 'balanced', 'speed'],
  },
  {
    id: 'mach-dash-pro',
    item: '15433',
    name: 'Mach-Dash Motor PRO',
    shortName: 'Mach-Dash PRO',
    layout: 'pro',
    family: 'dash',
    rpm: [20000, 24500],
    torque: [1.3, 1.8],
    current: [2.6, 3.5],
    summary: 'High-rev, high-performance PRO motor for fast courses. Requires advanced setup knowledge; small-diameter tires recommended by Tamiya.',
    aliases: ['mach dash pro', 'mach dash', 'mach', 'pro', 'double shaft', 'dash', 'high speed', 'high rev', 'advanced'],
  },
];

/* Shaft layout is the hard compatibility boundary:
 * MS / MA / ME are midship double-shaft PRO chassis;
 * every other chassis listed here is a single-shaft standard chassis. */
export const CHASSIS = [
  { id: "fm-a", code: "FM-A", layout: "standard", drive: "front", specs: { length: 150, width: 97, wheelbase: 83, weight: 71, clearance: 2.5 }, summary: "Front-motor chassis with an aerodynamic lower deck, low-friction front skid bar and four standard rollers. Its forward weight bias suits undulating tracks." },
  { id: "ar", code: "AR", layout: "standard", drive: "rear", specs: { length: 155, width: 97, wheelbase: 82, weight: 123.5, clearance: 5 }, summary: "Durable rear-motor chassis with a low battery position, six rollers and an 82 mm wheelbase. A versatile base for tune-up parts." },
  { id: "super-xx", code: "Super XX", layout: "standard", drive: "rear", specs: { length: 153, width: 98, wheelbase: 84, weight: 119, clearance: 1.9 }, summary: "Evolved from the Super X with a wide roller setup, reinforced nose guard and extra side-stay options. A stable, tough rear-motor chassis." },
  { id: "super-ii", code: "Super-II", layout: "standard", drive: "rear", specs: { length: 150, width: 97, wheelbase: 80, weight: 115, clearance: 5.3 }, summary: "Next-generation Super-1 design with a reinforced bumper, two-switch rear stay and screw-secured cover. A highly adaptable rear-motor chassis." },
  { id: "vz", code: "VZ", layout: "standard", drive: "rear", specs: { length: 158, width: 98, wheelbase: 80, weight: 108.3, clearance: 2.5 }, summary: "Compact, lightweight rear-motor chassis with reinforced bumper and rear-stay mounts, plus moulded low-friction POM bearings." },
  { id: "vs", code: "VS", layout: "standard", drive: "rear", specs: { length: 145, width: 90, wheelbase: 80, weight: 113.8, clearance: 5 }, summary: "Lightweight, compact rear-motor chassis with a short wheelbase, hinged gear cover and battery holders for easy maintenance." },
  { id: "super-x", code: "Super X", layout: "standard", drive: "rear", specs: { length: 156, width: 92, wheelbase: 84, weight: 111.8, clearance: 5.2 }, summary: "Long-wheelbase, wide-tread rear-motor chassis with underside motor access and a rear stay secured at two points." },
  { id: "super-fm", code: "Super FM", layout: "standard", drive: "front", specs: { length: 144, width: 90, wheelbase: 83, weight: 117.2, clearance: 5.5 }, summary: "Front-motor evolution of the FM with a strengthened bumper, cooling ducts and the first rear roller stay." },
  { id: "super-tz-x", code: "Super TZ-X", layout: "standard", drive: "rear", specs: { length: 148, width: 90, wheelbase: 82, weight: 115.4, clearance: 5 }, summary: "Evolved Super TZ with a mid-length wheelbase, wide tread, extra front-bumper screw holes and a two-point rear stay." },
  { id: "super-tz", code: "Super TZ", layout: "standard", drive: "rear", specs: { length: 147, width: 90, wheelbase: 82, weight: 117.6, clearance: 5 }, summary: "Mid-length, wide-tread rear-motor chassis with low batteries, a flat underside and a tough bumper for high-speed stability." },
  { id: "super-1", code: "Super-1", layout: "standard", drive: "rear", specs: { length: 131, width: 90, wheelbase: 80, weight: 111.5, clearance: 5 }, summary: "Next-generation Zero chassis with removable side stays and a blend of speed and durability." },
  { id: "zero", code: "Zero", layout: "standard", drive: "rear", specs: { length: 131, width: 86, wheelbase: 80, weight: 109, clearance: 5 }, summary: "Short-wheelbase rear-motor chassis with dropped motor and battery positions plus helical crown gears for a lower centre of gravity." },
  { id: "type-5", code: "Type 5", layout: "standard", drive: "rear", specs: { length: 132, width: 86, wheelbase: 82, weight: 113, clearance: 6 }, summary: "Long-wheelbase rear-motor chassis with a flat underside and a thinner plastic moulding for light weight and stability." },
  { id: "type-4", code: "Type 4", layout: "standard", drive: "rear", specs: { length: 128, width: 86, wheelbase: 82, weight: 112, clearance: 7 }, summary: "Evolved Type 2 with a lowered battery position, long wheelbase and rear-biased weight for straight-line stability." },
  { id: "type-3", code: "Type 3", layout: "standard", drive: "rear", specs: { length: 127, width: 86, wheelbase: 80, weight: 115, clearance: 9 }, summary: "On-road version of the Type 1 with generous ground clearance, lightened covers and many setup options." },
  { id: "type-2", code: "Type 2", layout: "standard", drive: "rear", specs: { length: 128, width: 86, wheelbase: 82, weight: 113, clearance: 8 }, summary: "The first on-road Mini 4WD chassis, with large-diameter slick tyres and a long wheelbase for straight-line stability." },
  { id: "type-1", code: "Type 1", layout: "standard", drive: "rear", specs: { length: 127, width: 80.5, wheelbase: 80, weight: 109, clearance: 10 }, summary: "Early off-road-inspired chassis with high ground clearance and the tallest gear ratios." },
  { id: "fm", code: "FM", layout: "standard", drive: "front", specs: { length: 132, width: 86, wheelbase: 83, weight: 113, clearance: 7 }, summary: "Vintage front-motor chassis with a front-biased balance for undulating tracks." },
  { id: "ms", code: "MS", layout: "pro", drive: "mid", specs: { length: 152, width: 92, wheelbase: 80, weight: 124.7, clearance: 4 }, summary: "Three-piece direct-drive, double-shaft PRO chassis with an 80 mm wheelbase for cornering." },
  { id: "ma", code: "MA", layout: "pro", drive: "mid", specs: { length: 156, width: 97, wheelbase: 80, weight: 125.9, clearance: 2.2 }, summary: "Midship AERO double-shaft PRO chassis with a one-piece monocoque frame, six rollers and a rear skid bar." },
  { id: "me", code: "ME", layout: "pro", drive: "mid", specs: { length: 156, width: 97, wheelbase: 80, weight: 117, clearance: 2.5 }, summary: "Newer double-shaft PRO chassis balancing rigidity and flex, with six standard rollers and separate front and rear bumper parts." },
];
export const DEFAULT_CHASSIS_BY_LAYOUT = { standard: 'super-xx', pro: 'ma' };
export const DEFAULT_CHASSIS_BY_CLASS = { open: 'ms', stock: 'fm-a' };
export const DEFAULT_MOTOR_BY_LAYOUT = { standard: 'hyper-dash-3', pro: 'hyper-dash-pro' };
export const RACE_CLASSES = ['open', 'stock'];

/* Official baseline checked against Tamiya's English and Japanese regulations
 * (Stock Class added Dec 2025; latest listed revisions May 2026). Both classes
 * use the same official motor list and tire dimensions; Stock/B-Max tightens
 * modifications rather than the parts modelled by this calculator. */
export const OFFICIAL_MOTOR_NOTE = 'not-permitted';

/* Ratio compatibility from Tamiya's official Gear Ratio Matching List.
 * Ratios not listed for a chassis are treated as unavailable. */
export const GEAR_FIT = {
  'type-1': ['6.4', '11.2'],
  'type-2': ['4', '4.2', '5'],
  'type-3': ['6.4', '8.75', '11.2'],
  'type-4': ['4', '4.2', '5'],
  'zero': ['3.5', '4', '4.2', '5'],
  'fm': ['4', '4.2', '5'],
  'type-5': ['3.5', '4', '4.2', '5'],
  'super-1': ['3.5', '4', '4.2', '5'],
  'super-ii': ['3.5', '3.7', '4', '4.2', '5'],
  'super-fm': ['3.5', '4', '4.2', '5'],
  'super-tz': ['3.5', '3.7', '4', '4.2', '5'],
  'super-x': ['3.5', '3.7', '4', '4.2', '5'],
  'super-xx': ['3.5', '3.7', '4', '4.2', '5'],
  'vs': ['3.5', '3.7', '4', '4.2', '5'],
  'super-tz-x': ['3.5', '3.7', '4', '4.2', '5'],
  'ar': ['3.5', '3.7', '4', '4.2', '5'],
  'fm-a': ['3.5', '3.7', '4', '4.2', '5'],
  'vz': ['3.5', '3.7', '4', '4.2', '5'],
  'ms': ['3.5', '3.7', '4'],
  'ma': ['3.5', '3.7', '4'],
  'me': ['3.5', '3.7', '4'],
};

/* Counter/spur gear colour references from Tamiya's official matching chart.
 * PRO MS/MA/ME sets use different gear codes and colours for the same ratios. */
export const GEAR_COLOR_VARIANTS = {
  '3.5': {
    standard: [{ code: 'G17', colorName: 'Light blue', color: '#9bcfdf' }, { code: 'G18', colorName: 'Yellow', color: '#f4da3e' }],
    pro: [{ code: 'G21', colorName: 'Green', color: '#45b86b' }, { code: 'G22', colorName: 'Pink', color: '#f1a4c1' }],
    special15132: [{ code: '15132', colorName: 'Mustard', color: '#d6b143' }, { code: '15132', colorName: 'Mustard', color: '#d6b143' }],
    special15187: [{ code: '15187', colorName: 'Light grey', color: '#c9cdcf' }, { code: '15187', colorName: 'Light grey', color: '#c9cdcf' }],
  },
  '3.7': {
    standard: [{ code: 'G24', colorName: 'Green', color: '#45b86b' }, { code: 'G18', colorName: 'Yellow', color: '#f4da3e' }],
    pro: [{ code: 'G23', colorName: 'Yellow', color: '#f4da3e' }, { code: 'G22', colorName: 'Pink', color: '#f1a4c1' }],
  },
  '4': {
    standard: [{ code: 'G14', colorName: 'Black', color: '#292624' }, { code: 'G11', colorName: 'Light brown', color: '#d4bea4' }],
    pro: [{ code: 'G19', colorName: 'Blue', color: '#2f7fc3' }, { code: 'G20', colorName: 'Orange', color: '#ed9337' }],
  },
  '4.2': { standard: [{ code: 'G9', colorName: 'Red', color: '#d63036' }, { code: 'G11', colorName: 'Light brown', color: '#d4bea4' }] },
  '5': { standard: [{ code: 'G10', colorName: 'Blue', color: '#2f77be' }, { code: 'G6', colorName: 'Yellow-green', color: '#97c34a' }] },
  '6.4': { standard: [{ code: 'G5', colorName: 'Grey', color: '#a9acad' }, { code: 'G3', colorName: 'Green', color: '#409f63' }] },
  '8.75': { standard: [{ code: 'G7', colorName: 'Pink', color: '#e6a2c2' }, { code: 'G6', colorName: 'Yellow-green', color: '#97c34a' }] },
  '11.2': { standard: [{ code: 'G4', colorName: 'Yellow', color: '#f4da3e' }, { code: 'G3', colorName: 'Green', color: '#409f63' }] },
};

/* Comparative 1–5 star ratings from the supplied ROXAS Mini 4WD reference chart.
 * "standard" = the chart's SINGLE SHAFT MOTOR table; "pro" = DUAL SHAFT MOTOR.
 * The chart's single-shaft 4.1:1 row is mapped to the catalogue's 4.0:1 set (id '4').
 * These are guidance from that chart, not official Tamiya performance figures. */
export const GEAR_PERFORMANCE = {
  standard: {
    '3.5': { acceleration: 1, speed: 5, climbing: 1, advice: 'topSpeed' },
    '3.7': { acceleration: 2, speed: 4, climbing: 2, advice: 'speedBiased' },
    '4': { acceleration: 3, speed: 3, climbing: 3, advice: 'balanced', chartRatio: '4.1' },
    '4.2': { acceleration: 4, speed: 2, climbing: 4, advice: 'accelBiased' },
    '5': { acceleration: 5, speed: 1, climbing: 5, advice: 'accelClimb' },
  },
  pro: {
    '3.5': { acceleration: 1, speed: 5, climbing: 1, advice: 'topSpeed' },
    '3.7': { acceleration: 3, speed: 3, climbing: 3, advice: 'balanced' },
    '4': { acceleration: 5, speed: 1, climbing: 5, advice: 'accelClimb' },
  },
};

export const GEARS = [
  {
    id: '3.5',
    ratio: 3.5,
    label: '3.5 : 1',
    tag: 'Top speed',
    group: 'modern',
    gears: 'Counter G17 · Spur G18',
    summary: 'The quickest wheel speed in the modern set: fewer motor turns for every wheel revolution.',
  },
  {
    id: '3.7',
    ratio: 3.7,
    label: '3.7 : 1',
    tag: 'Speed',
    group: 'modern',
    gears: 'Counter G24 · Spur G18',
    summary: 'Slightly taller gearing than 4:1, with a small step toward top speed.',
  },
  {
    id: '4',
    ratio: 4.0,
    label: '4.0 : 1',
    tag: 'Fast all-round',
    group: 'modern',
    gears: 'Counter G14 · Spur G11',
    summary: 'A balanced step toward speed that still leaves room for the motor to pull.',
  },
  {
    id: '4.2',
    ratio: 4.2,
    label: '4.2 : 1',
    tag: 'Balanced',
    group: 'modern',
    gears: 'Counter G9 · Spur G11',
    summary: 'A common stock starting point and a useful middle gear for mixed course layouts.',
  },
  {
    id: '5',
    ratio: 5.0,
    label: '5.0 : 1',
    tag: 'Acceleration',
    group: 'modern',
    gears: 'Counter G10 · Spur G6',
    summary: 'More motor turns per wheel revolution: more wheel torque at a given motor output, but lower top speed.',
  },
  {
    id: '6.4',
    ratio: 6.4,
    label: '6.4 : 1',
    tag: 'Legacy torque',
    group: 'legacy',
    gears: 'Counter G5 · Spur G3',
    summary: 'An early-chassis ratio. Lower wheel speed and stronger multiplication of motor torque.',
  },
  {
    id: '8.75',
    ratio: 8.75,
    label: '8.75 : 1',
    tag: 'Legacy torque',
    group: 'legacy',
    gears: 'Counter G7 · Spur G6',
    summary: 'A very short early-chassis ratio for low-speed, torque-heavy setups.',
  },
  {
    id: '11.2',
    ratio: 11.2,
    label: '11.2 : 1',
    tag: 'Legacy torque',
    group: 'legacy',
    gears: 'Counter G4 · Spur G3',
    summary: 'The shortest ratio on the official matching chart. Highest torque multiplication and lowest wheel speed.',
  },
];

export const TIRES = [
  {
    id: 'low-friction-24',
    item: '15541',
    name: 'Low-Friction Narrow',
    shortName: '24 mm low-friction narrow',
    diameter: 24,
    compound: 'Low friction',
    shape: 'Narrow',
    family: 'small',
    summary: 'Small-diameter, low-friction narrow tire for sharp spool-up and a lower center of gravity.',
    aliases: ['24', '24mm', 'small', 'small diameter', 'narrow', 'low friction', 'low-friction', '3 spoke', '15541'],
  },
  {
    id: 'super-hard-26',
    item: '15542',
    name: 'Super-Hard Low-Profile',
    shortName: '26 mm super-hard low-profile',
    diameter: 26,
    compound: 'Super hard',
    shape: 'Low-profile',
    family: 'small',
    summary: 'Harder than kit-standard rubber, with lower grip for corner speed and less bounce after jumps.',
    aliases: ['26', '26mm', 'small diameter', 'low profile', 'low-profile', 'super hard', 'superhard', 'hard', '15542', 'y spoke'],
  },
  {
    id: 'low-friction-26',
    item: '15534',
    name: 'Low-Friction Low-Profile',
    shortName: '26 mm low-friction low-profile',
    diameter: 26,
    compound: 'Low friction',
    shape: 'Low-profile',
    family: 'small',
    summary: 'Less grip than even super-hard tires. Tamiya suggests fitting them front-only, on one side, or rear-only to tune balance.',
    aliases: ['26', '26mm', 'small diameter', 'low profile', 'low-profile', 'low friction', 'low-friction', 'hard compound', '15534', 'fin'],
  },
  {
    id: 'low-friction-31',
    item: '15544',
    name: 'Low-Friction Low-Profile',
    shortName: '31 mm low-friction low-profile',
    diameter: 31,
    compound: 'Low friction',
    shape: 'Low-profile',
    family: 'large',
    summary: 'Large-diameter tire for maximum speed potential. Its low-friction compound helps carry speed through corners.',
    aliases: ['31', '31mm', 'large', 'large diameter', 'low profile', 'low-profile', 'low friction', 'low-friction', '15544', 'dish'],
  },
  {
    id: 'low-friction-arched-31',
    item: '15546',
    name: 'Low-Friction Arched',
    shortName: '31 mm low-friction arched',
    diameter: 31,
    compound: 'Low friction',
    shape: 'Arched',
    family: 'large',
    summary: 'Large-diameter arched tire with a limited contact patch. Can be used front or rear to tune cornering and landings.',
    aliases: ['31', '31mm', 'large', 'large diameter', 'arched', 'arch', 'low friction', 'low-friction', 'contact patch', '15546', 'v spoke'],
  },
];

export const QUICK_SETUPS = [
  {
    id: 'balanced',
    name: 'Balanced club',
    hint: 'Mixed course',
    chassis: 'super-xx',
    motor: 'atomic-tuned-2',
    gear: '4.2',
    tire: 'super-hard-26',
    voltage: 3.0,
  },
  {
    id: 'technical',
    name: 'Technical',
    hint: 'Twisty & uphill',
    chassis: 'super-xx',
    motor: 'torque-tuned-2',
    gear: '5',
    tire: 'low-friction-24',
    voltage: 3.0,
  },
  {
    id: 'straights',
    name: 'Long straights',
    hint: 'Rev-led',
    chassis: 'super-xx',
    motor: 'rev-tuned-2',
    gear: '3.5',
    tire: 'super-hard-26',
    voltage: 3.0,
  },
  {
    id: 'speed-run',
    name: 'Top-speed run',
    hint: 'Open-class demo',
    chassis: 'super-xx',
    motor: 'hyper-dash-3',
    gear: '3.5',
    tire: 'low-friction-31',
    voltage: 3.0,
  },
];

export const DEFAULTS = {
  raceClass: 'open',
  chassis: 'ms',
  motor: 'hyper-dash-pro',
  gear: '3.5',
  tire: 'super-hard-26',
  voltage: 3.0,
  unit: 'kmh',
  customRpm: 19200,
  customDiameter: 28,
};

export const GUIDES = [
  {
    id: 'guide-ratios',
    title: 'Gear ratios & speed',
    subtitle: 'Field guide · Gearing',
    blurb: 'Why 3.5:1 spins the wheels faster than 5:1 — and why the shortest ratio is not always the quickest way round a track.',
    aliases: ['gear ratio', 'gear ratios', 'gears', 'transmission', '3.5', '3.7', '4.2', '5:1', 'acceleration', 'torque', 'straights', 'technical course'],
    target: '#field-notes',
    highlight: '#note-gears',
  },
  {
    id: 'guide-motors',
    title: 'Choosing a motor',
    subtitle: 'Field guide · Motors',
    blurb: 'Tuned or Dash? Single-shaft or PRO? How to match a motor to your chassis and the shape of the course.',
    aliases: ['motor', 'motors', 'motor choice', 'torque', 'rev', 'dash', 'tuned', 'atomic', 'hyper', 'sprint', 'power', 'plasma', 'pro motor'],
    target: '#field-notes',
    highlight: '#note-motor',
  },
  {
    id: 'guide-tires',
    title: 'Tire diameter, compound & grip',
    subtitle: 'Field guide · Tires',
    blurb: 'Small or large? Soft, hard or low-friction? What tire diameter changes, what compound changes, and what stays theoretical.',
    aliases: ['tire', 'tires', 'tyre', 'tyres', 'tier', 'tiers', 'sponge', 'reston', 'soft', 'hard', 'super hard', 'low friction', 'arched', 'narrow', 'low profile', 'wheel', 'grip', 'compound', 'diameter'],
    target: '#field-notes',
    highlight: '#note-tires',
  },
  {
    id: 'guide-math',
    title: 'The speed formula, step by step',
    subtitle: 'Explainer · The math',
    blurb: 'From motor RPM to wheel RPM to a single number in km/h — with the units cancellation shown.',
    aliases: ['formula', 'math', 'maths', 'calculation', 'calculate', 'equation', 'wheel rpm', 'rotational', 'revolution', 'circumference', 'theoretical speed', 'pi'],
    target: '#the-math',
    highlight: '#formula',
  },
  {
    id: 'guide-voltage',
    title: 'Voltage, RPM ranges & current draw',
    subtitle: 'Explainer · Power',
    blurb: 'Why a motor has a range instead of one RPM, and why battery choice, current draw and heat matter.',
    aliases: ['voltage', 'volts', 'battery', 'batteries', 'alkaline', 'current', 'amps', 'draw', 'heat', 'rpm range', '2.4', '3.0', 'power'],
    target: '#faq',
    open: 'faq-voltage',
  },
  {
    id: 'guide-pro',
    title: 'Standard vs PRO motors',
    subtitle: 'Explainer · Compatibility',
    blurb: 'PRO motors are double-shaft and fit only Mini 4WD PRO chassis. Standard motors are single-shaft and use the prop shaft.',
    aliases: ['standard vs pro', 'standard motor', 'pro', 'single shaft', 'double shaft', 'ms chassis', 'ma chassis', 'me chassis', 'chassis compatibility', 'propeller shaft'],
    target: '#faq',
    open: 'faq-pro',
  },
  {
    id: 'guide-rules',
    title: 'Race rules to check before you run',
    subtitle: 'Explainer · Rules',
    blurb: 'Official Tamiya rules cover motors, tire dimensions, chassis types and event-specific classes. Check before you race.',
    aliases: ['rules', 'regulation', 'regulations', 'legal', 'race', 'official', 'event', 'ultra dash', 'plasma dash', 'approved', 'stock class', '22', '35'],
    target: '#faq',
    open: 'faq-rules',
  },
];

export const FAQS = [
  {
    id: 'faq-speed',
    q: 'Is the speed shown a real-world prediction?',
    a: 'No. It is a steady-state, no-slip rolling estimate. It multiplies the motor\'s published RPM range by the gearing and tire circumference. A real car also loses speed to drivetrain friction, bearing drag, tire slip and deformation, changing voltage under load, motor heat and track conditions. Use it to compare setups on equal terms, not as a lap-time guarantee.',
  },
  {
    id: 'faq-pro',
    q: 'Can I use a PRO motor in a standard Mini 4WD chassis?',
    a: 'No. Mini 4WD PRO motors are double-shaft motors made for MS, MA and ME chassis, which drive the front and rear wheels directly. Standard Mini 4WD motors are single-shaft and drive through the propeller shaft. Tamiya\'s product pages state that the two motor families are not interchangeable. Use the layout badge beside each motor to check.',
  },
  {
    id: 'faq-voltage',
    q: 'Why does the motor RPM change with voltage?',
    a: 'A DC motor\'s speed rises with the voltage across it. Tamiya publishes a 2.4–3.0 V range for each motor, at recommended load. For preset motors, this calculator linearly interpolates between the published 2.4 V and 3.0 V RPM figures. That is a simple approximation across a small voltage window. A custom motor is scaled proportionally from its 3.0 V figure.',
  },
  {
    id: 'faq-rules',
    q: 'Which motors and tires are allowed in official races?',
    a: 'Rules vary by event and class. Tamiya\'s English regulations (revised December 2025) permit the kit-included normal motor and listed tuned and dash motors, with PRO machines restricted to kit-standard or PRO motors. Tires must be 22–35 mm in diameter and 8–26 mm wide. The official motor guide marks Ultra-Dash and Plasma-Dash as not for official races in Japan. Always check your event\'s current rules; this page is a tuning aid, not a rulebook.',
  },
  {
    id: 'faq-big-tire',
    q: 'Do bigger tires always make the car faster?',
    a: 'Not necessarily. At the same motor RPM and gear ratio, a larger diameter gives a higher calculated speed because one wheel turn covers more ground. In a real run, the bigger tire also loads the motor more, raises the center of gravity and changes acceleration. It may help on a long straight where the motor can pull it; it may hurt on a technical course. Tamiya\'s setup guide puts it simply: smaller diameters favor acceleration, larger ones boost top speed.',
  },
  {
    id: 'faq-custom',
    q: 'The motor or tire isn\'t listed. What can I do?',
    a: 'Switch the Motor Selector to “Custom motor” and enter its RPM at 3.0 V, or choose “Custom diameter” for any tire from 22 to 35 mm. That covers kit-standard motors, older motors and measured tire sizes. For custom motors, the calculator assumes RPM scales in proportion to voltage; for preset motors it uses Tamiya\'s published endpoints. Check that the custom motor physically fits your chassis.',
  },
];

export const SOURCES = [
  {
    label: 'Tamiya · Mini 4WD Setup Guide',
    note: 'Gearing, motor and tire tuning principles',
    url: 'https://www.tamiya.com/english/mini4wd/setupguide/setupguide.htm',
  },
  {
    label: 'Tamiya · Official Mini 4WD Motor Comparison Guide',
    note: 'RPM, torque and current ranges; standard vs PRO',
    url: MOTOR_GUIDE_URL,
  },
  {
    label: 'Tamiya · Official Mini 4WD Race Regulations',
    note: 'Revised December 2025 · machine and motor rules',
    url: 'https://www.tamiya.com/english/mini4wd/regulation.htm',
  },
  {
    label: 'Tamiya · Gear Ratio Matching List',
    note: 'Official gear ratio and chassis compatibility chart',
    url: 'https://d7z22c0gz59ng.cloudfront.net/cms/japan/mini4wd/mini4_regulation/2023_en_gr_table.pdf',
  },
];

// Vibration-damping parts cabinet entries. Official Tamiya product information.
export const DAMPERS = [
  {
    "id": "slimline-mass-damper",
    "item": "15501",
    "name": "Slimline Mass Damper Set",
    "form": "Slim barrel weights",
    "weight": "1.5 g × 2 / 3 g × 2",
    "material": "Brass weights; metal hardware",
    "summary": "Slim 7 mm barrels for tight zones where regular round weights will not fit.",
    "role": "Two barrel lengths let you tune damping and balance in clearance-critical areas without adding bulk: φ7×5.5 mm at 1.5 g and φ7×11.5 mm at 3 g.",
    "contents": "Two weights of each length, six fixing screws, four ball caps, nuts, washers, O-rings and a rubber damper tube.",
    "aliases": [
      "slimline",
      "slim",
      "barrel",
      "narrow",
      "compact",
      "clearance",
      "15501"
    ]
  },
  {
    "id": "heavy-mass-damper",
    "item": "15401",
    "name": "Mass Damper Set (Heavy)",
    "form": "Heavy ball weights",
    "weight": "8.8 g × 2",
    "material": "Brass weights; metal hardware; rubber tube",
    "summary": "Each weight is 8.8 g to calm excessive bounce after jumps and lane-change airtime.",
    "role": "Damps rebound after landing and steadies vertical movement at high speed, reducing the chance of leaving the track. Weight travel can be adjusted with the hex nuts and spacers, or locked in place.",
    "contents": "Two 8.8 g weights, long fixing screws, hex nuts, spacers, washers, a rubber tube and ball caps.",
    "aliases": [
      "heavy",
      "8.8g",
      "ball weight",
      "15401"
    ]
  },
  {
    "id": "standard-mass-damper",
    "item": "15392",
    "name": "Mass Damper Set",
    "form": "Round brass weights",
    "weight": "4.7 g × 2",
    "material": "Brass weights; stainless-steel screws; metal and rubber hardware",
    "summary": "The classic two-weight round set for front or rear bumper mounting.",
    "role": "Reduces vertical bounce when the car lands on climbs and dips, helping keep the tyres planted. The moderate 4.7 g weights suit general layouts and can be fitted at the front or rear to suit the setup.",
    "contents": "Two 4.7 g weights plus three each of 25 mm and 30 mm stainless-steel screws, with mounting hardware and rubber tube.",
    "aliases": [
      "standard",
      "normal",
      "round",
      "4.7g",
      "15392"
    ]
  },
  {
    "id": "adjustable-mass-damper",
    "item": "95324",
    "name": "Adjustable Mass Dampers (2.5 g Weights × 6)",
    "form": "Stackable disc weights",
    "weight": "2.5 g × 6 (15 g total)",
    "material": "Brass weights; aluminium spacers; metal hardware",
    "summary": "Six identical brass discs let you build the total damping mass your layout calls for.",
    "role": "A practical choice for courses with numerous elevation changes. Mix and match the number of discs to tune the mass at each mounting point; the set also includes 25 mm and 30 mm screws, 3 mm aluminium spacers and stabilizer balls.",
    "contents": "Six 2.5 g brass weights, two lengths of fixing screw, 3 mm aluminium spacers, stabilizer balls, nuts, washers and a rubber tube.",
    "aliases": [
      "adjustable",
      "2.5g",
      "disc",
      "discs",
      "limited",
      "95324"
    ]
  },
  {
    "id": "short-square-mass-damper",
    "item": "15517",
    "name": "Mass Damper Square Short (8 × 8 × 14 mm, 2 pcs.)",
    "form": "Compact square weights",
    "weight": "6.6 g each",
    "material": "Brass weights; metal hardware",
    "summary": "Short square brass weights that deliver a lot of mass in a very small footprint.",
    "role": "Each 6.6 g block adds concentrated damping where mounting length is limited. The compact shape is intended for MA, FM-A and AR chassis; some bodies may require modification.",
    "contents": "Two 8 × 8 × 14 mm brass weights, fixing screws, nuts, spring washers and a wrench.",
    "aliases": [
      "square",
      "short",
      "block",
      "compact",
      "6.6g",
      "15517"
    ],
    "url": "https://www.tamiya.com/japan/products/15517/index.html"
  },
  {
    "id": "ball-link-mass-damper",
    "item": "15478",
    "name": "Mass Damper Set w/Ball Connectors (Block Weight)",
    "form": "Pendulum block weight",
    "weight": "8.3 g",
    "material": "Brass block weight; FRP plate; glass-fibre-reinforced resin adjusters",
    "summary": "A ball-link pendulum damper built around a low-slung 6 × 6 × 32 mm block.",
    "role": "Uses ball links as pivots to move with and absorb landing shock on undulating tracks. Mounting the long block low helps lower the centre of gravity; the included FRP plate offers multiple mounting positions, and the glass-fibre-reinforced resin adjusters resist popping off on landing.",
    "contents": "One 8.3 g block weight, FRP mounting plate, ball connectors, glass-fibre-reinforced resin adjusters, rubber rings, screws, nuts and a wrench.",
    "aliases": [
      "ball link",
      "ball connector",
      "pendulum",
      "block weight",
      "low cg",
      "8.3g",
      "15478"
    ]
  },
  {
    "id": "side-mass-damper",
    "item": "15459",
    "name": "Side Mass Damper Set (for AR Chassis)",
    "form": "Bowl and cylinder weights",
    "weight": "Bowl 3.4 g × 2 / Cylinder 4.2 g × 2",
    "material": "Brass weights; FRP side plates; metal hardware",
    "summary": "A side-mounted balance kit with four compact weights and two FRP plates.",
    "role": "Improves landing stability with a split design that offers two bowl-shaped and two cylindrical dampers. Official compatible chassis include AR, FM-A, MA and Super XX; some chassis or bodies may require modification.",
    "contents": "Two FRP side plates, four mass dampers (two bowls and two cylinders), four stabilizer balls and mounting hardware.",
    "aliases": [
      "side",
      "bowl",
      "cylinder",
      "AR chassis",
      "3.4g",
      "4.2g",
      "15459"
    ]
  }
];

export const TIRE_ITEMS = ['15541', '15542', '15534', '15544', '15546'];
export const MOTOR_ITEMS = MOTORS.map((motor) => motor.item);
