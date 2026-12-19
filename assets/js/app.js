import {
  MOTORS, GEARS, TIRES, QUICK_SETUPS, DEFAULTS, GUIDES, FAQS, SOURCES,
  PRODUCT_BASE,
} from './data.js';

/* ────────────────────────────── helpers ────────────────────────────── */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const motorMap = new Map(MOTORS.map((m) => [m.id, m]));
const gearMap = new Map(GEARS.map((g) => [g.id, g]));
const tireMap = new Map(TIRES.map((t) => [t.id, t]));
const KMH_PER_MPH = 1.609344;
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');

const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
const fmtRange = (range) => `${range[0].toFixed(1)}–${range[1].toFixed(1)}`;
const trimNum = (n) => Number(n.toFixed(2)).toString();
const gearNum = (ratio) => Number.isInteger(ratio) ? ratio.toFixed(1) : String(ratio);
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const productUrl = (item) => `${PRODUCT_BASE}${item}/index.html`;

/* ────────────────────────────── state & math ────────────────────────────── */
const state = { ...DEFAULTS };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function activeMotor() {
  if (state.motor === 'custom') {
    return {
      id: 'custom',
      custom: true,
      name: 'Custom motor',
      shortName: 'Custom motor',
      rpm: [state.customRpm * 0.8, state.customRpm],
    };
  }
  return motorMap.get(state.motor) || motorMap.get(DEFAULTS.motor);
}
function activeGear() {
  return gearMap.get(state.gear) || gearMap.get(DEFAULTS.gear);
}
function activeTire() {
  if (state.tire === 'custom') {
    return {
      id: 'custom', custom: true, name: 'Custom diameter',
      shortName: 'custom tire', diameter: state.customDiameter,
    };
  }
  return tireMap.get(state.tire) || tireMap.get(DEFAULTS.tire);
}

/** Published endpoints are used for presets; custom motors scale from their 3.0 V figure. */
function motorRpmAt(motor, voltage) {
  if (motor.custom) return motor.rpm[1] * (voltage / 3.0);
  const t = clamp((voltage - 2.4) / (3.0 - 2.4), 0, 1);
  return motor.rpm[0] + (motor.rpm[1] - motor.rpm[0]) * t;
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
const quickSetups = $('#quick-setups');
const ratioBars = $('#ratio-bars');

function populateMotorSelect() {
  const standard = document.createElement('optgroup');
  standard.label = 'Standard · single shaft';
  const pro = document.createElement('optgroup');
  pro.label = 'PRO · double shaft (MS / MA / ME only)';
  for (const motor of MOTORS) {
    const option = document.createElement('option');
    option.value = motor.id;
    option.textContent = `${motor.name} · ${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])} rpm`;
    (motor.layout === 'pro' ? pro : standard).appendChild(option);
  }
  const custom = document.createElement('option');
  custom.value = 'custom';
  custom.textContent = 'Custom motor · enter an RPM';
  motorSelect.append(standard, pro, custom);
}

function renderQuickSetups() {
  quickSetups.innerHTML = QUICK_SETUPS.map((setup) => (
    `<button class="quick-btn" type="button" data-quick="${setup.id}" aria-pressed="false"><span>${esc(setup.name)}</span><i>${esc(setup.hint)}</i></button>`
  )).join('');
}

function gearOptionHtml(gear) {
  return `<label class="gear-option" for="gear-${gear.id}">
    <input type="radio" name="gear" id="gear-${gear.id}" value="${gear.id}">
    <span class="gear-box">
      <span class="gear-ratio">${gearNum(gear.ratio)}<small>:1</small></span>
      <span class="gear-tag">${esc(gear.tag)}</span>
    </span>
  </label>`;
}
function renderGearChoices() {
  const modern = GEARS.filter((g) => g.group === 'modern');
  const legacy = GEARS.filter((g) => g.group === 'legacy');
  $('#gear-options-modern').innerHTML = modern.map(gearOptionHtml).join('');
  $('#gear-options-legacy').innerHTML = legacy.map(gearOptionHtml).join('');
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
      <span class="tire-size">Custom</span>
      <span class="tire-name">Your own outer diameter</span>
      <span class="tire-shape">22–35 mm · rules range</span>
    </span>
  </label>`;
  $('#tire-options').innerHTML = TIRES.map(tireOptionHtml).join('') + custom;
}

function renderRatioBarShell() {
  const ordered = [...GEARS].sort((a, b) => a.ratio - b.ratio);
  ratioBars.innerHTML = ordered.map((gear) => `<button type="button" class="ratio-row" data-ratio="${gear.id}" aria-pressed="false" aria-label="${gear.label} gear ratio">
    <span class="ratio-label">${gearNum(gear.ratio)}<small>:1</small></span>
    <span class="ratio-track"><span class="ratio-fill" style="--w:0%"></span></span>
    <span class="ratio-speed">0.0</span>
  </button>`).join('');
}

/* ────────────────────────────── sync controls from state ────────────────────────────── */
function syncControls() {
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
  customMotorFields.hidden = state.motor !== 'custom';
  customTireFields.hidden = state.tire !== 'custom';
}

/* ────────────────────────────── briefs & warnings ────────────────────────────── */
function renderMotorBrief(motor) {
  if (motor.custom) {
    motorBrief.hidden = true;
    motorBrief.innerHTML = '';
    return;
  }
  motorBrief.hidden = false;
  const layoutLabel = motor.layout === 'pro' ? 'PRO chassis only' : 'Standard chassis';
  const familyLabel = motor.family === 'tuned' ? 'Tuned series' : 'Dash series';
  motorBrief.innerHTML = `<div class="brief-head">
      <span class="brief-name">${esc(motor.shortName)}</span>
      <span class="badge badge-${motor.layout === 'pro' ? 'pro' : 'standard'}">${layoutLabel}</span>
      <span class="badge badge-${motor.family}">${familyLabel}</span>
      ${motor.item === '15186'
        ? `<span class="badge badge-item">Item ${motor.item}</span>`
        : `<a class="badge badge-item" href="${productUrl(motor.item)}" target="_blank" rel="noopener noreferrer">Item ${motor.item} ↗</a>`}
    </div>
    <p class="brief-copy">${esc(motor.summary)}</p>
    <dl class="spec-strip">
      <div><dt>RPM at load</dt><dd>${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])}</dd></div>
      <div><dt>Torque</dt><dd>${fmtRange(motor.torque)} mN·m</dd></div>
      <div><dt>Current draw</dt><dd>${fmtRange(motor.current)} A</dd></div>
    </dl>
    ${motor.layout === 'pro' ? '<p class="motor-race-note is-pro">Double-shaft PRO motor: fits MS, MA and ME chassis only — not a standard single-shaft chassis.</p>' : ''}
    ${motor.raceNote ? `<p class="motor-race-note">${esc(motor.raceNote)} Check your event rules before racing.</p>` : ''}`;
}
function renderTireBrief(tire) {
  if (tire.custom) {
    tireBrief.innerHTML = `<strong>Custom tire:</strong> ${trimNum(tire.diameter)} mm outer diameter. Tamiya's official race rules allow 22–35 mm; double-check your event's class and width rule too.`;
    return;
  }
  tireBrief.innerHTML = `<strong>${esc(tire.name)} · Item ${tire.item}:</strong> ${esc(tire.summary)} <span aria-hidden="true">Official nominal outer diameter: ${trimNum(tire.diameter)} mm.</span>`;
}

const voltageCopy = (value) => {
  if (value >= 2.95) return 'Top of rated range';
  if (value >= 2.75) return 'Mid-to-high rated voltage';
  if (value >= 2.55) return 'Mid-to-low rated voltage';
  return 'Bottom of rated range';
};

/* ────────────────────────────── main UI update ────────────────────────────── */
let announceTimer = 0;
function announce(message) {
  window.clearTimeout(announceTimer);
  announceTimer = window.setTimeout(() => {
    $('#sr-status').textContent = message;
  }, 380);
}

function updateAll({ shouldAnnounce = true } = {}) {
  const calc = computeSetup();
  const { motor, gear, tire, rpm, wheelRpm, kmh, display } = calc;
  const label = unitLabel();
  const displayText = display.toFixed(1);
  const motorRpm24 = motorRpmAt(motor, 2.4);
  const motorRpm30 = motorRpmAt(motor, 3.0);
  const lowSpeed = speedForUnit(speedKmh(motorRpm24, gear.ratio, tire.diameter));
  const highSpeed = speedForUnit(speedKmh(motorRpm30, gear.ratio, tire.diameter));

  // Headline output
  const speedReadout = $('.speed-readout');
  $('#speed-value').textContent = displayText;
  $('#speed-unit-label').textContent = label;
  speedReadout.classList.toggle('is-long', displayText.length >= 5);
  $('#result-subline').textContent = `${motor.custom ? 'Custom motor' : motor.shortName} · ${gear.label} · ${trimNum(tire.diameter)} mm tire · ${state.voltage.toFixed(1)} V`;
  $('#motor-rpm-output').textContent = fmtInt(rpm);
  $('#wheel-rpm-output').textContent = fmtInt(wheelRpm);

  // Voltage window & marker
  $('#result-window').textContent = `${lowSpeed.toFixed(1)} – ${highSpeed.toFixed(1)} ${label}`;
  const axisMax = Math.max(highSpeed * 1.14, 0.001);
  const rangeEl = $('.result-range');
  rangeEl.style.setProperty('--low', `${(lowSpeed / axisMax) * 100}%`);
  rangeEl.style.setProperty('--width', `${((highSpeed - lowSpeed) / axisMax) * 100}%`);
  rangeEl.style.setProperty('--marker', `${clamp((display / axisMax) * 100, 0, 100)}%`);
  rangeEl.setAttribute('aria-label', `Voltage window: ${lowSpeed.toFixed(1)} to ${highSpeed.toFixed(1)} ${label}. Current estimate: ${displayText} ${label} at ${state.voltage.toFixed(2)} volts.`);

  // Ratio sweep
  $('#sweep-unit').textContent = label;
  const ordered = [...GEARS].sort((a, b) => a.ratio - b.ratio);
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
    row.setAttribute('aria-label', `${item.gear.label} gear ratio — ${item.speed.toFixed(1)} ${label}. ${selected ? 'Currently selected.' : 'Select this ratio.'}`);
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
  renderMotorBrief(motor);
  renderTireBrief(tire);
  const warnings = [];
  if (motor.layout === 'pro') warnings.push('PRO motor: double-shaft design fits Mini 4WD PRO (MS, MA, ME) chassis only. Do not fit it to a standard single-shaft chassis.');
  if (motor.raceNote) warnings.push(`${motor.raceNote} Check your event's rules before racing.`);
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
  const pct = clamp(((state.voltage - 2.4) / 0.6) * 100, 0, 100);
  voltageInput.style.setProperty('--voltage-pct', `${pct}%`);
  voltageOutput.textContent = `${state.voltage.toFixed(1)} V`;
  voltageNote.textContent = voltageCopy(state.voltage);

  // Hero art & quick setups
  $('#hero-motor-rpm').textContent = fmtInt(rpm);
  const heroMotorNote = $('#hero-motor-note');
  if (heroMotorNote) heroMotorNote.textContent = `at ${state.voltage.toFixed(2)} V · recommended load`;
  $('#hero-wheel-rpm').textContent = fmtInt(wheelRpm);
  $('#hero-gear-label').textContent = `${gear.label} gear`;
  for (const button of $$('.quick-btn', quickSetups)) {
    const setup = QUICK_SETUPS.find((q) => q.id === button.dataset.quick);
    const active = setup
      && setup.motor === state.motor
      && setup.gear === state.gear
      && setup.tire === state.tire
      && Math.abs(setup.voltage - state.voltage) < 0.001;
    button.setAttribute('aria-pressed', String(Boolean(active)));
  }

  // Live worked example in the math section
  const wheelRounded = fmtInt(wheelRpm);
  let line = `${fmtInt(rpm)} motor rpm ÷ ${gearNum(gear.ratio)} = ${wheelRounded} wheel rpm · ${wheelRounded} × π × ${trimNum(tire.diameter)} mm × 0.00006 = ${kmh.toFixed(1)} km/h`;
  if (state.unit === 'mph') line += ` · ${(kmh / KMH_PER_MPH).toFixed(1)} mph`;
  $('#worked-example-line').textContent = line;
  if (motor.custom) {
    $('#worked-example-note').textContent = `Custom motor: ${fmtInt(state.customRpm)} rpm rated at 3.0 V, scaled in proportion to voltage. At ${state.voltage.toFixed(2)} V the estimate is ${fmtInt(rpm)} rpm.`;
  } else if (state.voltage >= 2.999) {
    $('#worked-example-note').textContent = `Tamiya's official ${motor.shortName} range is ${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])} rpm at 2.4–3.0 V (recommended load). This is the 3.0 V end of the published range.`;
  } else if (state.voltage <= 2.401) {
    $('#worked-example-note').textContent = `Tamiya's official ${motor.shortName} range is ${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])} rpm at 2.4–3.0 V (recommended load). This is the conservative 2.4 V end.`;
  } else {
    $('#worked-example-note').textContent = `At ${state.voltage.toFixed(2)} V, the calculator interpolates ${fmtInt(rpm)} rpm between Tamiya's official ${motor.shortName} endpoints: ${fmtInt(motor.rpm[0])} rpm at 2.4 V and ${fmtInt(motor.rpm[1])} rpm at 3.0 V.`;
  }

  if (shouldAnnounce) {
    announce(`${displayText} ${label === 'mph' ? 'miles per hour' : 'kilometres per hour'} theoretical speed at ${state.voltage.toFixed(2)} volts. ${fmtInt(wheelRpm)} wheel rpm.`);
  }
}

/* ────────────────────────────── URL state ────────────────────────────── */
function writeStateToUrl() {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();
  params.set('motor', state.motor);
  params.set('gear', state.gear);
  params.set('tire', state.tire);
  params.set('v', trimNum(state.voltage));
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
  const motorParam = params.get('motor');
  if (motorMap.has(motorParam)) state.motor = motorParam;
  else if (motorParam === 'custom') {
    state.motor = 'custom';
    const rpm = Number(params.get('rpm'));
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
  if (Number.isFinite(vParam)) state.voltage = clamp(Math.round(vParam * 20) / 20, 2.4, 3.0);
  if (params.get('unit') === 'mph') state.unit = 'mph';
}

function shareUrl() {
  const url = new URL(window.location.href);
  url.hash = '';
  const params = new URLSearchParams();
  params.set('motor', state.motor);
  params.set('gear', state.gear);
  params.set('tire', state.tire);
  params.set('v', trimNum(state.voltage));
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
  state.motor = setup.motor;
  state.gear = setup.gear;
  state.tire = setup.tire;
  state.voltage = setup.voltage;
  syncControls();
  updateAndCommit();
}

function applyPreset(kind, id, { scroll = true } = {}) {
  if (kind === 'motor' && (motorMap.has(id) || id === 'custom')) {
    state.motor = id;
    if (id === 'custom') {
      syncControls();
      updateAndCommit();
      if (scroll) {
        $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
        setTimeout(() => customRpm.focus({ preventScroll: true }), RM.matches ? 0 : 420);
      }
      showToast('Custom motor loaded — enter its RPM at 3.0 V');
      return;
    }
    const motor = motorMap.get(id);
    syncControls();
    updateAndCommit();
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => motorSelect.focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    showToast(`${motor.shortName} loaded into the bench`);
  } else if (kind === 'gear' && gearMap.has(id)) {
    state.gear = id;
    syncControls();
    updateAndCommit();
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $(`#gear-${id}`).focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    showToast(`${gearMap.get(id).label} gear ratio loaded`);
  } else if (kind === 'tire' && (tireMap.has(id) || id === 'custom')) {
    state.tire = id;
    syncControls();
    updateAndCommit();
    if (scroll) {
      $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => $(`#tire-${id}`).focus({ preventScroll: true }), RM.matches ? 0 : 420);
    }
    if (id === 'custom') showToast('Custom tire loaded — enter its outer diameter');
    else showToast(`${tireMap.get(id).name} · ${tireMap.get(id).diameter} mm loaded`);
  }
}

/* ────────────────────────────── events: tune bench ────────────────────────────── */
function validateCustomRpm() {
  const raw = customRpm.value.trim();
  const value = Number(raw);
  let error = '';
  if (!raw || !Number.isFinite(value)) error = 'Enter a number from 1,000 to 60,000 rpm.';
  else if (value < 1000 || value > 60000) error = 'Keep the rated RPM between 1,000 and 60,000.';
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
  if (!raw || !Number.isFinite(value)) error = 'Enter a tire diameter from 22 to 35 mm.';
  else if (value < 22 || value > 35) error = 'Keep the outer diameter between 22 and 35 mm.';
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
  if (target === motorSelect) {
    state.motor = target.value;
    // Reveal / hide the custom field before reading it.
    syncCustomVisibility();
    if (state.motor === 'custom' && !validateCustomRpm()) {
      // Keep the last valid RPM for calculation while the user fixes the field.
    }
    updateAndCommit();
    announce(state.motor === 'custom'
      ? 'Custom motor selected. Enter its rated RPM at 3.0 volts.'
      : `${activeMotor().shortName} selected. ${activeMotor().layout === 'pro' ? 'PRO chassis only.' : 'Standard chassis.'}`);
    return;
  }
  if (target.name === 'gear') {
    state.gear = target.value;
    updateAndCommit();
    return;
  }
  if (target.name === 'tire') {
    state.tire = target.value;
    syncCustomVisibility();
    if (state.tire === 'custom') validateCustomDiameter();
    updateAndCommit();
    return;
  }
});

customRpm.addEventListener('input', () => {
  if (state.motor !== 'custom') return;
  if (validateCustomRpm()) updateAndCommit();
});
customRpm.addEventListener('blur', () => {
  if (state.motor !== 'custom') return;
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
  const value = clamp(parseFloat(voltageInput.value), 2.4, 3.0);
  if (!Number.isFinite(value)) return;
  state.voltage = Math.round(value * 20) / 20;
  updateAndCommit();
});

quickSetups.addEventListener('click', (event) => {
  const button = event.target.closest('.quick-btn');
  if (!button) return;
  applyQuickSetup(button.dataset.quick);
  announce(`${QUICK_SETUPS.find((q) => q.id === button.dataset.quick)?.name || 'Quick'} setup applied.`);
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
  showToast('Default setup restored');
});

/* ────────────────────────────── copy setup ────────────────────────────── */
function setupSummary() {
  const calc = computeSetup();
  const { motor, gear, tire, wheelRpm, kmh, display } = calc;
  const lines = [
    'Mini 4WD Lab — theoretical setup',
    `Motor: ${motor.custom ? `Custom motor · ${fmtInt(state.customRpm)} rpm at 3.0 V` : `${motor.name} (Tamiya ${motor.item}; ${motor.layout === 'pro' ? 'PRO · double shaft' : 'standard · single shaft'})`}`,
    `Gear ratio: ${gear.label}`,
    `Tires: ${tire.custom ? `Custom diameter · ${trimNum(tire.diameter)} mm` : `${tire.diameter} mm ${tire.name} (Tamiya ${tire.item})`}`,
    `Supply: ${state.voltage.toFixed(2)} V`,
    `Theoretical speed: ${display.toFixed(1)} ${unitLabel()}${state.unit === 'mph' ? ` (${kmh.toFixed(1)} km/h)` : ''} · ${fmtInt(wheelRpm)} wheel rpm`,
    'Formula: motor rpm ÷ gear ratio × π × tire diameter (mm) × 0.00006',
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
  showToast(ok ? 'Setup copied — with a share link' : 'Copy failed — select the setup text from the page');
});

/* ────────────────────────────── parts cabinet ────────────────────────────── */
const libraryGrid = $('#library-grid');
const libraryHint = $('#library-hint');
const libraryHints = {
  motors: 'Single-shaft and double-shaft motors, grouped by family.',
  gears: 'Eight ratios from Tamiya\'s official matching list. Fitting varies by chassis and gear set.',
  tires: 'Five Tamiya tire sets, identified by their official outer diameter. Measure your own for custom.',
};
let activeLibraryTab = 'motors';

function motorCardHtml(motor) {
  const family = motor.family === 'tuned' ? 'Tuned' : 'Dash';
  return `<article class="lib-card lib-card-motor">
    <div class="lib-card-head">
      <div class="lib-badges">
        <span class="badge badge-${motor.layout === 'pro' ? 'pro' : 'standard'}">${motor.layout === 'pro' ? 'PRO · double shaft' : 'Standard · single shaft'}</span>
        <span class="badge badge-${motor.family}">${family}</span>
        ${motor.raceNote ? '<span class="badge badge-caution">Open class</span>' : ''}
      </div>
      ${motor.item === '15186'
        ? `<span class="lib-item">Item ${motor.item}</span>`
        : `<a class="lib-item" href="${productUrl(motor.item)}" target="_blank" rel="noopener noreferrer" aria-label="Item ${motor.item} on Tamiya.com">Item ${motor.item} ↗</a>`}
    </div>
    <h3>${esc(motor.name)}</h3>
    <p class="lib-summary">${esc(motor.summary)}</p>
    <div class="lib-rpm"><strong>${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])}</strong><span>rpm · rated range</span></div>
    <dl class="lib-specs">
      <div><dt>Torque at load</dt><dd>${fmtRange(motor.torque)} mN·m</dd></div>
      <div><dt>Current draw</dt><dd>${fmtRange(motor.current)} A</dd></div>
    </dl>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="motor" data-id="${motor.id}" aria-label="Use ${esc(motor.shortName)} in the tune bench">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> Use this motor
      </button>
      <span class="lib-load-note">${motor.layout === 'pro' ? 'PRO chassis only' : 'Standard chassis'}</span>
    </div>
  </article>`;
}

function gearCardHtml(gear) {
  const group = gear.group === 'modern' ? 'Modern ratio' : 'Legacy · early chassis';
  return `<article class="lib-card lib-card-gear">
    <div class="lib-card-head">
      <div class="lib-badges"><span class="badge badge-${gear.group === 'modern' ? 'standard' : 'custom'}">${group}</span><span class="badge badge-dash">${esc(gear.tag)}</span></div>
    </div>
    <div class="lib-gear-ratio">${gearNum(gear.ratio)}<small>:1</small></div>
    <span class="lib-teeth">${gear.gears ? esc(gear.gears) : 'Confirm gear pairing on the official chart'}</span>
    <p class="lib-summary">${esc(gear.summary)}</p>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="gear" data-id="${gear.id}" aria-label="Use ${gear.label} gear ratio in the tune bench">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> Use this ratio
      </button>
      <span class="lib-load-note">Check chassis fit</span>
    </div>
  </article>`;
}

function tireCardHtml(tire) {
  return `<article class="lib-card lib-card-tire">
    <div class="lib-card-head">
      <div class="lib-badges"><span class="badge badge-${tire.family === 'large' ? 'pro' : 'standard'}">${tire.family === 'large' ? 'Large diameter' : 'Small diameter'}</span><span class="badge badge-tuned">${esc(tire.compound)}</span></div>
      <a class="lib-item" href="${productUrl(tire.item)}" target="_blank" rel="noopener noreferrer" aria-label="Item ${tire.item} on Tamiya.com">Item ${tire.item} ↗</a>
    </div>
    <div class="lib-tire-top">
      <span class="lib-tire-ring" style="--d:${tire.diameter}" aria-hidden="true"></span>
      <div>
        <div class="lib-tire-size">${tire.diameter}<small>mm outer dia.</small></div>
        <span class="lib-teeth">${esc(tire.shape)} · ${esc(tire.compound)}</span>
      </div>
    </div>
    <h3>${esc(tire.name)}</h3>
    <p class="lib-summary">${esc(tire.summary)}</p>
    <div class="lib-card-foot">
      <button type="button" class="lib-use" data-kind="tire" data-id="${tire.id}" aria-label="Use ${tire.diameter} millimetre ${esc(tire.name)} in the tune bench">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg> Use these tires
      </button>
      <span class="lib-load-note">${tire.diameter} mm</span>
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
  libraryHint.textContent = libraryHints[tab];
  if (tab === 'motors') libraryGrid.innerHTML = MOTORS.map(motorCardHtml).join('');
  if (tab === 'gears') libraryGrid.innerHTML = GEARS.map(gearCardHtml).join('');
  if (tab === 'tires') libraryGrid.innerHTML = TIRES.map(tireCardHtml).join('');
  libraryGrid.scrollTop = 0;
}

function selectLibraryTab(tab, { focus = false } = {}) {
  if (!['motors', 'gears', 'tires'].includes(tab)) return;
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
$('#tab-gears .tab-count').textContent = String(GEARS.length);
$('#tab-tires .tab-count').textContent = String(TIRES.length);

/* ────────────────────────────── sources & FAQ helpers ────────────────────────────── */
function renderSources() {
  $('#sources-list').innerHTML = SOURCES.map((source, index) => `<a class="source-card" href="${source.url}" target="_blank" rel="noopener noreferrer">
    <span class="source-num">${String(index + 1).padStart(2, '0')}</span>
    <strong>${esc(source.label)}</strong>
    <span>${esc(source.note)}</span>
    <small>Official Tamiya source ↗</small>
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
    state.motor = 'custom';
    syncControls();
    updateAndCommit();
    $('#tune').scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => customRpm.focus({ preventScroll: true }), RM.matches ? 0 : 420);
    showToast('Custom motor loaded — enter its RPM at 3.0 V');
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
  return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildSearchIndex() {
  const index = [];
  for (const motor of MOTORS) {
    const haystack = normalized([
      motor.name, motor.shortName, motor.item, motor.layout === 'pro' ? 'pro double shaft' : 'standard single shaft',
      motor.family, motor.summary, motor.raceNote || '', ...(motor.aliases || []), 'motor rpm speed',
    ].join(' '));
    index.push({
      kind: 'motor', id: motor.id, title: motor.name,
      subtitle: `${motor.layout === 'pro' ? 'PRO · double shaft' : 'Standard · single shaft'} · ${fmtInt(motor.rpm[0])}–${fmtInt(motor.rpm[1])} rpm · Item ${motor.item}`,
      meta: `${fmtInt(motor.rpm[1])} rpm`, icon: motor.family === 'tuned' ? 'T' : 'D', haystack,
    });
  }
  for (const gear of GEARS) {
    const haystack = normalized([
      `gear ratio ${gear.label}`, gearNum(gear.ratio), gear.ratio, gear.tag, gear.gears, gear.summary,
      gear.group === 'legacy' ? 'legacy early chassis old' : 'modern current',
    ].join(' '));
    index.push({
      kind: 'gear', id: gear.id, title: `${gear.label} gear ratio`,
      subtitle: `${gear.tag} · ${gear.gears || 'Legacy ratio · confirm gear pairing'}`,
      meta: gear.group === 'modern' ? 'Modern' : 'Legacy', icon: gearNum(gear.ratio), haystack,
    });
  }
  for (const tire of TIRES) {
    const haystack = normalized([
      tire.name, tire.shortName, tire.item, tire.compound, tire.shape, tire.family, tire.diameter, tire.summary,
      ...(tire.aliases || []), 'tire tyre wheel external diameter mm',
    ].join(' '));
    index.push({
      kind: 'tire', id: tire.id, title: `${tire.diameter} mm ${tire.name}`,
      subtitle: `${tire.compound} · ${tire.shape} · Item ${tire.item}`,
      meta: `${tire.diameter} mm`, icon: String(tire.diameter), haystack,
    });
  }
  for (const guide of GUIDES) {
    const haystack = normalized([
      guide.title, guide.subtitle, guide.blurb, ...(guide.aliases || []),
    ].join(' '));
    index.push({
      kind: 'guide', id: guide.id, title: guide.title, subtitle: guide.subtitle,
      meta: 'Read', icon: '→', haystack, guide,
    });
  }
  index.push({
    kind: 'guide', id: 'guide-custom', title: 'Using an unlisted motor or tire',
    subtitle: 'Bench tip · Custom values',
    meta: 'Open', icon: '+', haystack: normalized('custom motor custom tire unlisted manual rpm diameter measured older vintage kit standard not listed input'),
    guide: { id: 'guide-custom', title: 'Using an unlisted motor or tire' },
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
  return { motor: 'Motors', gear: 'Gear ratios', tire: 'Tire sets', guide: 'Field notes & explainers' }[kind];
}
function searchMeta(kind) {
  return { motor: 'Load motor', gear: 'Load ratio', tire: 'Load tire', guide: 'Open guide' }[kind];
}

function renderSearchEmpty() {
  searchCount.textContent = `${MOTORS.length} motors · ${GEARS.length} ratios · ${TIRES.length} tires · field guide`;
  searchResults.innerHTML = `<div class="search-empty">
    <span class="search-empty-icon" aria-hidden="true">?</span>
    <strong>What are you tuning today?</strong>
    <p>Search a motor, gear ratio, tire or tuning topic. Every part can be loaded straight into the bench.</p>
    <div class="search-suggestions" aria-label="Suggested searches">
      <button class="search-suggestion" type="button" data-search-query="Hyper-Dash 3">Hyper-Dash 3</button>
      <button class="search-suggestion" type="button" data-search-query="3.5">3.5 : 1</button>
      <button class="search-suggestion" type="button" data-search-query="super hard">Super hard</button>
      <button class="search-suggestion" type="button" data-search-query="PRO">PRO motors</button>
      <button class="search-suggestion" type="button" data-search-query="rules">Race rules</button>
    </div>
  </div>`;
  searchMatches = [];
  searchActive = -1;
  searchInput.removeAttribute('aria-activedescendant');
}

function renderSearchNoResults(query) {
  searchCount.textContent = `0 results for “${query}”`;
  searchResults.innerHTML = `<div class="search-empty">
    <span class="search-empty-icon" aria-hidden="true">×</span>
    <strong>No match for “${esc(query)}”.</strong>
    <p>Try a shorter term, an item number, or one of these workshop favourites.</p>
    <div class="search-suggestions" aria-label="Suggested searches">
      <button class="search-suggestion" type="button" data-search-query="motor">motor</button>
      <button class="search-suggestion" type="button" data-search-query="gear">gear</button>
      <button class="search-suggestion" type="button" data-search-query="tire">tire</button>
      <button class="search-suggestion" type="button" data-search-query="formula">formula</button>
      <button class="search-suggestion" type="button" data-search-query="custom">custom</button>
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
  const scored = searchIndex.map((item) => ({ item, score: searchScore(item, nq, tokens) })).filter((entry) => entry.score > 0);
  const limits = { motor: 6, gear: 5, tire: 5, guide: 4 };
  const order = ['motor', 'gear', 'tire', 'guide'];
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
  searchCount.textContent = `${searchMatches.length} ${searchMatches.length === 1 ? 'result' : 'results'} for “${query}”`;
  setSearchActive(0, { scroll: false });
}

function activateSearchItem(index) {
  const item = searchMatches[index];
  if (!item) return;
  const wasGuide = item.kind === 'guide';
  const guide = item.guide || GUIDES.find((g) => g.id === item.id);
  const capturedTitle = item.title;
  searchDialog.close();
  if (wasGuide) {
    openGuide(guide);
  } else {
    applyPreset(item.kind, item.id, { scroll: true });
  }
  // A short, unobtrusive confirmation to assistive tech as well as sighted users.
  announce(`${wasGuide ? 'Opening' : 'Loaded'} ${capturedTitle}`);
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

/* ────────────────────────────── mobile menu & chrome ────────────────────────────── */
const menuToggle = $('#menu-toggle');
const mobileMenu = $('#mobile-menu');

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  const label = $('.visually-hidden', menuToggle);
  if (label) label.textContent = open ? 'Close navigation menu' : 'Open navigation menu';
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
  if (searchDialog.open) return;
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
function boot() {
  populateMotorSelect();
  renderQuickSetups();
  renderGearChoices();
  renderTireChoices();
  renderRatioBarShell();
  renderSources();
  searchIndex = buildSearchIndex();
  readStateFromUrl();
  syncControls();
  renderLibrary('motors');
  updateAll({ shouldAnnounce: false });
  writeStateToUrl();
  initReveal();
  updateHeader();
  $('#footer-year').textContent = String(new Date().getFullYear());
  openFaqFromHash();

  window.addEventListener('popstate', () => {
    Object.assign(state, DEFAULTS);
    readStateFromUrl();
    syncControls();
    updateAll({ shouldAnnounce: false });
  });
  window.addEventListener('hashchange', openFaqFromHash);

  // Expose a tiny read-only debugging surface for manual checks; it is not needed by the UI.
  window.__mini4wdLab = {
    calculate: () => {
      const c = computeSetup();
      return { speedKmh: c.kmh, speedMph: c.kmh / KMH_PER_MPH, motorRpm: c.rpm, wheelRpm: c.wheelRpm, state: { ...state } };
    },
  };
}

boot();
