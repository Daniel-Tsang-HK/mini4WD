import {
  MOTORS, GEARS, TIRES, CHASSIS, DAMPERS, QUICK_SETUPS, DEFAULTS, GUIDES, SOURCES,
  RACE_CLASSES, GEAR_FIT, GEAR_COLOR_VARIANTS, GEAR_PERFORMANCE,
  DEFAULT_CHASSIS_BY_LAYOUT, DEFAULT_CHASSIS_BY_CLASS, DEFAULT_MOTOR_BY_LAYOUT,
  PRODUCT_BASE,
} from './data.js';
import {
  LANGUAGES, EN_UI, DEFAULT_LOCALE, languageByCode, mapLanguageTag,
  detectBrowserLanguage, formatString,
} from './i18n.js';

/* ────────────────────────────── helpers ────────────────────────────── */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const motorMap = new Map(MOTORS.map((m) => [m.id, m]));
const chassisMap = new Map(CHASSIS.map((c) => [c.id, c]));
const gearMap = new Map(GEARS.map((g) => [g.id, g]));
const tireMap = new Map(TIRES.map((t) => [t.id, t]));
const KMH_PER_MPH = 1.609344;
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentLanguage = languageByCode(DEFAULT_LOCALE);
let currentLocale = currentLanguage.code;
let localeData = { static: {}, ui: {}, data: {} };
const localeCache = new Map();

const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const fmtRange = (range) => `${range[0].toFixed(1)}–${range[1].toFixed(1)}`;
const trimNum = (n) => Number(n.toFixed(2)).toString();
const gearNum = (ratio) => Number.isInteger(ratio) ? ratio.toFixed(1) : String(ratio);
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const productUrl = (item) => `${PRODUCT_BASE}${item}/index.html`;

/** Translate a UI key, falling back to English if a catalogue is incomplete. */
function t(key, vars) {
  const has = localeData.ui && Object.prototype.hasOwnProperty.call(localeData.ui, key);
  return formatString(has ? localeData.ui[key] : (EN_UI[key] ?? key), vars);
}

function localMotor(motor) {
  if (!motor) return motor;
  if (motor.custom) return { ...motor, name: t('custom.motor'), shortName: t('custom.motor') };
  const tr = localeData.data?.motors?.[motor.id];
  return tr ? { ...motor, ...tr } : motor;
}
function localGear(gear) {
  const tr = gear && localeData.data?.gears?.[gear.id];
  return tr ? { ...gear, ...tr } : gear;
}
function localTire(tire) {
  if (!tire) return tire;
  if (tire.custom) {
    return { ...tire, name: t('custom.diameter'), shortName: t('custom.tireLower') };
  }
  const tr = localeData.data?.tires?.[tire.id];
  return tr ? { ...tire, ...tr } : tire;
}
function localDamper(damper) {
  const tr = damper && localeData.data?.dampers?.[damper.id];
  return tr ? { ...damper, ...tr, aliases: [...(damper.aliases || []), ...(tr.aliases || [])] } : damper;
}
function localQuick(setup) {
  const tr = setup && localeData.data?.quickSetups?.[setup.id];
  return tr ? { ...setup, ...tr } : setup;
}
function localChassis(chassis) {
  if (!chassis) return chassis;
  const tr = localeData.data?.chassis?.[chassis.id];
  return { ...chassis, ...(tr || {}), name: t('chassis.name', { 0: chassis.code }) };
}
function activeChassis() {
  return localChassis(chassisMap.get(state.chassis) || chassisMap.get(DEFAULTS.chassis));
}
function chassisName(id) {
  return localChassis(chassisMap.get(id) || chassisMap.get(DEFAULTS.chassis)).name;
}
function isMotorAllowed(motor) {
  return Boolean(motor) && !motor.custom && !motor.raceNote;
}
function isGearFit(gearId, chassis = activeChassis()) {
  return (GEAR_FIT[chassis.id] || []).includes(gearId);
}
function defaultGearForChassis(chassis = activeChassis()) {
  const allowed = GEAR_FIT[chassis.id] || [];
  return ['4.2', '3.5', '4', '3.7', '5', '6.4', '8.75', '11.2'].find((id) => allowed.includes(id)) || DEFAULTS.gear;
}
function gearVariantKey(gearId, chassis = activeChassis()) {
  if (chassis.layout === 'pro') return 'pro';
  if (gearId === '3.5') {
    if (['zero', 'type-5', 'super-1'].includes(chassis.id)) return 'special15132';
    if (chassis.id === 'super-fm') return 'special15187';
  }
  return 'standard';
}
function localGuide(guide) {
  const tr = guide && localeData.data?.guides?.[guide.id];
  return tr ? { ...guide, ...tr } : guide;
}
const localizedMotors = () => MOTORS.map(localMotor);
const localizedGears = () => GEARS.map(localGear);
const localizedTires = () => TIRES.map(localTire);
const localizedDampers = () => DAMPERS.map(localDamper);
const localizedChassis = () => CHASSIS.map(localChassis);
const localizedQuickSetups = () => QUICK_SETUPS.map(localQuick);
const localizedGuides = () => GUIDES.map(localGuide);

/* ────────────────────────────── state & math ────────────────────────────── */
const state = { ...DEFAULTS };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function activeMotor() {
  if (state.motor === 'custom') {
    return {
      id: 'custom',
      custom: true,
      layout: activeChassis().layout,
      name: t('custom.motor'),
      shortName: t('custom.motor'),
      rpm: [state.customRpm * 0.8, state.customRpm],
    };
  }
  return localMotor(motorMap.get(state.motor) || motorMap.get(DEFAULTS.motor));
}
function officialMidpoint(motor) {
  const raw = motor?.rpm;
  return raw ? Math.round((raw[0] + raw[1]) / 2) : DEFAULTS.customRpm;
}
function syncCustomRpmWithMotor() {
  if (state.motor !== 'custom') state.customRpm = officialMidpoint(activeMotor());
}
function activeGear() {
  return localGear(gearMap.get(state.gear) || gearMap.get(DEFAULTS.gear));
}
function activeTire() {
  if (state.tire === 'custom') {
    return {
      id: 'custom', custom: true, name: t('custom.diameter'),
      shortName: t('custom.tireLower'), diameter: state.customDiameter,
    };
  }
  return localTire(tireMap.get(state.tire) || tireMap.get(DEFAULTS.tire));
}

/** The visible Motor RPM at 3.0 V field is the working 3.0 V reference for any motor. */
function motorRpmAt(_motor, voltage) {
  return state.customRpm * (voltage / 3.0);
}

/** km/h = (motor rpm / gear ratio) × π × tire diameter (mm) × 0.00006 */
function speedKmh(rpm, ratio, diameterMm) {
  return (rpm / ratio) * Math.PI * diameterMm * 0.00006;
}
function speedForUnit(kmh) {
  return state.unit === 'mph' ? kmh / KMH_PER_MPH : kmh;
}
function unitLabel() {
  return state.unit === 'mph' ? 'mph' : 'km/h';
}
function computeSetup(motor = activeMotor(), gear = activeGear(), tire = activeTire()) {
  const rpm = motorRpmAt(motor, state.voltage);
  const wheelRpm = rpm / gear.ratio;
  const kmh = speedKmh(rpm, gear.ratio, tire.diameter);
  const display = speedForUnit(kmh);
  return { motor, gear, tire, rpm, wheelRpm, kmh, display };
}

/* ────────────────────────────── rendering choices ────────────────────────────── */
const setupForm = $('#setup-form');
const classOptions = $('#class-options');
const classBrief = $('#class-brief');
const chassisSelect = $('#chassis-select');
const chassisBrief = $('#chassis-brief');
const motorSelect = $('#motor-select');
const motorBrief = $('#motor-brief');
const customMotorFields = $('#custom-motor-fields');
const customRpm = $('#custom-rpm');
const customRpmError = $('#custom-rpm-error');
const customTireFields = $('#custom-tire-fields');
const customDiameter = $('#custom-diameter');
const customDiameterError = $('#custom-diameter-error');
const voltageInput = $('#voltage');
const voltageOutput = $('#voltage-value');
const voltageNote = $('#voltage-note');
const tireBrief = $('#tire-brief');
const gearNote = $('#gear-note');
const gearAdvice = $('#gear-advice');
const quickSetups = $('#quick-setups');
const ratioBars = $('#ratio-bars');

function populateChassisSelect() {
  if (!chassisSelect) return;
  chassisSelect.innerHTML = '';
  const standard = document.createElement('optgroup');
  standard.label = t('group.standard');
  const pro = document.createElement('optgroup');
  pro.label = t('group.pro');
  for (const raw of CHASSIS) {
    const chassis = localChassis(raw);
    const option = document.createElement('option');
    option.value = chassis.id;
    option.textContent = chassis.name;
    (chassis.layout === 'pro' ? pro : standard).appendChild(option);
  }
  chassisSelect.append(standard, pro);
}

function populateMotorSelect() {
  motorSelect.innerHTML = '';
  const standard = document.createElement('optgroup');
  standard.label = t('group.standard');
  const pro = document.createElement('optgroup');
  pro.label = t('group.pro');
  const chassis = activeChassis();
  for (const motor of localizedMotors()) {
    const option = document.createElement('option');
    option.value = motor.id;
    option.textContent = isMotorAllowed(motor)
      ? t('option.motor', { 0: motor.name, 1: fmtInt(motor.rpm[0]), 2: fmtInt(motor.rpm[1]) })
      : t('option.motorNotAllowed', { 0: motor.name, 1: fmtInt(motor.rpm[0]), 2: fmtInt(motor.rpm[1]) });
    option.disabled = motor.layout !== chassis.layout || !isMotorAllowed(motor);
    (motor.layout === 'pro' ? pro : standard).appendChild(option);
  }
  standard.disabled = chassis.layout !== 'standard';
  pro.disabled = chassis.layout !== 'pro';
  const custom = document.createElement('option');
  custom.value = 'custom';
  custom.textContent = t('option.customMotor');
  custom.disabled = false;
  motorSelect.append(standard, pro, custom);
}

function renderQuickSetups() {
  quickSetups.innerHTML = localizedQuickSetups().map((setup) => (
    `<button class="quick-btn" type="button" data-quick="${setup.id}" aria-pressed="false"><span>${esc(setup.name)}</span><i>${esc(setup.hint)}</i></button>`
  )).join('');
}

function gearPhotoFile(part, index) {
  const stem = /^G/i.test(part.code) ? part.code.toLowerCase() : `${part.code}-${index === 0 ? 'counter' : 'spur'}`;
  return `${stem}.webp`;
}
function gearCogHtml(part, index) {
  const src = new URL(`../img/gears/${gearPhotoFile(part, index)}`, import.meta.url).href;
  const label = `${part.code} · ${part.colorName}`;
  return `<img class="gear-cog ${index === 0 ? 'counter' : 'spur'}" src="${src}" width="512" height="512" alt="${esc(label)}" title="${esc(label)}" loading="lazy" decoding="async">`;
}
function gearPartsHtml(gear, chassis) {
  const variants = GEAR_COLOR_VARIANTS[gear.id] || {};
  const parts = variants[gearVariantKey(gear.id, chassis)] || variants.standard || [];
  return parts.map((part, index) => `<span class="gear-part">${gearCogHtml(part, index)}<span class="gear-code">${esc(part.code)}</span></span>`).join('');
}
function gearOptionHtml(gear, chassis) {
  const available = isGearFit(gear.id, chassis);
  return `<label class="gear-option${available ? '' : ' is-unavailable'}" for="gear-${gear.id}">
    <input type="radio" name="gear" id="gear-${gear.id}" value="${gear.id}"${available ? '' : ' disabled'}>
    <span class="gear-box">
      <span class="gear-ratio">${gearNum(gear.ratio)}<small>:1</small></span>
      <span class="gear-tag">${esc(available ? gearShortTag(gear, chassis) : t('gear.notFit'))}</span>
      <span class="gear-parts">${gearPartsHtml(gear, chassis)}</span>
    </span>
  </label>`;
}
function renderGearChoices() {
  const chassis = activeChassis();
  const modern = localizedGears().filter((g) => g.group === 'modern');
  const legacy = localizedGears().filter((g) => g.group === 'legacy');
  $('#gear-options-modern').innerHTML = modern.map((gear) => gearOptionHtml(gear, chassis)).join('');
  $('#gear-options-legacy').innerHTML = legacy.map((gear) => gearOptionHtml(gear, chassis)).join('');
}

const GEAR_METRICS = ['acceleration', 'speed', 'climbing'];
function gearPerformance(gearId, chassis = activeChassis()) {
  return GEAR_PERFORMANCE[chassis.layout]?.[gearId] || null;
}
function gearShortTag(gear, chassis = activeChassis()) {
  const performance = gearPerformance(gear.id, chassis);
  return performance ? t(`gear.tag.${performance.advice}`) : gear.tag;
}
function gearStarRowHtml(metric, score) {
  const label = t(`gear.performance.${metric}`);
  return `<div class="gear-rating-row">
    <span class="gear-rating-label">${esc(label)}</span>
    <span class="gear-stars" role="img" aria-label="${esc(t('gear.performance.starAria', { 0: label, 1: score }))}"><span class="stars-on">${'★'.repeat(score)}</span><span class="stars-off">${'☆'.repeat(5 - score)}</span></span>
  </div>`;
}
function gearRatingHtml(gear, chassis = activeChassis()) {
  const performance = gearPerformance(gear.id, chassis);
  if (!performance) return '';
  return `<div class="gear-rating" role="group" aria-label="${esc(t('gear.advice.ratingGroup', { 0: gear.label }))}">
    ${GEAR_METRICS.map((metric) => gearStarRowHtml(metric, performance[metric])).join('')}
  </div>`;
}
function gearAdvicePicksHtml(rated, currentGear, chassis) {
  const scores = {
    bestAllRound: (r) => Math.min(r.performance.acceleration, r.performance.speed, r.performance.climbing) * 100
      + r.performance.acceleration + r.performance.speed + r.performance.climbing,
    topSpeed: (r) => r.performance.speed * 100 + r.performance.acceleration * 10 + r.performance.climbing,
    accelClimb: (r) => (r.performance.acceleration + r.performance.climbing) * 100 + r.performance.speed,
  };
  const labels = {
    bestAllRound: 'gear.advice.bestAllRound',
    topSpeed: 'gear.advice.topSpeedPick',
    accelClimb: 'gear.advice.accelClimbPick',
  };
  const pick = (kind) => [...rated].sort((a, b) => scores[kind](b) - scores[kind](a))[0];
  return `<div class="gear-picks">
    <p class="gear-picks-label">${esc(t('gear.advice.picks', { 0: chassis.name }))}</p>
    <div class="gear-pick-list">
      ${Object.keys(scores).map((kind) => {
        const choice = pick(kind);
        return `<button type="button" class="gear-pick${choice.gear.id === currentGear.id ? ' is-current' : ''}" data-suggest-gear="${choice.gear.id}" data-pick="${kind}">
          <span>${esc(t(labels[kind]))}</span><strong>${esc(choice.gear.label)}</strong>
        </button>`;
      }).join('')}
    </div>
  </div>`;
}
function gearAdviceHtml(gear, chassis = activeChassis()) {
  const performance = gearPerformance(gear.id, chassis);
  const chartLabel = t(chassis.layout === 'pro' ? 'gear.performance.chart.dual' : 'gear.performance.chart.single');
  const rated = GEARS
    .filter((g) => isGearFit(g.id, chassis) && gearPerformance(g.id, chassis))
    .map((g) => ({ gear: localGear(g), performance: gearPerformance(g.id, chassis) }));
  const picks = rated.length ? gearAdvicePicksHtml(rated, gear, chassis) : '';
  if (!performance) {
    return `<div class="gear-advice-head"><strong class="gear-advice-title">${esc(t('gear.advice.title'))}</strong><span class="gear-advice-chart">${esc(chartLabel)}</span></div>
      <p class="gear-advice-copy">${esc(t('gear.performance.noRating'))}</p>
      ${rated.length ? picks : `<p class="gear-advice-copy gear-advice-quiet">${esc(t('gear.performance.noOptions'))}</p>`}
      <p class="gear-advice-source">${esc(t('gear.performance.source'))}</p>`;
  }
  const alias = performance.chartRatio
    ? `<p class="gear-advice-alias">${esc(t('gear.performance.chartAlias', { 0: performance.chartRatio }))}</p>`
    : '';
  return `<div class="gear-advice-head">
      <div><span class="gear-advice-kicker">${esc(t('gear.advice.title'))}</span><strong class="gear-advice-ratio">${esc(gear.label)}</strong></div>
      <span class="gear-advice-chart">${esc(chartLabel)}</span>
    </div>
    ${gearRatingHtml(gear, chassis)}
    <p class="gear-advice-copy">${esc(t(`gear.advice.${performance.advice}`))}</p>
    ${alias}
    ${picks}
    <p class="gear-advice-source">${esc(t('gear.performance.scale'))} · ${esc(t('gear.performance.source'))}</p>`;
}
function renderGearAdvice(gear, chassis) {
  if (gearAdvice) gearAdvice.innerHTML = gearAdviceHtml(gear, chassis);
}

function tireOptionHtml(tire) {
  return `<label class="tire-option" for="tire-${tire.id}">
    <input type="radio" name="tire" id="tire-${tire.id}" value="${tire.id}">
    <span class="tire-box">
      <span class="tire-ring" style="--d:${tire.diameter}"></span>
      <span class="tire-size">${tire.diameter}<small>mm</small></span>
      <span class="tire-name">${esc(tire.name)}</span>
      <span class="tire-shape">${esc(tire.compound)} · ${esc(tire.shape)}</span>
    </span>
  </label>`;
}
function renderTireChoices() {
  const custom = `<label class="tire-option tire-option--custom" for="tire-custom">
    <input type="radio" name="tire" id="tire-custom" value="custom">
    <span class="tire-box">
      <span class="tire-ring" style="--d:26" aria-hidden="true">+</span>
      <span class="tire-size">${esc(t('custom.freeDiameter'))}</span>
      <span class="tire-name">${esc(t('custom.freeTitle'))}</span>
      <span class="tire-shape">${esc(t('custom.freeRange'))}</span>
    </span>
  </label>`;
  $('#tire-options').innerHTML = localizedTires().map(tireOptionHtml).join('') + (state.raceClass === 'open' ? custom : '');
}

function renderRatioBarShell() {
  const ordered = [...GEARS].sort((a, b) => a.ratio - b.ratio);
  ratioBars.innerHTML = ordered.map((gear) => `<button type="button" class="ratio-row" data-ratio="${gear.id}" aria-pressed="false" aria-label="${esc(t('result.ratioAria', { 0: gear.label, 1: '0.0', 2: unitLabel() }))}">
    <span class="ratio-label">${gearNum(gear.ratio)}<small>:1</small></span>
    <span class="ratio-track"><span class="ratio-fill" style="--w:0%"></span></span>
    <span class="ratio-speed">0.0</span>
  </button>`).join('');
}

function normalizeChassisAndMotor() {
  if (!chassisMap.has(state.chassis)) state.chassis = DEFAULTS.chassis;
  const chassis = chassisMap.get(state.chassis);
  const motor = motorMap.get(state.motor);
  let motorChanged = false;
  if (state.motor !== 'custom' && (!motor || motor.layout !== chassis.layout || !isMotorAllowed(motor))) {
    state.motor = DEFAULT_MOTOR_BY_LAYOUT[chassis.layout];
    motorChanged = true;
  }
  syncCustomRpmWithMotor();
  let gearChanged = false;
  if (!isGearFit(state.gear, chassis)) {
    state.gear = defaultGearForChassis(chassis);
    gearChanged = true;
  }
  let tireChanged = false;
  if (state.tire === 'custom' && state.raceClass !== 'open') {
    state.tire = DEFAULTS.tire;
    tireChanged = true;
  } else if (state.tire !== 'custom' && !tireMap.has(state.tire)) {
    state.tire = DEFAULTS.tire;
    tireChanged = true;
  }
  return { motorChanged, gearChanged, tireChanged };
}

/* ────────────────────────────── sync controls from state ────────────────────────────── */
function syncControls() {
  for (const radio of $$('input[name="race-class"]', setupForm)) radio.checked = radio.value === state.raceClass;
  if (chassisSelect) chassisSelect.value = activeChassis().id;
  motorSelect.value = state.motor;
  for (const radio of $$('input[name="gear"]', setupForm)) radio.checked = radio.value === state.gear;
  for (const radio of $$('input[name="tire"]', setupForm)) radio.checked = radio.value === state.tire;
  voltageInput.value = state.voltage.toFixed(2);
  customRpm.value = String(state.customRpm);
  customDiameter.value = String(state.customDiameter);
  customRpm.removeAttribute('aria-invalid');
  customDiameter.removeAttribute('aria-invalid');
  customRpmError.textContent = '';
  customDiameterError.textContent = '';
  syncCustomVisibility();
  for (const button of $$('[data-unit]', $('#result-panel'))) {
    button.setAttribute('aria-pressed', String(button.dataset.unit === state.unit));
  }
}
function syncCustomVisibility() {
  customMotorFields.hidden = false;
  customTireFields.hidden = state.tire !== 'custom';
}

/* ────────────────────────────── briefs & warnings ────────────────────────────── */
function renderClassChoices() {
  if (!classOptions) return;
  classOptions.innerHTML = RACE_CLASSES.map((id) => `<label class="class-option" for="class-${id}">
    <input type="radio" name="race-class" id="class-${id}" value="${id}">
    <span class="class-box"><strong>${esc(t(`class.${id}`))}</strong></span>
  </label>`).join('');
}
function renderClassBrief() {
  if (!classBrief) return;
  classBrief.textContent = t(state.raceClass === 'stock' ? 'class.stockBrief' : 'class.openBrief');
}
function renderChassisBrief(chassis) {
  if (!chassisBrief) return;
  chassisBrief.textContent = t(chassis.layout === 'pro' ? 'chassis.briefPro' : 'chassis.briefStandard', { 0: chassis.name });
}
function renderMotorBrief(motor) {
  if (motor.custom) {
    motorBrief.hidden = true;
    motorBrief.innerHTML = '';
    return;
  }
  motorBrief.hidden = false;
  const layoutLabel = motor.layout === 'pro' ? t('badge.proChassisOnly') : t('badge.standardChassis');
  const familyLabel = motor.family === 'tuned' ? t('badge.tunedSeries') : t('badge.dashSeries');
  const itemHtml = motor.item === '15186'
    ? `<span class="badge badge-item">${esc(t('value.item', { 0: motor.item }))}</span>`
    : `<a class="badge badge-item" href="${productUrl(motor.item)}" target="_blank" rel="noopener noreferrer">${esc(t('value.itemArrow', { 0: motor.item }))}</a>`;
  motorBrief.innerHTML = `<div class="brief-head">
      <span class="brief-name">${esc(motor.shortName)}</span>
      <span class="badge badge-${motor.layout === 'pro' ? 'pro' : 'standard'}">${esc(layoutLabel)}</span>
      <span class="badge badge-${motor.family}">${esc(familyLabel)}</span>
      ${itemHtml}
    </div>
    <p class="brief-copy">${esc(motor.summary)}</p>
    <dl class="spec-strip">
      <div><dt>${esc(t('label.rpmAtLoad'))}</dt><dd>${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])}</dd></div>
      <div><dt>${esc(t('label.torque'))}</dt><dd>${fmtRange(motor.torque)} mN·m</dd></div>
      <div><dt>${esc(t('label.currentDraw'))}</dt><dd>${fmtRange(motor.current)} A</dd></div>
    </dl>
    ${motor.layout === 'pro' ? `<p class="motor-race-note is-pro">${esc(t('motor.proDetailed'))}</p>` : ''}
    ${motor.raceNote ? `<p class="motor-race-note">${esc(t('note.raceRestricted'))}</p>` : ''}`;
}
function renderTireBrief(tire) {
  const stockNote = state.raceClass === 'stock' ? `<p class="tire-rule-note">${esc(t('tire.stockOnly'))}</p>` : '';
  if (tire.custom) {
    tireBrief.innerHTML = `${stockNote}<strong>${esc(t('custom.tire'))}:</strong> ${esc(t('tire.briefCustom', { 0: trimNum(tire.diameter) }))}`;
    return;
  }
  tireBrief.innerHTML = `${stockNote}<strong>${esc(tire.name)} · ${esc(t('value.item', { 0: tire.item }))}:</strong> ${esc(tire.summary)} <span aria-hidden="true">${esc(t('tire.briefNominal', { 0: trimNum(tire.diameter) }))}</span>`;
}

const voltageCopy = (value) => {
  if (value > 3.001) return t('voltage.over');
  if (value >= 2.95) return t('voltage.top');
  if (value >= 2.75) return t('voltage.midHigh');
  if (value >= 2.55) return t('voltage.midLow');
  return t('voltage.low');
};

/* ────────────────────────────── main UI update ────────────────────────────── */
let announceTimer = 0;
function announce(message) {
  window.clearTimeout(announceTimer);
  announceTimer = window.setTimeout(() => {
    $('#sr-status').textContent = message;
  }, 380);
}

let hasRendered = false;
let resultFeedbackTimer = 0;
const numberTweens = new WeakMap();

/** Tween a number after an interaction; initial render and reduced motion stay instant. */
function animateNumber(el, target, formatter, animate = true, duration = 460) {
  if (!el) return;
  const existing = numberTweens.get(el);
  if (existing?.raf) cancelAnimationFrame(existing.raf);
  const from = Number(el.dataset.numeric);
  el.dataset.numeric = String(target);
  if (!animate || !Number.isFinite(from) || RM.matches || Math.abs(target - from) < 0.0001) {
    el.textContent = formatter(target);
    numberTweens.delete(el);
    return;
  }
  const startedAt = performance.now();
  const tween = { raf: 0 };
  const tick = (now) => {
    const p = clamp((now - startedAt) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatter(from + (target - from) * eased);
    if (p < 1) tween.raf = requestAnimationFrame(tick);
    else {
      el.textContent = formatter(target);
      numberTweens.delete(el);
    }
  };
  tween.raf = requestAnimationFrame(tick);
  numberTweens.set(el, tween);
}
function pulseResult(animate = true) {
  if (!animate || RM.matches) return;
  const card = $('#result-panel');
  if (!card) return;
  card.classList.add('is-updating');
  window.clearTimeout(resultFeedbackTimer);
  resultFeedbackTimer = window.setTimeout(() => card.classList.remove('is-updating'), 340);
}
function unitSpoken() {
  return state.unit === 'mph' ? t('unit.spoken.mph') : t('unit.spoken.kmh');
}

function updateAll({ shouldAnnounce = true, animate = true } = {}) {
  const calc = computeSetup();
  const { motor, gear, tire, rpm, wheelRpm, kmh, display } = calc;
  const label = unitLabel();
  const displayText = display.toFixed(1);
  const motorRpm24 = motorRpmAt(motor, 2.4);
  const motorRpm32 = motorRpmAt(motor, 3.2);
  const lowSpeed = speedForUnit(speedKmh(motorRpm24, gear.ratio, tire.diameter));
  const highSpeed = speedForUnit(speedKmh(motorRpm32, gear.ratio, tire.diameter));
  const canAnimate = animate && hasRendered;

  // Headline output
  const speedReadout = $('.speed-readout');
  animateNumber($('#speed-value'), display, (value) => value.toFixed(1), canAnimate);
  $('#speed-unit-label').textContent = label;
  speedReadout.classList.toggle('is-long', displayText.length >= 5);
  $('#result-subline').textContent = t('result.subline', {
    0: motor.custom ? t('custom.motor') : motor.shortName,
    1: gear.label, 2: trimNum(tire.diameter), 3: state.voltage.toFixed(1),
  });
  animateNumber($('#motor-rpm-output'), rpm, (value) => fmtInt(value), canAnimate);
  animateNumber($('#wheel-rpm-output'), wheelRpm, (value) => fmtInt(value), canAnimate);

  // Voltage window & marker
  $('#result-window').textContent = t('result.window', { 0: lowSpeed.toFixed(1), 1: highSpeed.toFixed(1), 2: label });
  const rangeEl = $('.result-range');
  const markerPct = clamp(((state.voltage - 2.4) / 0.8) * 100, 0, 100);
  rangeEl.style.setProperty('--marker', `${Math.round(markerPct * 100) / 100}%`);
  rangeEl.setAttribute('aria-label', t('result.rangeAria', {
    0: lowSpeed.toFixed(1), 1: highSpeed.toFixed(1), 2: label, 3: displayText, 4: state.voltage.toFixed(2),
  }));
  $('#result-range-note').textContent = t('result.markerNote', { 0: state.voltage.toFixed(1) });

  // Ratio sweep
  $('#sweep-unit').textContent = label;
  const ordered = [...localizedGears()].sort((a, b) => a.ratio - b.ratio);
  const sweeps = ordered.map((g) => {
    const speed = speedForUnit(speedKmh(rpm, g.ratio, tire.diameter));
    return { gear: g, speed };
  });
  const maxSweep = Math.max(...sweeps.map((s) => s.speed), 0.001);
  for (const row of $$('.ratio-row', ratioBars)) {
    const item = sweeps.find((s) => s.gear.id === row.dataset.ratio);
    if (!item) continue;
    const selected = item.gear.id === state.gear;
    row.setAttribute('aria-pressed', String(selected));
    row.setAttribute('aria-label', t(selected ? 'result.ratioAriaSelected' : 'result.ratioAria', {
      0: item.gear.label, 1: item.speed.toFixed(1), 2: label,
    }));
    const fill = $('.ratio-fill', row);
    if (fill) fill.style.setProperty('--w', `${Math.max(2.5, (item.speed / maxSweep) * 100)}%`);
    const speedEl = $('.ratio-speed', row);
    if (speedEl) speedEl.textContent = `${item.speed.toFixed(1)} ${label === 'mph' ? 'mph' : ''}`.trim();
  }

  // Unit buttons
  for (const button of $$('[data-unit]', $('#result-panel'))) {
    button.setAttribute('aria-pressed', String(button.dataset.unit === state.unit));
  }

  // Briefs & warnings
  renderClassBrief();
  renderChassisBrief(activeChassis());
  if (gearNote) gearNote.textContent = t('gear.fitNote', { 0: activeChassis().name });
  renderGearAdvice(gear, activeChassis());
  renderMotorBrief(motor);
  renderTireBrief(tire);
  const warnings = [];
  if (motor.raceNote) warnings.push(t('note.raceRestricted'));
  if (state.voltage > 3.001) warnings.push(t('warning.overVoltage'));
  const warningEl = $('#result-warning');
  if (warnings.length) {
    warningEl.hidden = false;
    $('#result-warning-text').textContent = warnings.join(' ');
  } else {
    warningEl.hidden = true;
    $('#result-warning-text').textContent = '';
  }

  // Motor select special option & custom visibility
  if (motorSelect.value !== state.motor) motorSelect.value = state.motor;
  syncCustomVisibility();

  // Voltage visuals
  const pct = clamp(((state.voltage - 2.4) / 0.8) * 100, 0, 100);
  voltageInput.style.setProperty('--voltage-pct', `${pct}%`);
  voltageOutput.textContent = `${state.voltage.toFixed(1)} V`;
  voltageNote.textContent = voltageCopy(state.voltage);

  // Hero art & quick setups
  animateNumber($('#hero-motor-rpm'), rpm, (value) => fmtInt(value), canAnimate);
  const heroMotorNote = $('#hero-motor-note');
  if (heroMotorNote) heroMotorNote.textContent = t(state.voltage > 3.001 ? 'hero.noteOver' : 'hero.note', { 0: state.voltage.toFixed(2) });
  animateNumber($('#hero-wheel-rpm'), wheelRpm, (value) => fmtInt(value), canAnimate);
  $('#hero-gear-label').textContent = t('hero.gearLabel', { 0: gear.label });
  for (const button of $$('.quick-btn', quickSetups)) {
    const setup = QUICK_SETUPS.find((q) => q.id === button.dataset.quick);
    const active = setup
      && setup.chassis === state.chassis
      && setup.motor === state.motor
      && setup.gear === state.gear
      && setup.tire === state.tire
      && Math.abs(setup.voltage - state.voltage) < 0.001;
    button.setAttribute('aria-pressed', String(Boolean(active)));
  }

  // Live worked example in the math section
  const wheelRounded = fmtInt(wheelRpm);
  const workedVars = {
    0: fmtInt(rpm), 1: gearNum(gear.ratio), 2: wheelRounded, 3: trimNum(tire.diameter), 4: kmh.toFixed(1),
  };
  const line = state.unit === 'mph'
    ? t('worked.lineWithMph', { ...workedVars, 5: (kmh / KMH_PER_MPH).toFixed(1) })
    : t('worked.line', workedVars);
  $('#worked-example-line').textContent = line;
  $('#worked-example-note').textContent = t(state.voltage > 3.001 ? 'worked.noteScaledOver' : 'worked.noteScaled', {
    0: state.voltage.toFixed(2), 1: fmtInt(rpm), 2: fmtInt(state.customRpm),
  });

  if (shouldAnnounce) {
    announce(t('result.announce', {
      0: displayText, 1: unitSpoken(), 2: state.voltage.toFixed(2), 3: fmtInt(wheelRpm),
    }));
  }
  if (canAnimate) pulseResult(true);
  hasRendered = true;
}

/* ────────────────────────────── URL state ────────────────────────────── */
function writeStateToUrl() {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();
  params.set('class', state.raceClass);
  params.set('chassis', state.chassis);
  params.set('motor', state.motor);
  params.set('gear', state.gear);
  params.set('tire', state.tire);
  params.set('v', trimNum(state.voltage));
  params.set('lang', currentLocale);
  if (state.unit === 'mph') params.set('unit', 'mph');
  if (state.motor === 'custom') params.set('rpm', String(state.customRpm));
  if (state.tire === 'custom') params.set('dia', trimNum(state.customDiameter));
  url.search = params.toString();
  try {
    window.history.replaceState(null, '', url);
  } catch {
    /* file:// or a sandboxed preview may disallow History API; the bench still works. */
  }
}

function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const classParam = params.get('class');
  if (RACE_CLASSES.includes(classParam)) state.raceClass = classParam;
  const chassisParam = params.get('chassis');
  if (chassisMap.has(chassisParam)) state.chassis = chassisParam;
  const motorParam = params.get('motor');
  if (motorMap.has(motorParam)) state.motor = motorParam;
  else if (motorParam === 'custom') {
    state.motor = 'custom';
    const rpmRaw = params.get('rpm');
    const rpm = rpmRaw === null || rpmRaw === '' ? NaN : Number(rpmRaw);
    if (Number.isFinite(rpm)) state.customRpm = clamp(Math.round(rpm), 1000, 60000);
  }
  const gearParam = params.get('gear');
  if (gearMap.has(gearParam)) state.gear = gearParam;
  const tireParam = params.get('tire');
  if (tireMap.has(tireParam)) state.tire = tireParam;
  else if (tireParam === 'custom') {
    state.tire = 'custom';
    const dia = Number(params.get('dia'));
    if (Number.isFinite(dia)) state.customDiameter = clamp(Math.round(dia * 100) / 100, 22, 35);
  }
  const vRaw = params.get('v');
  const vParam = vRaw === null ? NaN : Number(vRaw);
  if (Number.isFinite(vParam)) state.voltage = clamp(Math.round(vParam * 20) / 20, 2.4, 3.2);
  if (params.get('unit') === 'mph') state.unit = 'mph';
  // A visitor can edit the URL by hand. Never allow a single-shaft / double-shaft
  // mismatch. With no explicit chassis, use the class default when it matches the
  // requested motor; otherwise fall back to that motor layout's default chassis.
  if (!chassisMap.has(chassisParam)) {
    const classDefault = DEFAULT_CHASSIS_BY_CLASS[state.raceClass] || DEFAULTS.chassis;
    const chosenMotor = motorParam ? motorMap.get(motorParam) : null;
    const compatibleRequestedMotor = chosenMotor && isMotorAllowed(chosenMotor);
    state.chassis = compatibleRequestedMotor && chosenMotor.layout !== chassisMap.get(classDefault).layout
      ? DEFAULT_CHASSIS_BY_LAYOUT[chosenMotor.layout]
      : classDefault;
  }
  normalizeChassisAndMotor();
}

function shareUrl() {
  const url = new URL(window.location.href);
  url.hash = '';
  const params = new URLSearchParams();
  params.set('class', state.raceClass);
  params.set('chassis', state.chassis);
  params.set('motor', state.motor);
  params.set('gear', state.gear);
  params.set('tire', state.tire);
  params.set('v', trimNum(state.voltage));
  params.set('lang', currentLocale);
  if (state.unit === 'mph') params.set('unit', 'mph');
  if (state.motor === 'custom') params.set('rpm', String(state.customRpm));
  if (state.tire === 'custom') params.set('dia', trimNum(state.customDiameter));
  url.search = params.toString();
  return url.toString();
}

function updateAndCommit(options = {}) {
  updateAll(options);
  writeStateToUrl();
}

/* ────────────────────────────── apply preset helpers ────────────────────────────── */
function applyQuickSetup(id) {
  const setup = QUICK_SETUPS.find((q) => q.id === id);
  if (!setup) return;
  state.chassis = chassisMap.has(setup.chassis) ? setup.chassis : DEFAULTS.chassis;
  state.motor = setup.motor;
  syncCustomRpmWithMotor();
  state.gear = setup.gear;
  state.tire = setup.tire;
  state.voltage = setup.voltage;
  renderGearChoices();
  populateMotorSelect();
  syncControls();
  updateAndCommit();
  renderLibrary(activeLibraryTab);
}

function applyPreset(kind, id, { scroll = true } = {}) {
  if (kind === 'motor' && (motorMap.has(id) || id === 'custom')) {
    if (id === 'custom') {
      state.motor = 'custom';
      syncControls();
      updateAndCommit();
      if (scroll) {
        $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
        setTimeout(() => customRpm.focus({ preventScroll: true }), RM.matches ? 0 : 420);
      }
      showToast(t('toast.customMotor'));
      return;
    }
    const motor = motorMap.get(id);
    if (!isMotorAllowed(motor)) {
      showToast(t('toast.motorNotPermitted', { 0: motor.shortName }));
      return;
    }
    const chassisChanged = motor.layout !== activeChassis().layout;
    if (chassisChanged) state.chassis = DEFAULT_CHASSIS_BY_LAYOUT[motor.layout];
    state.motor = id;
    normalizeChassisAndMotor();
    renderGearChoices();
    populateMotorSelect();
    syncControls();
    updateAndCommit();
    if (chassisChanged) renderLibrary(activeLibraryTab);
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => motorSelect.focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    showToast(chassisChanged
      ? t('toast.chassisForMotor', { 0: activeChassis().name, 1: motor.shortName })
      : t('toast.motorLoaded', { 0: motor.shortName }));
  } else if (kind === 'chassis' && chassisMap.has(id)) {
    state.chassis = id;
    const changes = normalizeChassisAndMotor();
    renderGearChoices();
    renderTireChoices();
    populateMotorSelect();
    syncControls();
    updateAndCommit();
    renderLibrary(activeLibraryTab);
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => chassisSelect.focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    let message = changes.motorChanged
      ? t('toast.chassisChanged', { 0: activeChassis().name, 1: activeMotor().shortName })
      : t('chassis.announce', { 0: activeChassis().name });
    if (changes.gearChanged) message += ` ${t('toast.gearForChassis', { 0: activeGear().label, 1: activeChassis().name })}`;
    showToast(message);
  } else if (kind === 'gear' && gearMap.has(id)) {
    if (!isGearFit(id)) {
      showToast(t('toast.gearNotFit', { 0: gearMap.get(id).label, 1: activeChassis().name }));
      return;
    }
    state.gear = id;
    syncControls();
    updateAndCommit();
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $(`#gear-${id}`).focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    showToast(t('toast.gearLoaded', { 0: gearMap.get(id).label }));
  } else if (kind === 'tire' && (tireMap.has(id) || id === 'custom')) {
    if (id === 'custom' && state.raceClass !== 'open') {
      showToast(t('tire.stockOnly'));
      return;
    }
    state.tire = id;
    syncControls();
    updateAndCommit();
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $(`#tire-${id}`).focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    if (id === 'custom') showToast(t('toast.customTire'));
    else {
      const tr = localTire(tireMap.get(id));
      showToast(t('toast.tireLoaded', { 0: tr.name, 1: tr.diameter }));
    }
  }
}

/* ────────────────────────────── events: tune bench ────────────────────────────── */
function validateCustomRpm() {
  const raw = customRpm.value.trim();
  const value = Number(raw);
  let error = '';
  if (!raw || !Number.isFinite(value)) error = t('error.customRpmRequired');
  else if (value < 1000 || value > 60000) error = t('error.customRpmRange');
  if (error) {
    customRpm.setAttribute('aria-invalid', 'true');
    customRpmError.textContent = error;
    return false;
  }
  customRpm.removeAttribute('aria-invalid');
  customRpmError.textContent = '';
  state.customRpm = Math.round(value);
  return true;
}
function validateCustomDiameter() {
  const raw = customDiameter.value.trim();
  const value = Number(raw);
  let error = '';
  if (!raw || !Number.isFinite(value)) error = t('error.customDiameterRequired');
  else if (value < 22 || value > 35) error = t('error.customDiameterRange');
  if (error) {
    customDiameter.setAttribute('aria-invalid', 'true');
    customDiameterError.textContent = error;
    return false;
  }
  customDiameter.removeAttribute('aria-invalid');
  customDiameterError.textContent = '';
  state.customDiameter = Math.round(value * 100) / 100;
  return true;
}

setupForm.addEventListener('submit', (event) => event.preventDefault());

setupForm.addEventListener('change', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (target.name === 'race-class') {
    if (!RACE_CLASSES.includes(target.value)) return;
    state.raceClass = target.value;
    state.chassis = DEFAULT_CHASSIS_BY_CLASS[state.raceClass] || state.chassis;
    const changes = normalizeChassisAndMotor();
    renderGearChoices();
    renderTireChoices();
    populateMotorSelect();
    syncControls();
    updateAndCommit();
    renderLibrary(activeLibraryTab);
    let message = t('toast.classChanged', { 0: t(`class.${state.raceClass}`) });
    if (!/[.!?。！？]$/.test(message)) message += '.';
    if (changes.motorChanged) {
      message += ` ${t('toast.chassisChanged', { 0: activeChassis().name, 1: activeMotor().shortName })}`;
    } else {
      message += ` ${t('chassis.announce', { 0: activeChassis().name })}`;
    }
    if (changes.tireChanged) {
      if (!/[.!?。！？]$/.test(message)) message += '.';
      message += ` ${t('toast.tireForClass', { 0: activeTire().name })}`;
    }
    showToast(message);
    return;
  }
  if (target === chassisSelect) {
    const chassis = chassisMap.get(target.value);
    if (!chassis) return;
    state.chassis = chassis.id;
    const changes = normalizeChassisAndMotor();
    renderGearChoices();
    populateMotorSelect();
    syncControls();
    updateAndCommit();
    renderLibrary(activeLibraryTab);
    const selectedChassis = activeChassis();
    let message = changes.motorChanged
      ? t('toast.chassisChanged', { 0: selectedChassis.name, 1: activeMotor().shortName })
      : t('chassis.announce', { 0: selectedChassis.name });
    if (changes.gearChanged) message += ` ${t('toast.gearForChassis', { 0: activeGear().label, 1: selectedChassis.name })}`;
    showToast(message);
    return;
  }
  if (target === motorSelect) {
    if (target.value === 'custom') {
      state.motor = 'custom';
      customRpm.value = String(state.customRpm);
      customRpm.removeAttribute('aria-invalid');
      customRpmError.textContent = '';
      updateAndCommit();
      announce(t('announce.customMotor'));
      return;
    }
    const chosenMotor = motorMap.get(target.value);
    if (!chosenMotor || chosenMotor.layout !== activeChassis().layout || !isMotorAllowed(chosenMotor)) {
      target.value = state.motor;
      return;
    }
    state.motor = target.value;
    syncCustomRpmWithMotor();
    customRpm.value = String(state.customRpm);
    customRpm.removeAttribute('aria-invalid');
    customRpmError.textContent = '';
    syncCustomVisibility();
    updateAndCommit();
    announce(state.motor === 'custom'
      ? t('announce.customMotor')
      : t('announce.motorSelected', {
        0: activeMotor().shortName,
        1: activeMotor().layout === 'pro' ? t('announce.proChassis') : t('announce.standardChassis'),
      }));
    return;
  }
  if (target.name === 'gear') {
    if (!gearMap.has(target.value) || !isGearFit(target.value)) {
      syncControls();
      return;
    }
    state.gear = target.value;
    updateAndCommit();
    return;
  }
  if (target.name === 'tire') {
    if (target.value === 'custom' && state.raceClass !== 'open') {
      syncControls();
      showToast(t('tire.stockOnly'));
      return;
    }
    state.tire = target.value;
    syncCustomVisibility();
    if (state.tire === 'custom') validateCustomDiameter();
    updateAndCommit();
    return;
  }
});

gearAdvice?.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-suggest-gear]') : null;
  if (!button) return;
  const gearId = button.dataset.suggestGear;
  if (!gearMap.has(gearId) || !isGearFit(gearId)) return;
  state.gear = gearId;
  syncControls();
  updateAndCommit();
  showToast(t('toast.gearLoaded', { 0: activeGear().label }));
  gearAdvice.querySelector(`[data-pick="${button.dataset.pick}"]`)?.focus({ preventScroll: true });
});

customRpm.addEventListener('input', () => {
  if (!validateCustomRpm()) return;
  if (state.motor !== 'custom') {
    state.motor = 'custom';
    motorSelect.value = 'custom';
    syncCustomVisibility();
  }
  updateAndCommit();
});
customRpm.addEventListener('blur', () => {
  if (!validateCustomRpm()) {
    // If the field was left invalid, restore the last valid state so the next calculation is sound.
    customRpm.value = String(state.customRpm);
    customRpm.removeAttribute('aria-invalid');
    customRpmError.textContent = '';
  }
});
customDiameter.addEventListener('input', () => {
  if (state.tire !== 'custom') return;
  if (validateCustomDiameter()) updateAndCommit();
});
customDiameter.addEventListener('blur', () => {
  if (state.tire !== 'custom') return;
  if (!validateCustomDiameter()) {
    customDiameter.value = String(state.customDiameter);
    customDiameter.removeAttribute('aria-invalid');
    customDiameterError.textContent = '';
  }
});

voltageInput.addEventListener('input', () => {
  const value = clamp(parseFloat(voltageInput.value), 2.4, 3.2);
  if (!Number.isFinite(value)) return;
  state.voltage = Math.round(value * 20) / 20;
  updateAndCommit();
});

quickSetups.addEventListener('click', (event) => {
  const button = event.target.closest('.quick-btn');
  if (!button) return;
  applyQuickSetup(button.dataset.quick);
  const applied = localizedQuickSetups().find((q) => q.id === button.dataset.quick);
  announce(t('toast.quickApplied', { 0: applied?.name || '' }));
});

ratioBars.addEventListener('click', (event) => {
  const row = event.target.closest('.ratio-row');
  if (!row) return;
  state.gear = row.dataset.ratio;
  // The radio inputs are the source of truth for the gear tiles; keep them in sync.
  for (const radio of $$('input[name="gear"]', setupForm)) radio.checked = radio.value === state.gear;
  updateAndCommit();
});

for (const button of $$('[data-unit]', $('#result-panel'))) {
  button.addEventListener('click', () => {
    state.unit = button.dataset.unit === 'mph' ? 'mph' : 'kmh';
    updateAndCommit();
  });
}

$('#reset-btn').addEventListener('click', () => {
  Object.assign(state, DEFAULTS);
  syncControls();
  updateAndCommit();
  showToast(t('toast.reset'));
});

/* ────────────────────────────── copy setup ────────────────────────────── */
function setupSummary() {
  const calc = computeSetup();
  const { motor, gear, tire, wheelRpm, kmh, display } = calc;
  const motorLine = motor.custom
    ? t('copy.motorCustom', { 0: fmtInt(state.customRpm) })
    : t('copy.motorPreset', {
      0: motor.name, 1: motor.item,
      2: motor.layout === 'pro' ? t('title.proDouble') : t('title.standardSingle'),
    });
  const tireLine = tire.custom
    ? t('copy.tireCustom', { 0: trimNum(tire.diameter) })
    : t('copy.tirePreset', { 0: tire.diameter, 1: tire.name, 2: tire.item });
  const speedLine = t('copy.speed', { 0: display.toFixed(1), 1: unitLabel() })
    + (state.unit === 'mph' ? t('copy.mphExtra', { 0: kmh.toFixed(1) }) : '')
    + t('copy.wheelExtra', { 0: fmtInt(wheelRpm) });
  const lines = [
    t('copy.header'),
    t('copy.class', { 0: t(`class.${state.raceClass}`) }),
    t('copy.chassis', { 0: activeChassis().name }),
    t('copy.motor', { 0: motorLine }),
    t('copy.gear', { 0: gear.label }),
    t('copy.tires', { 0: tireLine }),
    t('copy.supply', { 0: state.voltage.toFixed(2) }),
    speedLine,
    t('copy.formula'),
    shareUrl(),
  ];
  return lines.join('\n');
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* fall through to the older path */ }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '-1000px';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  area.setSelectionRange(0, area.value.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}

let toastTimer = 0;
function showToast(message) {
  const toast = $('#toast');
  $('#toast-text').textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3200);
}

$('#copy-setup').addEventListener('click', async () => {
  const ok = await copyText(setupSummary());
  showToast(ok ? t('toast.copied') : t('toast.copyFailed'));
});

/* ────────────────────────────── parts cabinet ────────────────────────────── */
const libraryGrid = $('#library-grid');
const libraryHint = $('#library-hint');
let activeLibraryTab = 'motors';

function motorCardHtml(motor) {
  const family = motor.family === 'tuned' ? t('badge.tuned') : t('badge.dash');
  const permitted = isMotorAllowed(motor);
  const itemHtml = motor.item === '15186'
    ? `<span class="lib-item">${esc(t('value.item', { 0: motor.item }))}</span>`
    : `<a class="lib-item" href="${productUrl(motor.item)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t('library.ariaItem', { 0: motor.item }))}">${esc(t('value.itemArrow', { 0: motor.item }))}</a>`;
  return `<article class="lib-card lib-card-motor${permitted ? '' : ' is-not-permitted'}">
    <div class="lib-card-head">
      <div class="lib-badges">
        <span class="badge badge-${motor.layout === 'pro' ? 'pro' : 'standard'}">${esc(motor.layout === 'pro' ? t('badge.proDouble') : t('badge.standardSingle'))}</span>
        <span class="badge badge-${motor.family}">${esc(family)}</span>
        ${motor.raceNote ? `<span class="badge badge-caution">${esc(t('badge.notPermitted'))}</span>` : ''}
      </div>
      ${itemHtml}
    </div>
    <figure class="lib-motor-photo"><img src="${new URL(`../img/motors/${motor.item}.webp`, import.meta.url).href}" width="640" height="480" loading="lazy" decoding="async" alt="${esc(t('motor.photoAlt', { 0: motor.name }))}"></figure>
    <h3>${esc(motor.name)}</h3>
    <p class="lib-summary">${esc(motor.summary)}</p>
    <div class="lib-rpm"><strong>${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])}</strong><span>${esc(t('library.rpmRated'))}</span></div>
    <dl class="lib-specs">
      <div><dt>${esc(t('label.torqueAtLoad'))}</dt><dd>${fmtRange(motor.torque)} mN·m</dd></div>
      <div><dt>${esc(t('label.currentDraw'))}</dt><dd>${fmtRange(motor.current)} A</dd></div>
    </dl>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="motor" data-id="${motor.id}" aria-label="${esc(t('library.ariaUseMotor', { 0: motor.shortName }))}"${permitted ? '' : ' disabled'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> ${esc(t('library.useMotor'))}
      </button>
      <span class="lib-load-note">${esc(permitted ? (motor.layout === 'pro' ? t('badge.proChassisOnly') : t('badge.standardChassis')) : t('badge.notPermitted'))}</span>
    </div>
  </article>`;
}

function gearCardHtml(gear) {
  const group = gear.group === 'modern' ? t('badge.modernRatio') : t('badge.legacyRatio');
  const fit = isGearFit(gear.id);
  const performance = gearPerformance(gear.id);
  const alias = performance?.chartRatio
    ? `<p class="lib-gear-alias">${esc(t('gear.performance.chartAlias', { 0: performance.chartRatio }))}</p>`
    : '';
  return `<article class="lib-card lib-card-gear${fit ? '' : ' is-not-permitted'}">
    <div class="lib-card-head">
      <div class="lib-badges"><span class="badge badge-${gear.group === 'modern' ? 'standard' : 'custom'}">${group}</span><span class="badge badge-dash">${esc(gearShortTag(gear))}</span></div>
    </div>
    <div class="lib-gear-ratio">${gearNum(gear.ratio)}<small>:1</small></div>
    <div class="lib-gear-parts">${gearPartsHtml(gear, activeChassis())}</div>
    <span class="lib-teeth">${gear.gears ? esc(gear.gears) : esc(t('library.gearPairFallback'))}</span>
    ${performance ? gearRatingHtml(gear) + alias : ''}
    <p class="lib-summary">${esc(performance ? t(`gear.advice.${performance.advice}`) : gear.summary)}</p>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="gear" data-id="${gear.id}" aria-label="${esc(t('library.ariaUseRatio', { 0: gear.label }))}"${fit ? '' : ' disabled'}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> ${esc(t('library.useRatio'))}
      </button>
      <span class="lib-load-note">${esc(fit ? t('library.checkChassis') : t('library.gearNotFit', { 0: activeChassis().name }))}</span>
    </div>
  </article>`;
}

function tireCardHtml(tire) {
  return `<article class="lib-card lib-card-tire">
    <div class="lib-card-head">
      <div class="lib-badges"><span class="badge badge-${tire.family === 'large' ? 'pro' : 'standard'}">${esc(tire.family === 'large' ? t('badge.largeDiameter') : t('badge.smallDiameter'))}</span><span class="badge badge-tuned">${esc(tire.compound)}</span></div>
      <a class="lib-item" href="${productUrl(tire.item)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t('library.ariaItem', { 0: tire.item }))}">${esc(t('value.itemArrow', { 0: tire.item }))}</a>
    </div>
    <div class="lib-tire-top">
      <span class="lib-tire-ring" style="--d:${tire.diameter}" aria-hidden="true"></span>
      <div>
        <div class="lib-tire-size">${tire.diameter}<small>${esc(t('library.outerDia'))}</small></div>
        <span class="lib-teeth">${esc(tire.shape)} · ${esc(tire.compound)}</span>
      </div>
    </div>
    <h3>${esc(tire.name)}</h3>
    <p class="lib-summary">${esc(tire.summary)}</p>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="tire" data-id="${tire.id}" aria-label="${esc(t('library.ariaUseTire', { 0: tire.diameter, 1: tire.name }))}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> ${esc(t('library.useTires'))}
      </button>
      <span class="lib-load-note">${tire.diameter} mm</span>
    </div>
  </article>`;
}

function chassisCardHtml(chassis) {
  const isPro = chassis.layout === 'pro';
  const current = chassis.id === state.chassis;
  const ratios = (GEAR_FIT[chassis.id] || [])
    .map((id) => gearMap.get(id))
    .filter(Boolean)
    .map((gear) => `<span class="chassis-gear-chip">${esc(gearNum(gear.ratio))}:1</span>`)
    .join('');
  const spec = chassis.specs || {};
  const specRows = [
    ['wheelbase', `${trimNum(spec.wheelbase)} mm`],
    ['weight', `${trimNum(spec.weight)} g`],
    ['length', `${trimNum(spec.length)} mm`],
    ['width', `${trimNum(spec.width)} mm`],
    ['clearance', `${trimNum(spec.clearance)} mm`],
  ].map(([key, value]) => `<div><dt>${esc(t(`chassis.spec.${key}`))}</dt><dd>${esc(value)}</dd></div>`).join('');
  return `<article class="lib-card lib-card-chassis${current ? ' is-current' : ''}">
    <div class="lib-card-head">
      <div class="lib-badges">
        <span class="badge badge-${isPro ? 'pro' : 'standard'}">${esc(t(isPro ? 'badge.proDouble' : 'badge.standardSingle'))}</span>
        <span class="badge badge-drive-${chassis.drive}">${esc(t(`chassis.drive.${chassis.drive}`))}</span>
      </div>
    </div>
    <figure class="lib-chassis-photo"><img src="${new URL(`../img/chassis/${chassis.id}.webp`, import.meta.url).href}" width="400" height="300" loading="lazy" decoding="async" alt="${esc(t('chassis.photoAlt', { 0: chassis.name }))}"></figure>
    <h3>${esc(chassis.name)}</h3>
    <p class="lib-summary">${esc(chassis.summary || '')}</p>
    <dl class="lib-specs lib-chassis-specs">${specRows}</dl>
    <div class="lib-chassis-gears">
      <span class="lib-chassis-gears-label">${esc(t('chassis.spec.gears'))}</span>
      <span class="lib-chassis-chips">${ratios}</span>
    </div>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="chassis" data-id="${chassis.id}" aria-label="${esc(t('chassis.ariaUse', { 0: chassis.name }))}"${current ? ' disabled' : ''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> ${esc(t(current ? 'chassis.current' : 'chassis.use'))}
      </button>
      <span class="lib-load-note">${esc(t(current ? 'chassis.currentNote' : 'chassis.useNote'))}</span>
    </div>
  </article>`;
}

﻿function damperCardHtml(damper) {
  const officialUrl = damper.url || productUrl(damper.item);
  return `<article class="lib-card lib-card-damper">
    <div class="lib-card-head">
      <div class="lib-badges"><span class="badge badge-tuned">${esc(damper.form)}</span></div>
      <a class="lib-item" href="${officialUrl}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t('library.ariaItem', { 0: damper.item }))}">${esc(t('value.itemArrow', { 0: damper.item }))}</a>
    </div>
    <figure class="lib-damper-photo"><img src="${new URL(`../img/dampers/${damper.item}.webp`, import.meta.url).href}" width="640" height="480" loading="lazy" decoding="async" alt="${esc(t('motor.photoAlt', { 0: damper.name }))}"></figure>
    <h3>${esc(damper.name)}</h3>
    <p class="lib-summary">${esc(damper.summary)}</p>
    <dl class="lib-specs lib-damper-specs">
      <div><dt>${esc(t('library.damperWeight'))}</dt><dd>${esc(damper.weight)}</dd></div>
      <div><dt>${esc(t('library.damperMaterial'))}</dt><dd>${esc(damper.material)}</dd></div>
    </dl>
    <div class="lib-damper-function"><span>${esc(t('library.damperFunction'))}</span><p>${esc(damper.role)}</p></div>
    <p class="lib-damper-contents"><strong>${esc(t('library.damperContents'))}</strong> ${esc(damper.contents)}</p>
    <div class="lib-card-foot lib-damper-foot">
      <a class="lib-use lib-damper-link" href="${officialUrl}" target="_blank" rel="noopener noreferrer">${esc(t('library.viewProduct'))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>
      <span class="lib-load-note">${esc(t('library.damperNote'))}</span>
    </div>
  </article>`;
}

function renderLibrary(tab = activeLibraryTab) {
  activeLibraryTab = tab;
  for (const button of $$('.lib-tab')) {
    const selected = button.dataset.tab === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  libraryGrid.setAttribute('aria-labelledby', `tab-${tab}`);
  libraryHint.textContent = t(`library.hints.${tab}`);
  if (tab === 'motors') libraryGrid.innerHTML = localizedMotors().map(motorCardHtml).join('');
  if (tab === 'chassis') libraryGrid.innerHTML = localizedChassis().map(chassisCardHtml).join('');
  if (tab === 'gears') libraryGrid.innerHTML = localizedGears().map(gearCardHtml).join('');
  if (tab === 'tires') libraryGrid.innerHTML = localizedTires().map(tireCardHtml).join('');
  if (tab === 'dampers') libraryGrid.innerHTML = localizedDampers().map(damperCardHtml).join('');
  libraryGrid.scrollTop = 0;
}

function selectLibraryTab(tab, { focus = false } = {}) {
  if (!['motors', 'chassis', 'gears', 'tires', 'dampers'].includes(tab)) return;
  renderLibrary(tab);
  if (focus) $(`#tab-${tab}`).focus();
}

$$('.lib-tab').forEach((button) => {
  button.addEventListener('click', () => selectLibraryTab(button.dataset.tab));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const tabs = $$('.lib-tab');
    const currentIndex = tabs.indexOf(button);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    selectLibraryTab(tabs[nextIndex].dataset.tab, { focus: true });
  });
});

libraryGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.lib-use');
  if (!button) return;
  applyPreset(button.dataset.kind, button.dataset.id);
});

// Keep the tab counts honest if the data file is edited later.
$('#tab-motors .tab-count').textContent = String(MOTORS.length);
$('#tab-chassis .tab-count').textContent = String(CHASSIS.length);
$('#tab-gears .tab-count').textContent = String(GEARS.length);
$('#tab-tires .tab-count').textContent = String(TIRES.length);
$('#tab-dampers .tab-count').textContent = String(DAMPERS.length);

/* ────────────────────────────── sources & FAQ helpers ────────────────────────────── */
function renderSources() {
  const translated = localeData.data?.sources || [];
  $('#sources-list').innerHTML = SOURCES.map((source, index) => `<a class="source-card" href="${source.url}" target="_blank" rel="noopener noreferrer">
    <span class="source-num">${String(index + 1).padStart(2, '0')}</span>
    <strong>${esc(translated[index]?.label || source.label)}</strong>
    <span>${esc(translated[index]?.note || source.note)}</span>
    <small>${esc(t('sources.officialTamiya'))}</small>
  </a>`).join('');
}

function openFaq(id) {
  const details = document.getElementById(id);
  if (!details || details.tagName !== 'DETAILS') return;
  details.open = true;
  details.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
  // Bring keyboard focus to the summary so the opened answer is easy to read or collapse.
  setTimeout(() => {
    const summary = $('summary', details);
    if (summary) summary.focus({ preventScroll: true });
  }, RM.matches ? 0 : 380);
}

function openGuide(guide) {
  if (guide.id === 'guide-custom') {
    if (state.raceClass !== 'open') {
      showToast(t('tire.stockOnly'));
      return;
    }
    state.tire = 'custom';
    syncControls();
    updateAndCommit();
    $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => customDiameter.focus({ preventScroll: true }), RM.matches ? 0 : 420);
    showToast(t('toast.customTire'));
    return;
  }
  if (guide.open) {
    openFaq(guide.open);
    return;
  }
  if (guide.highlight) {
    const target = $(guide.highlight);
    if (target) {
      target.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
      target.classList.remove('is-flashing');
      // Restart the highlight animation.
      void target.offsetWidth;
      target.classList.add('is-flashing');
      window.setTimeout(() => target.classList.remove('is-flashing'), 2500);
      return;
    }
  }
  if (guide.target) {
    const target = $(guide.target);
    if (target) target.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
  }
}

// Inline links in field notes and the hero copy.
document.addEventListener('click', (event) => {
  const guideLink = event.target.closest('[data-load-guide]');
  if (guideLink) {
    const kind = guideLink.dataset.loadGuide;
    event.preventDefault();
    $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => {
      if (kind === 'motor') motorSelect.focus({ preventScroll: true });
      else if (kind === 'gear') {
        const checked = $('input[name="gear"]:checked', setupForm);
        if (checked) checked.focus({ preventScroll: true });
      } else if (kind === 'tire') {
        const checked = $('input[name="tire"]:checked', setupForm);
        if (checked) checked.focus({ preventScroll: true });
      }
    }, RM.matches ? 0 : 420);
    return;
  }
  const faqLink = event.target.closest('[data-open-faq]');
  if (faqLink) {
    event.preventDefault();
    openFaq(faqLink.dataset.openFaq);
    return;
  }
  const libLink = event.target.closest('[data-lib-tab]');
  if (libLink) {
    selectLibraryTab(libLink.dataset.libTab);
  }
});

// Deep-link to an FAQ item, e.g. /#faq-pro
function openFaqFromHash() {
  if (!window.location.hash) return;
  const id = window.location.hash.slice(1);
  const el = document.getElementById(id);
  if (el && el.tagName === 'DETAILS') {
    el.open = true;
    setTimeout(() => el.scrollIntoView({ block: 'start' }), 50);
  }
}

/* ────────────────────────────── global search ────────────────────────────── */
const searchDialog = $('#search-dialog');
const searchInput = $('#search-input');
const searchResults = $('#search-results');
const searchCount = $('#search-count');
const searchBody = $('#search-body');
let searchIndex = [];
let searchMatches = [];
let searchActive = -1;
let lastSearchTrigger = null;

function normalized(value) {
  return String(value).toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}.]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

function buildSearchIndex() {
  const index = [];
  for (const motor of localizedMotors()) {
    const haystack = normalized([
      motor.name, motor.shortName, motor.item, motor.layout === 'pro' ? 'pro double shaft' : 'standard single shaft',
      motor.family, motor.summary, motor.raceNote || '', ...(motor.aliases || []), 'motor rpm speed',
      t('badge.proDouble'), t('badge.standardSingle'), t('badge.proChassisOnly'), t('badge.standardChassis'),
    ].join(' '));
    index.push({
      kind: 'motor', id: motor.id, title: motor.name,
      subtitle: t('search.subtitle.motor', {
        0: motor.layout === 'pro' ? t('badge.proDouble') : t('badge.standardSingle'),
        1: fmtInt(motor.rpm[0]), 2: fmtInt(motor.rpm[1]), 3: t('value.item', { 0: motor.item }),
      }),
      meta: `${fmtInt(motor.rpm[1])} rpm`, icon: motor.family === 'tuned' ? 'T' : 'D', haystack,
    });
  }
  for (const gear of localizedGears()) {
    const title = t('search.title.gear', { 0: gear.label });
    const haystack = normalized([
      `gear ratio ${gear.label}`, title, gearNum(gear.ratio), gear.ratio, gear.tag, gear.gears, gear.summary,
      gear.group === 'legacy' ? 'legacy early chassis old' : 'modern current',
    ].join(' '));
    index.push({
      kind: 'gear', id: gear.id, title,
      subtitle: t('search.subtitle.gear', { 0: gear.tag, 1: gear.gears || t('library.legacySubtitle') }),
      meta: gear.group === 'modern' ? t('search.meta.modern') : t('search.meta.legacy'), icon: gearNum(gear.ratio), haystack,
    });
  }
  for (const tire of localizedTires()) {
    const haystack = normalized([
      tire.name, tire.shortName, tire.item, tire.compound, tire.shape, tire.family, tire.diameter, tire.summary,
      ...(tire.aliases || []), 'tire tyre wheel external diameter mm',
    ].join(' '));
    index.push({
      kind: 'tire', id: tire.id, title: t('search.title.tire', { 0: tire.diameter, 1: tire.name }),
      subtitle: t('search.subtitle.tire', { 0: tire.compound, 1: tire.shape, 2: t('value.item', { 0: tire.item }) }),
      meta: `${tire.diameter} mm`, icon: String(tire.diameter), haystack,
    });
  }
  for (const damper of localizedDampers()) {
    const haystack = normalized([
      damper.name, damper.item, damper.form, damper.weight, damper.material, damper.summary, damper.role, damper.contents,
      ...(damper.aliases || []), 'damper mass damper damping vibration anti-vibration weight brass',
    ].join(' '));
    index.push({
      kind: 'damper', id: damper.id, title: damper.name,
      subtitle: [damper.weight, damper.form, t('value.item', { 0: damper.item })].join(' · '),
      meta: t('search.meta.viewDamper'), icon: 'D', haystack,
    });
  }
  for (const guide of localizedGuides()) {
    const haystack = normalized([
      guide.title, guide.subtitle, guide.blurb, ...(guide.aliases || []),
    ].join(' '));
    index.push({
      kind: 'guide', id: guide.id, title: guide.title, subtitle: guide.subtitle,
      meta: t('search.meta.read'), icon: '→', haystack, guide,
    });
  }
  const customTitle = t('search.guideCustom.title');
  index.push({
    kind: 'guide', id: 'guide-custom', title: customTitle,
    subtitle: t('search.guideCustom.subtitle'),
    meta: t('search.meta.openGuide'), icon: '+', haystack: normalized(`custom motor custom tire unlisted manual rpm diameter measured older vintage kit standard not listed input ${customTitle} ${t('search.guideCustom.subtitle')}`),
    guide: { id: 'guide-custom', title: customTitle },
  });
  return index;
}

function searchScore(item, query, tokens) {
  if (!tokens.every((token) => item.haystack.includes(token))) return 0;
  // Every token matched, so an alias-only or item-number hit should still be a positive result.
  let score = 12;
  const title = normalized(item.title);
  // Words that name a whole category should not favour the few titles that happen to repeat them.
  const generic = new Set(['motor', 'motors', 'rpm', 'gear', 'gears', 'ratio', 'ratios', 'tire', 'tires', 'tyre', 'tyres', 'wheel', 'wheels']);
  const genericOnlyQuery = tokens.length === 1 && generic.has(tokens[0]);
  if (!genericOnlyQuery) {
    if (title === query) score += 120;
    else if (title.startsWith(query)) score += 70;
    else if (title.includes(query)) score += 42;
  }
  if (item.haystack.startsWith(query)) score += 10;
  for (const token of tokens) {
    if (!generic.has(token) && title.split(' ').some((word) => word.startsWith(token))) score += 8;
  }
  if (item.kind === 'motor' && tokens.includes('motor')) score += 6;
  if (item.kind === 'tire' && (tokens.includes('tire') || tokens.includes('tyre'))) score += 6;
  if (item.kind === 'gear' && tokens.includes('gear')) score += 6;
  // Slightly shorter, more specific entries win ties (category-only searches stay truly tied).
  if (!genericOnlyQuery) score -= Math.min(item.haystack.length / 6000, 3);
  return score;
}
function compareSearchEntries(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  const kind = a.item.kind;
  if (kind === 'gear') return gearMap.get(a.item.id).ratio - gearMap.get(b.item.id).ratio;
  if (kind === 'tire') return tireMap.get(a.item.id).diameter - tireMap.get(b.item.id).diameter || a.item.title.localeCompare(b.item.title);
  return a.item.title.localeCompare(b.item.title);
}

function searchGroup(kind) {
  return t(`search.group.${kind}`);
}
function searchMeta(kind) {
  return t({ motor: 'search.meta.loadMotor', gear: 'search.meta.loadRatio', tire: 'search.meta.loadTire', damper: 'search.meta.viewDamper', guide: 'search.meta.openGuide' }[kind]);
}

function renderSearchEmpty() {
  searchCount.textContent = t('search.emptyCount', {
    0: MOTORS.filter(isMotorAllowed).length,
    1: GEARS.filter((gear) => isGearFit(gear.id)).length,
    2: TIRES.length,
  });
  const suggestions = [
    ['Hyper-Dash 3', 'search.suggestion.hyper'], ['3.5', 'search.suggestion.ratio'],
    ['super hard', 'search.suggestion.superHard'], ['PRO', 'search.suggestion.pro'], ['rules', 'search.suggestion.rules'],
  ];
  searchResults.innerHTML = `<div class="search-empty">
    <span class="search-empty-icon" aria-hidden="true">?</span>
    <strong>${esc(t('search.emptyTitle'))}</strong>
    <p>${esc(t('search.emptyCopy'))}</p>
    <div class="search-suggestions" aria-label="${esc(t('search.suggestionsAria'))}">
      ${suggestions.map(([query, key]) => `<button class="search-suggestion" type="button" data-search-query="${esc(query)}">${esc(t(key))}</button>`).join('')}
    </div>
  </div>`;
  searchMatches = [];
  searchActive = -1;
  searchInput.removeAttribute('aria-activedescendant');
}

function renderSearchNoResults(query) {
  searchCount.textContent = t('search.countZero', { 0: query });
  const suggestions = [
    ['motor', 'search.suggestion.motor'], ['gear', 'search.suggestion.gear'], ['tire', 'search.suggestion.tire'],
    ['formula', 'search.suggestion.formula'], ['custom', 'search.suggestion.custom'],
  ];
  searchResults.innerHTML = `<div class="search-empty">
    <span class="search-empty-icon" aria-hidden="true">×</span>
    <strong>${esc(t('search.noResultsTitle', { 0: query }))}</strong>
    <p>${esc(t('search.noResultsCopy'))}</p>
    <div class="search-suggestions" aria-label="${esc(t('search.suggestionsAria'))}">
      ${suggestions.map(([queryValue, key]) => `<button class="search-suggestion" type="button" data-search-query="${esc(queryValue)}">${esc(t(key))}</button>`).join('')}
    </div>
  </div>`;
  searchMatches = [];
  searchActive = -1;
  searchInput.removeAttribute('aria-activedescendant');
}

function setSearchActive(index, { scroll = true } = {}) {
  if (!searchMatches.length) {
    searchActive = -1;
    searchInput.removeAttribute('aria-activedescendant');
    return;
  }
  searchActive = (index + searchMatches.length) % searchMatches.length;
  for (const element of $$('.search-result', searchResults)) {
    const selected = Number(element.dataset.index) === searchActive;
    element.classList.toggle('is-active', selected);
    element.setAttribute('aria-selected', String(selected));
  }
  const current = $(`.search-result[data-index="${searchActive}"]`, searchResults);
  if (current) searchInput.setAttribute('aria-activedescendant', current.id);
  else searchInput.removeAttribute('aria-activedescendant');
  if (scroll && current) current.scrollIntoView({ block: 'nearest' });
}

function runSearch() {
  const query = searchInput.value.trim();
  searchBody.scrollTop = 0;
  if (!query) { renderSearchEmpty(); return; }
  const nq = normalized(query);
  if (!nq) { renderSearchEmpty(); return; }
  const tokens = nq.split(' ').filter(Boolean);
  const scored = searchIndex
    .map((item) => ({ item, score: searchScore(item, nq, tokens) }))
    .filter((entry) => entry.score > 0)
    .filter(({ item }) => {
      if (item.kind === 'motor') return isMotorAllowed(motorMap.get(item.id));
      if (item.kind === 'gear') return isGearFit(item.id);
      if (item.id === 'guide-custom' && state.raceClass !== 'open') return false;
      return true;
    });
  const limits = { motor: 6, gear: 5, tire: 5, damper: 7, guide: 4 };
  const order = ['motor', 'gear', 'tire', 'damper', 'guide'];
  const chosen = [];
  for (const kind of order) {
    chosen.push(...scored.filter((entry) => entry.item.kind === kind).sort(compareSearchEntries).slice(0, limits[kind]));
  }
  if (!chosen.length) { renderSearchNoResults(query); return; }

  searchMatches = chosen.map((entry) => entry.item);
  searchActive = -1;
  searchResults.innerHTML = '';
  let currentKind = '';
  for (let i = 0; i < searchMatches.length; i++) {
    const item = searchMatches[i];
    if (item.kind !== currentKind) {
      currentKind = item.kind;
      const groupLabel = document.createElement('p');
      groupLabel.className = 'search-group-label';
      groupLabel.setAttribute('role', 'presentation');
      groupLabel.textContent = searchGroup(item.kind);
      searchResults.appendChild(groupLabel);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'search-result';
    button.id = `search-option-${i}`;
    button.dataset.index = String(i);
    button.dataset.kind = item.kind;
    button.dataset.id = item.id;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', 'false');
    button.tabIndex = -1;
    button.innerHTML = `<span class="search-icon" aria-hidden="true">${esc(item.icon)}</span>
      <span class="search-copy"><span class="search-title">${esc(item.title)}</span><span class="search-sub">${esc(item.subtitle)}</span></span>
      <span class="search-side"><span class="search-meta-pill">${esc(item.meta)}</span><span class="search-enter">↵ ${esc(searchMeta(item.kind))}</span></span>`;
    searchResults.appendChild(button);
  }
  searchCount.textContent = searchMatches.length === 1
    ? t('search.countOne', { 0: query })
    : t('search.countMany', { 0: searchMatches.length, 1: query });
  setSearchActive(0, { scroll: false });
}

function activateSearchItem(index) {
  const item = searchMatches[index];
  if (!item) return;
  const wasGuide = item.kind === 'guide';
  const wasDamper = item.kind === 'damper';
  const guide = item.guide || GUIDES.find((g) => g.id === item.id);
  const capturedTitle = item.title;
  searchDialog.close();
  if (wasGuide) {
    openGuide(guide);
  } else if (wasDamper) {
    activeLibraryTab = 'dampers';
    renderLibrary('dampers');
    $('#library').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('#tab-dampers')?.focus({ preventScroll: true }), RM.matches ? 0 : 420);
  } else {
    applyPreset(item.kind, item.id, { scroll: true });
  }
  // A short, unobtrusive confirmation to assistive tech as well as sighted users.
  announce(t(wasGuide ? 'announce.opening' : 'announce.loaded', { 0: capturedTitle }));
}

function openSearch(trigger) {
  lastSearchTrigger = trigger || document.activeElement;
  if (!searchDialog.open) {
    if (typeof searchDialog.showModal === 'function') searchDialog.showModal();
    else searchDialog.setAttribute('open', '');
  }
  searchInput.value = '';
  // A small delay lets the dialog paint before focus is moved, avoiding scroll jumps.
  requestAnimationFrame(() => {
    searchInput.focus();
    runSearch();
  });
}

function closeSearch() {
  if (!searchDialog.open) return;
  if (typeof searchDialog.close === 'function') searchDialog.close();
  else { searchDialog.removeAttribute('open'); searchDialog.dispatchEvent(new Event('close')); }
}

for (const trigger of $$('[data-open-search]')) {
  trigger.addEventListener('click', () => openSearch(trigger));
}

searchInput.addEventListener('input', runSearch);
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') { event.preventDefault(); setSearchActive(searchActive + 1); }
  else if (event.key === 'ArrowUp') { event.preventDefault(); setSearchActive(searchActive - 1); }
  else if (event.key === 'Home' && event.ctrlKey) { event.preventDefault(); setSearchActive(0); }
  else if (event.key === 'End' && event.ctrlKey) { event.preventDefault(); setSearchActive(searchMatches.length - 1); }
  else if (event.key === 'Enter') {
    if (searchMatches.length) { event.preventDefault(); activateSearchItem(searchActive >= 0 ? searchActive : 0); }
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closeSearch();
  }
});

searchResults.addEventListener('mousemove', (event) => {
  const row = event.target.closest('.search-result');
  if (!row) return;
  const index = Number(row.dataset.index);
  if (Number.isInteger(index) && index !== searchActive) setSearchActive(index, { scroll: false });
});
searchResults.addEventListener('mousedown', (event) => {
  // Keep keyboard focus in the search field while allowing a mouse click to activate a result.
  if (event.target.closest('.search-result')) event.preventDefault();
});
searchResults.addEventListener('click', (event) => {
  const suggestion = event.target.closest('.search-suggestion');
  if (suggestion) {
    searchInput.value = suggestion.dataset.searchQuery;
    runSearch();
    searchInput.focus();
    return;
  }
  const row = event.target.closest('.search-result');
  if (row) activateSearchItem(Number(row.dataset.index));
});

searchDialog.addEventListener('click', (event) => {
  if (event.target === searchDialog) closeSearch();
});
searchDialog.addEventListener('close', () => {
  if (lastSearchTrigger && typeof lastSearchTrigger.focus === 'function') {
    lastSearchTrigger.focus({ preventScroll: true });
  }
});

/* ────────────────────────────── language, static text & photo interactions ────────────────────────────── */
const staticTextBindings = [];
const staticAttributeBindings = [];
const STATIC_SKIP = 'script, style, noscript, svg, code, kbd, [data-i18n-skip]';

/** Capture the original English DOM once, before JavaScript renders any choices. */
function collectStaticLocalizable() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue.trim() || !node.parentElement) return NodeFilter.FILTER_REJECT;
      if (node.parentElement.closest(STATIC_SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const match = node.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match || !match[2]) continue;
    staticTextBindings.push({ node, source: match[2], lead: match[1], trail: match[3] });
  }
  const attrs = ['aria-label', 'placeholder', 'title', 'alt'];
  for (const element of $$('[aria-label], [placeholder], [title], [alt]')) {
    if (element.closest('script, style, noscript, svg, [data-i18n-skip]')) continue;
    for (const attr of attrs) {
      if (element.hasAttribute(attr)) staticAttributeBindings.push({ element, attr, source: element.getAttribute(attr) });
    }
  }
}

function applyStaticLocalization() {
  const dict = localeData.static || {};
  for (const binding of staticTextBindings) {
    const value = Object.prototype.hasOwnProperty.call(dict, binding.source) ? dict[binding.source] : binding.source;
    binding.node.nodeValue = binding.lead + value + binding.trail;
  }
  for (const binding of staticAttributeBindings) {
    const value = Object.prototype.hasOwnProperty.call(dict, binding.source) ? dict[binding.source] : binding.source;
    binding.element.setAttribute(binding.attr, value);
  }
}

async function fetchLocaleData(code) {
  if (localeCache.has(code)) return localeCache.get(code);
  const url = new URL(`../i18n/${code}.json?v=103`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Locale ${code} unavailable (${response.status})`);
  const data = await response.json();
  localeCache.set(code, data);
  return data;
}

function chooseInitialLocale() {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('lang');
  if (requested) {
    const resolved = languageByCode(requested) || languageByCode(mapLanguageTag(requested));
    if (resolved) return resolved.code;
  }
  try {
    const saved = languageByCode(localStorage.getItem('mini4wd-lang'));
    if (saved) return saved.code;
  } catch { /* storage may be unavailable in private browsing */ }
  const tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  return detectBrowserLanguage(tags);
}

function renderLanguageOptions() {
  const host = $('#language-options');
  if (!host) return;
  host.innerHTML = LANGUAGES.map((lang) => `<button class="language-option" type="button" data-lang="${lang.code}" lang="${lang.bcp47}" aria-pressed="false">
    <span class="lang-code" aria-hidden="true" data-i18n-skip>${esc(lang.short)}</span>
    <span class="lang-name" data-i18n-skip>${esc(lang.native)}</span>
    <span class="lang-check" aria-hidden="true">✓</span>
  </button>`).join('');
}

function updateLanguageControls() {
  $('#language-current').textContent = currentLanguage.short;
  const headerTrigger = $('.header-language');
  if (headerTrigger) headerTrigger.setAttribute('aria-label', t('language.change'));
  for (const button of $$('.language-option')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === currentLocale));
  }
}

/** Keep the track-lab link in the visitor's current language. */
function updateTrackPlannerLink() {
  for (const link of $$('a[data-track-link]')) {
    link.setAttribute('href', `track.html?lang=${encodeURIComponent(currentLocale)}`);
  }
}

/** Re-render every localized surface after localeData/currentLanguage change. */
function applyLocaleData() {
  document.documentElement.lang = currentLanguage.bcp47;
  applyStaticLocalization();
  updateTrackPlannerLink();
  document.title = t('meta.title');
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', t('meta.description'));

  renderClassChoices();
  populateChassisSelect();
  populateMotorSelect();
  renderQuickSetups();
  renderGearChoices();
  renderTireChoices();
  renderRatioBarShell();
  renderSources();
  syncControls();
  searchIndex = buildSearchIndex();
  renderLibrary(activeLibraryTab);
  updateAll({ shouldAnnounce: false, animate: false });
  updateLanguageControls();
}

async function setCurrentLanguage(code, { persist = false, animate = false, updateUrl = true, announceChange = false } = {}) {
  let requested = languageByCode(code) || languageByCode(mapLanguageTag(code)) || languageByCode(DEFAULT_LOCALE);
  let data = null;
  try {
    data = await fetchLocaleData(requested.code);
  } catch (error) {
    console.warn('Locale load failed; falling back to English.', error);
    requested = languageByCode(DEFAULT_LOCALE);
    try { data = await fetchLocaleData(DEFAULT_LOCALE); } catch { data = null; }
  }
  currentLanguage = requested;
  currentLocale = requested.code;
  localeData = data || { static: {}, ui: {}, data: {} };

  if (animate && typeof document.startViewTransition === 'function' && !RM.matches) {
    try {
      const transition = document.startViewTransition(() => applyLocaleData());
      await transition.updateCallbackDone;
    } catch (error) {
      console.warn('Language transition fallback.', error);
      applyLocaleData();
    }
  } else {
    applyLocaleData();
  }
  if (persist) {
    try { localStorage.setItem('mini4wd-lang', currentLocale); } catch { /* ignore */ }
  }
  if (updateUrl) writeStateToUrl();
  if (announceChange) announce(t('language.changed', { 0: currentLanguage.native }));
}

const languageDialog = $('#language-dialog');
const languageOptions = $('#language-options');
let lastLanguageTrigger = null;

function openLanguageDialog(trigger) {
  lastLanguageTrigger = trigger || document.activeElement;
  if (!languageDialog.open) languageDialog.showModal();
  requestAnimationFrame(() => {
    const current = $('.language-option[aria-pressed="true"]', languageOptions) || $('.language-option', languageOptions);
    if (current) current.focus();
  });
}
function closeLanguageDialog() {
  if (languageDialog.open) languageDialog.close();
}
for (const trigger of $$('[data-open-language]')) {
  trigger.addEventListener('click', () => {
    setMenu(false);
    openLanguageDialog(trigger);
  });
}
languageOptions?.addEventListener('click', async (event) => {
  const button = event.target.closest('.language-option');
  if (!button) return;
  const code = button.dataset.lang;
  closeLanguageDialog();
  await setCurrentLanguage(code, { persist: true, animate: true, updateUrl: true, announceChange: true });
});
$('#language-close')?.addEventListener('click', closeLanguageDialog);
languageDialog?.addEventListener('click', (event) => {
  if (event.target === languageDialog) closeLanguageDialog();
});
languageDialog?.addEventListener('close', () => {
  if (lastLanguageTrigger && typeof lastLanguageTrigger.focus === 'function') lastLanguageTrigger.focus({ preventScroll: true });
});

/* Real-photo hero: pointer parallax and a playful rev burst. */
function initHeroInteractions() {
  const art = $('#hero-art');
  const revButton = $('#hero-rev');
  if (!art || !revButton) return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let revTimer = 0;
  let lastPointerRev = 0;
  const resetTilt = () => {
    art.style.setProperty('--tilt-x', '0deg');
    art.style.setProperty('--tilt-y', '0deg');
    art.style.setProperty('--shift-x', '0px');
    art.style.setProperty('--shift-y', '0px');
    art.style.setProperty('--glow-x', '50%');
    art.style.setProperty('--glow-y', '50%');
  };
  art.addEventListener('pointermove', (event) => {
    if (RM.matches || !finePointer.matches || art.classList.contains('is-revving') || event.pointerType === 'touch') return;
    const rect = art.getBoundingClientRect();
    const dx = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const dy = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    art.style.setProperty('--tilt-x', `${(-dy * 4).toFixed(2)}deg`);
    art.style.setProperty('--tilt-y', `${(dx * 5).toFixed(2)}deg`);
    art.style.setProperty('--shift-x', `${(dx * 10).toFixed(2)}px`);
    art.style.setProperty('--shift-y', `${(dy * 8).toFixed(2)}px`);
    art.style.setProperty('--glow-x', `${((dx + 0.5) * 100).toFixed(1)}%`);
    art.style.setProperty('--glow-y', `${((dy + 0.5) * 100).toFixed(1)}%`);
  });
  art.addEventListener('pointerleave', resetTilt);
  const triggerRev = () => {
    if (RM.matches) { resetTilt(); return; }
    art.classList.remove('is-revving');
    void art.offsetWidth;
    art.classList.add('is-revving');
    window.clearTimeout(revTimer);
    revTimer = window.setTimeout(() => art.classList.remove('is-revving'), 1120);
  };
  // Start on pointerdown so the click cannot be lost when the parallaxed frame
  // moves beneath the cursor. A normal keyboard activation still arrives as click.
  revButton.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    lastPointerRev = performance.now();
    triggerRev();
  });
  revButton.addEventListener('click', (event) => {
    if (event.detail > 0 && performance.now() - lastPointerRev < 750) return;
    triggerRev();
  });
  // Be forgiving: clicking the photo, sticker or a floating readout also revs.
  art.addEventListener('click', (event) => {
    if (event.target.closest('a, button, input, select, textarea, label')) return;
    triggerRev();
  });
}

/* ────────────────────────────── mobile menu & chrome ────────────────────────────── */
const menuToggle = $('#menu-toggle');
const mobileMenu = $('#mobile-menu');

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  const label = $('.visually-hidden', menuToggle);
  if (label) label.textContent = open ? t('menu.close') : t('menu.open');
}
menuToggle?.addEventListener('click', () => setMenu(mobileMenu.hidden));
mobileMenu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!mobileMenu || mobileMenu.hidden) return;
  if (!event.target.closest('#mobile-menu') && !event.target.closest('#menu-toggle')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenu && !mobileMenu.hidden) {
    setMenu(false);
    menuToggle.focus();
    return;
  }
  if (searchDialog.open || languageDialog.open) return;
  const editable = event.target instanceof Element
    && (event.target.matches('input, textarea, select, [contenteditable="true"]'));
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch(document.activeElement);
    return;
  }
  if (event.key === '/' && !editable && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    openSearch(document.activeElement);
  }
});

function updateHeader() {
  const header = $('.site-header');
  header.classList.toggle('is-scrolled', window.scrollY > 12);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  header.style.setProperty('--scroll-progress', clamp(window.scrollY / maxScroll, 0, 1).toFixed(4));
}
window.addEventListener('scroll', updateHeader, { passive: true });

/* ────────────────────────────── reveal on scroll ────────────────────────────── */
function initReveal() {
  const items = $$('.reveal');
  if (RM.matches || !('IntersectionObserver' in window)) {
    for (const item of items) item.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  for (const item of items) observer.observe(item);
}

/* ────────────────────────────── boot ────────────────────────────── */
async function boot() {
  collectStaticLocalizable();
  renderLanguageOptions();
  readStateFromUrl();
  const wanted = languageByCode(chooseInitialLocale()) || languageByCode(DEFAULT_LOCALE);
  let data = null;
  try {
    data = await fetchLocaleData(wanted.code);
  } catch (error) {
    console.warn('Initial locale unavailable; using English.', error);
    try { data = await fetchLocaleData(DEFAULT_LOCALE); } catch { data = null; }
  }
  currentLanguage = data && languageByCode(wanted.code) ? wanted : languageByCode(DEFAULT_LOCALE);
  currentLocale = currentLanguage.code;
  localeData = data || { static: {}, ui: {}, data: {} };
  applyLocaleData();
  writeStateToUrl();
  initReveal();
  updateHeader();
  initHeroInteractions();
  $('#footer-year').textContent = String(new Date().getFullYear());
  openFaqFromHash();

  window.addEventListener('popstate', () => {
    Object.assign(state, DEFAULTS);
    readStateFromUrl();
    const requested = new URLSearchParams(window.location.search).get('lang');
    const nextLanguage = requested ? (languageByCode(requested) || languageByCode(mapLanguageTag(requested))) : null;
    if (nextLanguage && nextLanguage.code !== currentLocale) {
      setCurrentLanguage(nextLanguage.code, { animate: false, updateUrl: false });
    } else {
      renderTireChoices();
      renderGearChoices();
      populateMotorSelect();
      syncControls();
      updateAll({ shouldAnnounce: false });
      renderLibrary(activeLibraryTab);
    }
  });
  window.addEventListener('hashchange', openFaqFromHash);

  // Expose a tiny read-only debugging surface for manual checks; it is not needed by the UI.
  window.__mini4wdLab = {
    calculate: () => {
      const c = computeSetup();
      return { speedKmh: c.kmh, speedMph: c.kmh / KMH_PER_MPH, motorRpm: c.rpm, wheelRpm: c.wheelRpm, state: { ...state } };
    },
    language: () => currentLocale,
    locale: () => currentLanguage,
  };
}

boot().catch((error) => console.error('Mini 4WD Lab failed to start:', error));
