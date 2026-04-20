const STORAGE_KEY = "wood-loop-finance-scenarios-v1";
const YEARS = [2026, 2027, 2028, 2029, 2030];
const FIXED_LOGISTICS = {
  cratesPerTrip: 60,
  hoursPerTrip: 10,
  kmPerTrip: 400,
};
const PROCESSOR_LOGISTICS_DEFAULTS = {
  cratesPerTrip: 75,
  kmOneWay: 275,
  avgSpeedKmPerHour: 80,
  loadUnloadHoursPerTrip: 1,
};
const OPTION_DEFAULTS = {
  subscriptions: true,
  returnTripRevenue: false,
  personnel: true,
  sales: true,
  admin: true,
  depreciation: true,
};
const OPTION_DEFINITIONS = {
  subscriptions: {
    label: "Abonnementen",
    description: "Voegt deelnemers en abonnementsomzet toe aan het model.",
  },
  returnTripRevenue: {
    label: "Retourrit opbrengst",
    description: "Neemt een handmatig instelbare opbrengst per rit mee voor de retourrit vanuit de recyclefabriek.",
  },
  personnel: {
    label: "Personeelskosten",
    description: "Neemt extra personeelskosten mee in de scenario-uitkomst.",
  },
  sales: {
    label: "Saleskosten",
    description: "Neemt extra saleskosten mee in de scenario-uitkomst.",
  },
  admin: {
    label: "Administratiekosten",
    description: "Neemt extra administratiekosten mee in de scenario-uitkomst.",
  },
  depreciation: {
    label: "Afschrijvingen",
    description: "Neemt afschrijvingen mee in de scenario-uitkomst.",
  },
};

const baseScenario = {
  id: crypto.randomUUID(),
  name: "Basisscenario",
  assumptions: {
    baseYear: 2026,
    cratesByYear: [7700, 9000, 10500, 12000, 13500],
    cratePriceByYear: [25, 25, 25, 25, 25],
    participantsByYear: [100, 117, 136, 156, 175],
    subscriptionPricePerMonthByYear: [25, 25, 25, 25, 25],
    kgPerCrateByYear: [228.16, 228.16, 228.16, 228.16, 228.16],
    woodMix: {
      spaanplaat: 0.5,
      mdf: 0.25,
      abHout: 0.25,
    },
    unilinRates: {
      spaanplaat: 0.04,
      mdf: 0.025,
      abHout: 0.04,
    },
    logistics: {
      hourlyRate: [72, 72, 72, 72, 72],
      kmRate: [0.72, 0.72, 0.72, 0.72, 0.72],
    },
    processorLogistics: structuredClone(PROCESSOR_LOGISTICS_DEFAULTS),
    returnTripRevenueByYear: [500, 500, 500, 500, 500],
    fulfilmentCostPerCrateByYear: [8.333333, 8.333333, 8.333333, 8.333333, 8.333333],
    softwareCostsByYear: [51962.92, 53521.81, 55127.46, 56781.28, 58484.71],
    personnelCostsByYear: [0, 0, 0, 0, 0],
    salesCostsByYear: [0, 0, 0, 0, 0],
    adminCostsByYear: [0, 0, 0, 0, 0],
    depreciationModel: {
      assetValue: 0,
      residualValue: 0,
      usefulLifeYears: 5,
    },
    options: structuredClone(OPTION_DEFAULTS),
  },
};

const formSections = [
  {
    title: "Basisscenario",
    tone: "base",
    description: "Deze opbrengsten en drivers tellen altijd mee in het basisscenario.",
    fields: [
      { key: "cratesByYear", label: "Kratten per jaar", format: "number", step: "1" },
      { key: "participantsByYear", label: "Deelnemers", format: "number", step: "1" },
      { key: "cratePriceByYear", label: "Kratprijs", format: "currency", step: "0.01" },
      { key: "kgPerCrateByYear", label: "Kg per krat", format: "number1", step: "0.01" },
    ],
  },
  {
    title: "Basiskosten",
    tone: "base",
    description: "Deze kostenposten zijn vaste onderdelen van het basisscenario en hebben geen checkbox.",
    fields: [
      { key: "logistics.hourlyRate", label: "Logistiek kratten - uurtarief", format: "currency", step: "0.01" },
      { key: "logistics.kmRate", label: "Logistiek kratten - km-tarief", format: "currency", step: "0.01" },
      {
        key: "fulfilmentCostPerCrateByYear",
        label: "Fulfilment",
        format: "currency",
        step: "0.01",
      },
      { key: "softwareCostsByYear", label: "Software kosten", format: "currency", step: "0.01" },
    ],
  },
  {
    title: "Basisscenario: logistiek naar verwerker",
    tone: "base",
    description: "De rit naar de verwerker telt altijd mee in het basisscenario. De kosten volgen automatisch uit volume en logistieke tarieven.",
    fields: [],
    cardType: "processorLogistics",
  },
  {
    title: "Optie: abonnementen",
    tone: "option",
    description: "Deze omzet telt alleen mee als de optie aan staat. Het aantal deelnemers komt uit het basisscenario hierboven.",
    optionKey: "subscriptions",
    fields: [
      {
        key: "subscriptionPricePerMonthByYear",
        label: "Abonnement p/m",
        format: "currency",
        step: "0.01",
      },
    ],
  },
  {
    title: "Optie: retourrit opbrengst",
    tone: "option",
    description: "Deze extra opbrengst telt alleen mee als de optie aan staat.",
    fields: [
      {
        key: "returnTripRevenueByYear",
        label: "Opbrengst retourrit per rit",
        format: "currency",
        step: "0.01",
        optionKey: "returnTripRevenue",
      },
    ],
  },
  {
    title: "Optie: extra kosten",
    tone: "option",
    description: "Zet per kostensoort aan of die wordt meegenomen in het model.",
    fields: [
      {
        key: "personnelCostsByYear",
        label: "Personeelskosten",
        format: "currency",
        step: "0.01",
        optionKey: "personnel",
      },
      {
        key: "salesCostsByYear",
        label: "Saleskosten",
        format: "currency",
        step: "0.01",
        optionKey: "sales",
      },
      {
        key: "adminCostsByYear",
        label: "Administratiekosten",
        format: "currency",
        step: "0.01",
        optionKey: "admin",
      },
      {
        key: "depreciationModel",
        label: "Afschrijvingen",
        optionKey: "depreciation",
        fieldType: "depreciation",
      },
    ],
  },
];

const heroStatsEl = document.getElementById("hero-stats");
const appSecurityStatusEl = document.getElementById("app-security-status");
const logoutButtonEl = document.getElementById("logout-button");
const scenarioListEl = document.getElementById("scenario-list");
const scenarioTitleEl = document.getElementById("scenario-title");
const scenarioFormEl = document.getElementById("scenario-form");
const fixedAssumptionsEl = document.getElementById("fixed-assumptions");
const kpiCardsEl = document.getElementById("kpi-cards");
const comparisonChartEl = document.getElementById("comparison-chart");
const financialModelSummaryEl = document.getElementById("financial-model-summary");
const resultsTableEl = document.getElementById("results-table");
const metricPopupEl = document.getElementById("metric-popup");
const metricPopupBackdropEl = document.getElementById("metric-popup-backdrop");
const metricPopupTitleEl = document.getElementById("metric-popup-title");
const metricPopupBodyEl = document.getElementById("metric-popup-body");
const metricPopupCloseEl = document.getElementById("metric-popup-close");
const metricPopupCardEl = metricPopupEl.querySelector(".metric-popup-card");
const newScenarioButton = document.getElementById("new-scenario-button");
const duplicateScenarioButton = document.getElementById("duplicate-scenario-button");
const resetScenarioButton = document.getElementById("reset-scenario-button");

let state = createDefaultState();
let saveTimeoutId = null;

initializeApp();

function createDefaultState() {
  return {
    selectedScenarioId: baseScenario.id,
    scenarios: [structuredClone(baseScenario)],
  };
}

function normalizeState(rawState) {
  if (!rawState?.scenarios?.length) {
    return createDefaultState();
  }

  rawState.scenarios = rawState.scenarios.map((scenario) => ({
    ...scenario,
    assumptions: {
      ...scenario.assumptions,
      returnTripRevenueByYear:
        scenario.assumptions?.returnTripRevenueByYear ??
        structuredClone(baseScenario.assumptions.returnTripRevenueByYear),
      logistics: {
        hourlyRate:
          scenario.assumptions?.logistics?.hourlyRate ??
          structuredClone(baseScenario.assumptions.logistics.hourlyRate),
        kmRate: scenario.assumptions?.logistics?.kmRate ?? structuredClone(baseScenario.assumptions.logistics.kmRate),
      },
      processorLogistics: {
        ...structuredClone(PROCESSOR_LOGISTICS_DEFAULTS),
        ...(scenario.assumptions?.processorLogistics ?? {}),
      },
      woodMix: {
        ...structuredClone(baseScenario.assumptions.woodMix),
        ...(scenario.assumptions?.woodMix ?? {}),
      },
      unilinRates: {
        ...structuredClone(baseScenario.assumptions.unilinRates),
        ...(scenario.assumptions?.unilinRates ?? {}),
      },
      fulfilmentCostPerCrateByYear:
        scenario.assumptions?.fulfilmentCostPerCrateByYear ??
        structuredClone(baseScenario.assumptions.fulfilmentCostPerCrateByYear),
      softwareCostsByYear:
        scenario.assumptions?.softwareCostsByYear ??
        structuredClone(baseScenario.assumptions.softwareCostsByYear),
      personnelCostsByYear:
        scenario.assumptions?.personnelCostsByYear ??
        structuredClone(baseScenario.assumptions.personnelCostsByYear),
      salesCostsByYear:
        scenario.assumptions?.salesCostsByYear ??
        structuredClone(baseScenario.assumptions.salesCostsByYear),
      adminCostsByYear:
        scenario.assumptions?.adminCostsByYear ??
        structuredClone(baseScenario.assumptions.adminCostsByYear),
      depreciationModel: {
        ...structuredClone(baseScenario.assumptions.depreciationModel),
        ...(scenario.assumptions?.depreciationModel ?? {}),
      },
      options: {
        ...structuredClone(OPTION_DEFAULTS),
        ...(scenario.assumptions?.options ?? {}),
      },
    },
  }));

  return rawState;
}

function loadLegacyLocalState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return null;
    }
    return normalizeState(JSON.parse(saved));
  } catch (error) {
    console.error("Kon oude lokale state niet lezen.", error);
    return null;
  }
}

async function fetchRemoteState() {
  const response = await fetch("/api/state");
  if (!response.ok) {
    throw new Error("Kon beveiligde state niet ophalen.");
  }
  const payload = await response.json();
  return payload.state ? normalizeState(payload.state) : null;
}

async function persistStateImmediately() {
  const response = await fetch("/api/state", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state }),
  });
  if (!response.ok) {
    throw new Error("Kon beveiligde state niet opslaan.");
  }
}

function saveState() {
  if (saveTimeoutId) {
    clearTimeout(saveTimeoutId);
  }
  saveTimeoutId = window.setTimeout(() => {
    saveTimeoutId = null;
    persistStateImmediately().catch((error) => {
      console.error(error);
    });
  }, 120);
}

async function initializeApp() {
  await initializeSecurityUi();
  try {
    const remoteState = await fetchRemoteState();
    if (remoteState) {
      state = remoteState;
    } else {
      const legacyState = loadLegacyLocalState();
      if (legacyState) {
        state = legacyState;
        await persistStateImmediately();
      } else {
        state = createDefaultState();
        await persistStateImmediately();
      }
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Kon beveiligde data niet initialiseren.", error);
    const legacyState = loadLegacyLocalState();
    state = legacyState ?? createDefaultState();
  }
  render();
}

function getSelectedScenario() {
  return state.scenarios.find((scenario) => scenario.id === state.selectedScenarioId) ?? state.scenarios[0];
}

function getScenarioOptions(scenario) {
  return {
    ...OPTION_DEFAULTS,
    ...(scenario.assumptions.options ?? {}),
  };
}

function getActiveOptionLabels(optionState) {
  return Object.entries(OPTION_DEFINITIONS)
    .filter(([key]) => optionState[key])
    .map(([key, option]) => option.label);
}

function formatOptionSummary(optionState) {
  const active = getActiveOptionLabels(optionState);
  if (!active.length) {
    return "Alleen basisscenario";
  }
  return `${active.length} optie${active.length === 1 ? "" : "s"} actief`;
}

function formatOptionStatus(isActive) {
  return isActive ? "aan" : "uit";
}

function getPathValue(object, path) {
  return path.split(".").reduce((value, segment) => value[segment], object);
}

function setPathValue(object, path, value) {
  const segments = path.split(".");
  const last = segments.pop();
  const target = segments.reduce((accumulator, segment) => accumulator[segment], object);
  target[last] = value;
}

function formatCurrency(value, digits = 2) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function formatNumber(value, digits = 0) {
  return new Intl.NumberFormat("nl-NL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

function formatPercentage(value) {
  return `${formatNumber(value * 100, 1)}%`;
}

function formatDetailNumber(value, suffix = "") {
  return `${formatNumber(value, 2)}${suffix}`;
}

function formatFieldValue(value, format) {
  if (format === "currency") {
    return formatCurrency(value);
  }
  if (format === "number1") {
    return formatNumber(value, 1);
  }
  return formatNumber(value);
}

function safeDivide(numerator, denominator) {
  return denominator ? numerator / denominator : 0;
}

function clampDepreciationValue(value) {
  return Number.isFinite(value) ? value : 0;
}

function calculateDepreciationSeries(model) {
  const assetValue = clampDepreciationValue(Number(model.assetValue || 0));
  const residualValue = clampDepreciationValue(Number(model.residualValue || 0));
  const usefulLifeYears = Math.max(1, Math.round(Number(model.usefulLifeYears || 1)));
  const annualDepreciation = Math.max(0, (assetValue - residualValue) / usefulLifeYears);
  return YEARS.map((_, index) => (index < usefulLifeYears ? annualDepreciation : 0));
}

function formatDetailLines(lines) {
  return lines.map((line) => `<li>${line}</li>`).join("");
}

function createDetailList(lines) {
  return `<ul class="calc-list">${formatDetailLines(lines)}</ul>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function openMetricPopup(title, sections) {
  metricPopupTitleEl.textContent = title;
  metricPopupBodyEl.innerHTML = sections
    .map(
      (section) => `
        <section class="metric-popup-section">
          <h4>${escapeHtml(section.title)}</h4>
          ${createDetailList(section.lines)}
        </section>
      `
    )
    .join("");
  metricPopupEl.hidden = false;
  metricPopupEl.setAttribute("aria-hidden", "false");
  document.body.classList.add("popup-open");
}

function closeMetricPopup() {
  metricPopupEl.hidden = true;
  metricPopupEl.setAttribute("aria-hidden", "true");
  metricPopupBodyEl.innerHTML = "";
  document.body.classList.remove("popup-open");
}

function calculateYear(scenario, index) {
  const assumptions = scenario.assumptions;
  const optionState = getScenarioOptions(scenario);
  const processorLogistics = {
    ...structuredClone(PROCESSOR_LOGISTICS_DEFAULTS),
    ...(assumptions.processorLogistics ?? {}),
  };
  const crates = assumptions.cratesByYear[index];
  const cratePrice = assumptions.cratePriceByYear[index];
  const participants = assumptions.participantsByYear[index];
  const subscriptionPrice = assumptions.subscriptionPricePerMonthByYear[index];
  const kgPerCrate = assumptions.kgPerCrateByYear[index];

  const trips = crates / FIXED_LOGISTICS.cratesPerTrip;
  const tripHours = trips * FIXED_LOGISTICS.hoursPerTrip;
  const tripKm = trips * FIXED_LOGISTICS.kmPerTrip;
  const logisticsCost =
    tripHours * assumptions.logistics.hourlyRate[index] +
    tripKm * assumptions.logistics.kmRate[index];
  const driveHoursPerTrip = safeDivide(processorLogistics.kmOneWay, processorLogistics.avgSpeedKmPerHour);
  const recycleHoursPerTrip = driveHoursPerTrip + processorLogistics.loadUnloadHoursPerTrip;
  const walkingFloors = crates / processorLogistics.cratesPerTrip;
  const recycleTrips = walkingFloors;
  const recycleTripHours = recycleTrips * recycleHoursPerTrip;
  const recycleTripKm = recycleTrips * processorLogistics.kmOneWay;
  const recycleTransportCost =
    recycleTripHours * assumptions.logistics.hourlyRate[index] +
    recycleTripKm * assumptions.logistics.kmRate[index];
  const fulfilmentCost = crates * assumptions.fulfilmentCostPerCrateByYear[index];

  const totalKg = crates * kgPerCrate;
  const kgSpaanplaat = totalKg * assumptions.woodMix.spaanplaat;
  const kgMdf = totalKg * assumptions.woodMix.mdf;
  const kgAbHout = totalKg * assumptions.woodMix.abHout;

  const crateRevenue = crates * cratePrice;
  const unilinRevenue =
    kgSpaanplaat * assumptions.unilinRates.spaanplaat +
    kgMdf * assumptions.unilinRates.mdf +
    kgAbHout * assumptions.unilinRates.abHout;
  const subscriptionRevenue = participants * subscriptionPrice * 12;
  const returnTripRevenuePerTrip = assumptions.returnTripRevenueByYear[index];

  const softwareCost = assumptions.softwareCostsByYear[index];
  const personnelCost = assumptions.personnelCostsByYear[index];
  const salesCost = assumptions.salesCostsByYear[index];
  const adminCost = assumptions.adminCostsByYear[index];
  const depreciationSeries = calculateDepreciationSeries(assumptions.depreciationModel);
  const depreciation = depreciationSeries[index];
  const includedSubscriptionRevenue = optionState.subscriptions ? subscriptionRevenue : 0;
  const returnTripRevenue = recycleTrips * returnTripRevenuePerTrip;
  const includedReturnTripRevenue = optionState.returnTripRevenue ? returnTripRevenue : 0;
  const includedPersonnelCost = optionState.personnel ? personnelCost : 0;
  const includedSalesCost = optionState.sales ? salesCost : 0;
  const includedAdminCost = optionState.admin ? adminCost : 0;
  const includedDepreciation = optionState.depreciation ? depreciation : 0;

  const currentRevenue = crateRevenue + unilinRevenue;
  const currentCost = logisticsCost + fulfilmentCost + recycleTransportCost + softwareCost;
  const normalizedRevenue = currentRevenue + includedSubscriptionRevenue + includedReturnTripRevenue;
  const normalizedCost =
    currentCost +
    includedPersonnelCost +
    includedSalesCost +
    includedAdminCost +
    includedDepreciation;

  return {
    year: YEARS[index],
    crates,
    participants,
    trips,
    tripHours,
    tripKm,
    walkingFloors,
    recycleTrips,
    driveHoursPerTrip,
    recycleLoadUnloadHoursPerTrip: processorLogistics.loadUnloadHoursPerTrip,
    recycleHoursPerTrip,
    recycleTripHours,
    recycleTripKm,
    processorLogisticsCratesPerTrip: processorLogistics.cratesPerTrip,
    processorLogisticsKmOneWay: processorLogistics.kmOneWay,
    processorLogisticsAvgSpeedKmPerHour: processorLogistics.avgSpeedKmPerHour,
    totalKg,
    kgSpaanplaat,
    kgMdf,
    kgAbHout,
    crateRevenue,
    unilinRevenue,
    subscriptionRevenue,
    includedSubscriptionRevenue,
    returnTripRevenuePerTrip,
    returnTripRevenue,
    includedReturnTripRevenue,
    currentRevenue,
    currentCost,
    currentEbitda: currentRevenue - currentCost,
    normalizedRevenue,
    normalizedCost,
    normalizedEbitda: normalizedRevenue - normalizedCost,
    logisticsCost,
    logisticsHourlyRate: assumptions.logistics.hourlyRate[index],
    logisticsKmRate: assumptions.logistics.kmRate[index],
    recycleTransportCost,
    fulfilmentCost,
    softwareCost,
    personnelCost,
    includedPersonnelCost,
    salesCost,
    includedSalesCost,
    adminCost,
    includedAdminCost,
    depreciation,
    includedDepreciation,
    depreciationAssetValue: assumptions.depreciationModel.assetValue,
    depreciationResidualValue: assumptions.depreciationModel.residualValue,
    depreciationUsefulLifeYears: assumptions.depreciationModel.usefulLifeYears,
    costPerCrateCurrent: currentCost / crates,
    costPerCrateNormalized: normalizedCost / crates,
    revenuePerCrateCurrent: currentRevenue / crates,
    revenuePerCrateNormalized: normalizedRevenue / crates,
    cratesPerHour: crates / tripHours,
  };
}

function calculateScenario(scenario) {
  return YEARS.map((_, index) => calculateYear(scenario, index));
}

function renderScenarioList() {
  scenarioListEl.innerHTML = "";
  const template = document.getElementById("scenario-item-template");

  state.scenarios.forEach((scenario) => {
    const metrics = calculateScenario(scenario);
    const lastYear = metrics[metrics.length - 1];
    const optionState = getScenarioOptions(scenario);
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".scenario-name").textContent = scenario.name;
    node.querySelector(".scenario-meta").textContent =
      `${formatNumber(lastYear.crates)} kratten in ${lastYear.year} · ${formatOptionSummary(optionState)}`;
    node.classList.toggle("is-active", scenario.id === state.selectedScenarioId);
    node.addEventListener("click", () => {
      state.selectedScenarioId = scenario.id;
      saveState();
      render();
    });
    scenarioListEl.append(node);
  });
}

function createYearInputs(path, label, values) {
  return null;
}

function updateFieldSeries(path, updater) {
  const scenario = getSelectedScenario();
  const currentValues = [...getPathValue(scenario.assumptions, path)];
  const nextValues = updater(currentValues);
  setPathValue(scenario.assumptions, path, nextValues);
  saveState();
  render(false);
}

function createFieldCard(field, values, options = {}) {
  const wrapper = document.createElement("section");
  wrapper.className = `driver-card ${options.tone === "option" ? "driver-card-option" : "driver-card-base"}`;
  if (options.isInactive) {
    wrapper.classList.add("is-inactive");
  }

  const stepGuess = values.length > 1 ? values[1] - values[0] : 0;
  const preview = YEARS.map((year, index) => ({
    year,
    value: values[index],
  }));
  const cardTag = options.optionLabel
    ? `<span class="card-tag card-tag-option">${options.optionLabel}${options.isInactive ? " uit" : " aan"}</span>`
    : `<span class="card-tag card-tag-base">Basisscenario</span>`;
  const helperText = options.isInactive
    ? "Deze invoer blijft bewaard, maar telt nu niet mee in de berekening."
    : "Pas 2026 en de jaarlijkse wijziging aan. De volgende jaren lopen direct mee.";

  wrapper.innerHTML = `
    <div class="driver-card-top">
      <div>
        <div class="driver-card-label-row">
          <h4>${field.label}</h4>
          ${cardTag}
        </div>
        <p>${helperText}</p>
      </div>
      <button class="ghost-button driver-toggle" type="button">Per jaar verfijnen</button>
    </div>
    <div class="driver-quick-grid">
      <div class="field">
        <label for="${field.key}-base">Basis ${YEARS[0]}</label>
        <input id="${field.key}-base" type="number" step="${field.step ?? "0.01"}" value="${values[0]}" />
      </div>
      <div class="field">
        <label for="${field.key}-delta">Jaarlijkse wijziging</label>
        <input id="${field.key}-delta" type="number" step="${field.step ?? "0.01"}" value="${stepGuess}" />
      </div>
    </div>
    <div class="driver-preview">
      ${preview
        .map(
          (item) => `
            <div class="driver-preview-chip">
              <span>${item.year}</span>
              <strong>${formatFieldValue(item.value, field.format)}</strong>
            </div>
          `
        )
        .join("")}
    </div>
    <div class="driver-year-grid" hidden>
      ${YEARS.map(
        (year, index) => `
          <div class="field">
            <label for="${field.key}-${year}">${year}</label>
            <input id="${field.key}-${year}" data-year-index="${index}" type="number" step="${field.step ?? "0.01"}" value="${values[index]}" />
          </div>
        `
      ).join("")}
    </div>
  `;

  const baseInput = wrapper.querySelector(`#${CSS.escape(field.key)}-base`);
  const deltaInput = wrapper.querySelector(`#${CSS.escape(field.key)}-delta`);
  const toggleButton = wrapper.querySelector(".driver-toggle");
  const yearGrid = wrapper.querySelector(".driver-year-grid");

  const applySeries = () => {
    const baseValue = Number(baseInput.value || 0);
    const deltaValue = Number(deltaInput.value || 0);
    updateFieldSeries(field.key, () =>
      YEARS.map((_, index) => {
        const nextValue = baseValue + deltaValue * index;
        return field.step === "1" ? Math.round(nextValue) : Number(nextValue.toFixed(2));
      })
    );
  };

  baseInput.addEventListener("change", applySeries);
  deltaInput.addEventListener("change", applySeries);

  toggleButton.addEventListener("click", () => {
    const nextHidden = !yearGrid.hidden;
    yearGrid.hidden = nextHidden;
    toggleButton.textContent = nextHidden ? "Per jaar verfijnen" : "Verfijnen verbergen";
  });

  yearGrid.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", (event) => {
      const yearIndex = Number(event.target.dataset.yearIndex);
      updateFieldSeries(field.key, (currentValues) => {
        const nextValues = [...currentValues];
        nextValues[yearIndex] = Number(event.target.value || 0);
        return nextValues;
      });
    });
  });

  return wrapper;
}

function createDepreciationCard(field, model, options = {}) {
  const wrapper = document.createElement("section");
  wrapper.className = `driver-card ${options.tone === "option" ? "driver-card-option" : "driver-card-base"}`;
  if (options.isInactive) {
    wrapper.classList.add("is-inactive");
  }

  const assetValue = Number(model.assetValue || 0);
  const residualValue = Number(model.residualValue || 0);
  const usefulLifeYears = Math.max(1, Math.round(Number(model.usefulLifeYears || 1)));
  const series = calculateDepreciationSeries(model);
  const annualAmount = series[0] ?? 0;
  const cardTag = options.optionLabel
    ? `<span class="card-tag card-tag-option">${options.optionLabel}${options.isInactive ? " uit" : " aan"}</span>`
    : `<span class="card-tag card-tag-base">Basisscenario</span>`;
  const helperText = options.isInactive
    ? "Deze berekening blijft zichtbaar, maar telt nu niet mee in de scenario-uitkomst."
    : "Jaarlijkse afschrijving = (totale waarde - restwaarde) / looptijd.";

  wrapper.innerHTML = `
    <div class="driver-card-top">
      <div>
        <div class="driver-card-label-row">
          <h4>${field.label}</h4>
          ${cardTag}
        </div>
        <p>${helperText}</p>
      </div>
    </div>
    <div class="driver-quick-grid driver-quick-grid-3">
      <div class="field">
        <label for="${field.key}-asset">Totale waarde</label>
        <input id="${field.key}-asset" type="number" step="0.01" value="${assetValue}" />
      </div>
      <div class="field">
        <label for="${field.key}-residual">Restwaarde</label>
        <input id="${field.key}-residual" type="number" step="0.01" value="${residualValue}" />
      </div>
      <div class="field">
        <label for="${field.key}-life">Looptijd (jaren)</label>
        <input id="${field.key}-life" type="number" min="1" step="1" value="${usefulLifeYears}" />
      </div>
    </div>
    <div class="formula-chip">
      <span>Formule</span>
      <strong>(${formatCurrency(assetValue)} - ${formatCurrency(residualValue)}) / ${formatNumber(usefulLifeYears)} = ${formatCurrency(annualAmount)} per jaar</strong>
    </div>
    <div class="driver-preview">
      ${YEARS.map(
        (year, index) => `
          <div class="driver-preview-chip">
            <span>${year}</span>
            <strong>${formatCurrency(series[index])}</strong>
          </div>
        `
      ).join("")}
    </div>
  `;

  const assetInput = wrapper.querySelector(`#${CSS.escape(field.key)}-asset`);
  const residualInput = wrapper.querySelector(`#${CSS.escape(field.key)}-residual`);
  const lifeInput = wrapper.querySelector(`#${CSS.escape(field.key)}-life`);

  const applyModel = () => {
    const scenario = getSelectedScenario();
    scenario.assumptions.depreciationModel = {
      assetValue: Number(assetInput.value || 0),
      residualValue: Number(residualInput.value || 0),
      usefulLifeYears: Math.max(1, Math.round(Number(lifeInput.value || 1))),
    };
    saveState();
    render(false);
  };

  assetInput.addEventListener("change", applyModel);
  residualInput.addEventListener("change", applyModel);
  lifeInput.addEventListener("change", applyModel);

  return wrapper;
}

function createUnilinSpecificationCard(assumptions) {
  const wrapper = document.createElement("section");
  wrapper.className = "driver-card driver-card-base";
  const mix = assumptions.woodMix;
  const rates = assumptions.unilinRates;
  const totalMix = mix.spaanplaat + mix.mdf + mix.abHout;

  wrapper.innerHTML = `
    <div class="driver-card-top">
      <div>
        <div class="driver-card-label-row">
          <h4>Specificatie Unilin-opbrengsten</h4>
          <span class="card-tag card-tag-base">Basisscenario</span>
        </div>
        <p>Pas de houtmix en opbrengst per kg aan. Deze waarden bepalen direct de Unilin-omzet in elk jaar.</p>
      </div>
    </div>
    <div class="unilin-spec-grid">
      <div class="field">
        <label for="unilin-mix-spaanplaat">Mix spaanplaat</label>
        <input id="unilin-mix-spaanplaat" data-unilin-path="woodMix.spaanplaat" type="number" min="0" max="1" step="0.01" value="${mix.spaanplaat}" />
      </div>
      <div class="field">
        <label for="unilin-rate-spaanplaat">Tarief spaanplaat per kg</label>
        <input id="unilin-rate-spaanplaat" data-unilin-path="unilinRates.spaanplaat" type="number" min="0" step="0.001" value="${rates.spaanplaat}" />
      </div>
      <div class="field">
        <label for="unilin-mix-mdf">Mix MDF</label>
        <input id="unilin-mix-mdf" data-unilin-path="woodMix.mdf" type="number" min="0" max="1" step="0.01" value="${mix.mdf}" />
      </div>
      <div class="field">
        <label for="unilin-rate-mdf">Tarief MDF per kg</label>
        <input id="unilin-rate-mdf" data-unilin-path="unilinRates.mdf" type="number" min="0" step="0.001" value="${rates.mdf}" />
      </div>
      <div class="field">
        <label for="unilin-mix-abhout">Mix AB-hout</label>
        <input id="unilin-mix-abhout" data-unilin-path="woodMix.abHout" type="number" min="0" max="1" step="0.01" value="${mix.abHout}" />
      </div>
      <div class="field">
        <label for="unilin-rate-abhout">Tarief AB-hout per kg</label>
        <input id="unilin-rate-abhout" data-unilin-path="unilinRates.abHout" type="number" min="0" step="0.001" value="${rates.abHout}" />
      </div>
    </div>
    <div class="formula-chip">
      <span>Controle</span>
      <strong>Totale houtmix: ${formatPercentage(totalMix)}${Math.abs(totalMix - 1) < 0.0001 ? "" : " (advies: laat dit optellen tot 100%)"}</strong>
    </div>
  `;

  wrapper.querySelectorAll("[data-unilin-path]").forEach((input) => {
    input.addEventListener("change", (event) => {
      const scenario = getSelectedScenario();
      const path = event.target.dataset.unilinPath;
      const nextValue = Number(event.target.value || 0);
      setPathValue(scenario.assumptions, path, nextValue);
      saveState();
      render(false);
    });
  });

  return wrapper;
}

function createProcessorLogisticsCard(scenario) {
  const assumptions = {
    ...structuredClone(PROCESSOR_LOGISTICS_DEFAULTS),
    ...(scenario.assumptions.processorLogistics ?? {}),
  };
  const latest = calculateScenario(scenario)[0];
  const wrapper = document.createElement("section");
  wrapper.className = "driver-card driver-card-base driver-card-highlight";
  wrapper.innerHTML = `
    <div class="driver-card-top">
      <div>
        <div class="driver-card-label-row">
          <h4>Logistiek naar verwerker</h4>
          <span class="card-tag card-tag-base">Basisscenario</span>
        </div>
        <p>Deze kostenpost is vast onderdeel van het basisscenario. Pas de heenreis, walking floors en laden/lossen aan; de rijtijd volgt automatisch uit km / 80 km/u.</p>
      </div>
    </div>
    <div class="driver-quick-grid driver-quick-grid-3">
      <div class="field">
        <label for="processor-logistics-km">Aantal km naar verwerker (alleen heenreis)</label>
        <input id="processor-logistics-km" data-processor-path="kmOneWay" type="number" min="0" step="1" value="${assumptions.kmOneWay}" />
      </div>
      <div class="field">
        <label for="processor-logistics-crates">Walking floors / kratten per rit</label>
        <input id="processor-logistics-crates" data-processor-path="cratesPerTrip" type="number" min="1" step="1" value="${assumptions.cratesPerTrip}" />
      </div>
      <div class="field">
        <label for="processor-logistics-load">Laden/lossen per rit</label>
        <input id="processor-logistics-load" data-processor-path="loadUnloadHoursPerTrip" type="number" min="0" step="0.1" value="${assumptions.loadUnloadHoursPerTrip}" />
      </div>
    </div>
    <div class="formula-chip">
      <span>Berekening ${YEARS[0]}</span>
      <strong>${formatNumber(assumptions.kmOneWay)} km heen / ${formatNumber(assumptions.avgSpeedKmPerHour)} km/u = ${formatDetailNumber(latest.driveHoursPerTrip, " uur")} rijtijd per rit</strong>
    </div>
    <div class="formula-chip">
      <span>Totale ritduur ${YEARS[0]}</span>
      <strong>${formatDetailNumber(latest.driveHoursPerTrip, " uur")} rijden + ${formatDetailNumber(assumptions.loadUnloadHoursPerTrip, " uur")} laden/lossen = ${formatDetailNumber(latest.recycleHoursPerTrip, " uur")} per rit</strong>
    </div>
    <div class="formula-chip">
      <span>Kosten ${YEARS[0]}</span>
      <strong>${formatDetailNumber(latest.recycleTrips)} ritten x logistieke tarieven = ${formatCurrency(latest.recycleTransportCost)}</strong>
    </div>
    <div class="driver-preview">
      ${calculateScenario(scenario)
        .map(
          (year) => `
            <div class="driver-preview-chip">
              <span>${year.year}</span>
              <strong>${formatCurrency(year.recycleTransportCost)}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;

  wrapper.querySelectorAll("[data-processor-path]").forEach((input) => {
    input.addEventListener("change", (event) => {
      const activeScenario = getSelectedScenario();
      const path = `processorLogistics.${event.target.dataset.processorPath}`;
      const nextValue = Number(event.target.value || 0);
      const normalizedValue = path.endsWith("cratesPerTrip") ? Math.max(1, Math.round(nextValue)) : nextValue;
      setPathValue(activeScenario.assumptions, path, normalizedValue);
      saveState();
      render(false);
    });
  });

  return wrapper;
}

function renderForm() {
  const scenario = getSelectedScenario();
  const optionState = getScenarioOptions(scenario);
  scenarioTitleEl.textContent = scenario.name;
  scenarioFormEl.innerHTML = "";

  const nameField = document.createElement("div");
  nameField.className = "field";
  const nameLabel = document.createElement("label");
  nameLabel.setAttribute("for", "scenario-name-input");
  nameLabel.textContent = "Scenarionaam";
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.id = "scenario-name-input";
  nameInput.value = scenario.name;
  nameInput.addEventListener("change", (event) => {
    scenario.name = event.target.value || "Naamloos scenario";
    saveState();
    render(false);
  });
  nameField.append(nameLabel, nameInput);
  scenarioFormEl.append(nameField);

  const modelSplitEl = document.createElement("section");
  modelSplitEl.className = "model-split-card";
  modelSplitEl.innerHTML = `
    <div class="model-split-summary">
      <div class="model-column model-column-base">
        <span class="card-tag card-tag-base">Basisscenario</span>
        <h3>Vaste onderdelen zonder checkbox</h3>
        <p>Kratprijs, Opbrengst Unilin, Logistiek kratten, Fulfilment, Logistiek naar verwerker en Software kosten tellen altijd mee.</p>
      </div>
      <div class="model-column model-column-option">
        <span class="card-tag card-tag-option">Opties</span>
        <h3>Extra posten die je kunt aan- of uitzetten</h3>
        <p>Alles buiten het basisscenario blijft aanpasbaar, maar telt alleen mee in de uitkomst als de optie aan staat.</p>
      </div>
    </div>
    <div class="option-toggle-grid">
      ${Object.entries(OPTION_DEFINITIONS)
        .map(
          ([key, option]) => `
            <label class="option-toggle ${optionState[key] ? "is-active" : "is-inactive"}">
              <input type="checkbox" data-option-key="${key}" ${optionState[key] ? "checked" : ""} />
              <span class="option-toggle-copy">
                <strong>${option.label}</strong>
                <span class="option-toggle-state">Status: ${formatOptionStatus(optionState[key])}</span>
                <span>${option.description}</span>
              </span>
            </label>
          `
        )
        .join("")}
    </div>
  `;
  scenarioFormEl.append(modelSplitEl);

  modelSplitEl.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.addEventListener("change", (event) => {
      const { optionKey } = event.target.dataset;
      scenario.assumptions.options[optionKey] = event.target.checked;
      saveState();
      render();
    });
  });

  const unilinSectionEl = document.createElement("section");
  unilinSectionEl.className = "form-section form-section-base";
  unilinSectionEl.innerHTML = `
    <div class="form-section-header">
      <div>
        <span class="card-tag card-tag-base">Basisscenario</span>
        <h3>Specificatie Unilin-opbrengsten</h3>
        <p>Hier stel je de houtverdeling en vergoeding per kg in voor de Unilin-omzet.</p>
      </div>
    </div>
  `;
  unilinSectionEl.append(createUnilinSpecificationCard(scenario.assumptions));
  scenarioFormEl.append(unilinSectionEl);

  formSections.forEach((section) => {
    const sectionEl = document.createElement("section");
    sectionEl.className = `form-section form-section-${section.tone}`;
    const introEl = document.createElement("div");
    introEl.className = "form-section-header";
    introEl.innerHTML = `
      <div>
        <span class="card-tag ${section.tone === "option" ? "card-tag-option" : "card-tag-base"}">${section.tone === "option" ? "Opties" : "Basisscenario"}</span>
        <h3>${section.title}</h3>
        <p>${section.description}</p>
      </div>
    `;
    sectionEl.append(introEl);

    if (section.cardType === "processorLogistics") {
      sectionEl.append(createProcessorLogisticsCard(scenario));
    }

    section.fields.forEach((field) => {
      const fieldOptionKey = field.optionKey ?? section.optionKey;
      const cardOptions = {
        tone: section.tone,
        isInactive: fieldOptionKey ? !optionState[fieldOptionKey] : false,
        optionLabel: fieldOptionKey ? OPTION_DEFINITIONS[fieldOptionKey].label : null,
      };
      if (field.fieldType === "depreciation") {
        sectionEl.append(createDepreciationCard(field, getPathValue(scenario.assumptions, field.key), cardOptions));
      } else {
        sectionEl.append(createFieldCard(field, getPathValue(scenario.assumptions, field.key), cardOptions));
      }
    });

    scenarioFormEl.append(sectionEl);
  });
}

function renderFixedAssumptions() {
  const scenario = getSelectedScenario();
  const processorLogistics = {
    ...structuredClone(PROCESSOR_LOGISTICS_DEFAULTS),
    ...(scenario.assumptions.processorLogistics ?? {}),
  };
  const assumptions = [
    {
      label: "Kratten per rit",
      value: formatNumber(FIXED_LOGISTICS.cratesPerTrip),
      note: "Vaste logistieke aanname in alle scenario's",
    },
    {
      label: "Uren per rit",
      value: formatNumber(FIXED_LOGISTICS.hoursPerTrip, 1),
      note: "Wordt gebruikt voor kratten per uur en logistieke uren",
    },
    {
      label: "Km per rit",
      value: formatNumber(FIXED_LOGISTICS.kmPerTrip),
      note: "Wordt gebruikt voor ritten en logistieke km-kosten",
    },
    {
      label: "Rijtijd naar verwerker",
      value: formatNumber(safeDivide(processorLogistics.kmOneWay, processorLogistics.avgSpeedKmPerHour), 2),
      note: "Automatisch berekend op basis van km enkele reis / 80 km/u",
    },
    {
      label: "Walking floors / kratten per rit",
      value: formatNumber(processorLogistics.cratesPerTrip),
      note: "Scenario-invoer voor aantal kratten per rit naar de verwerker",
    },
    {
      label: "Laden/lossen verwerker",
      value: formatNumber(processorLogistics.loadUnloadHoursPerTrip, 1),
      note: "Scenario-invoer voor extra tijd per rit naar de verwerker",
    },
    {
      label: "Km naar verwerker (heenreis)",
      value: formatNumber(processorLogistics.kmOneWay),
      note: "Enkele reis vanaf Wood Loop Hub naar verwerker",
    },
  ];

  fixedAssumptionsEl.innerHTML = assumptions
    .map(
      (item) => `
        <div class="assumption-card">
          <p class="assumption-label">${item.label}</p>
          <p class="assumption-value">${item.value}</p>
          <p class="assumption-note">${item.note}</p>
        </div>
      `
    )
    .join("");
}

function renderHero(metrics) {
  const latest = metrics[metrics.length - 1];
  const first = metrics[0];
  const growth = latest.crates / first.crates - 1;
  const activeOptions = formatOptionSummary(getScenarioOptions(getSelectedScenario()));
  const stats = [
    ["Basisjaar", `${first.year}`],
    ["Kratgroei 5 jaar", formatPercentage(growth)],
    ["Actieve opties", activeOptions],
    ["EBITDA met opties", formatCurrency(latest.normalizedEbitda)],
    ["Kosten per krat", formatCurrency(latest.costPerCrateNormalized)],
  ];

  heroStatsEl.innerHTML = stats
    .map(
      ([label, value]) => `
        <div class="hero-stat">
          <p class="hero-stat-label">${label}</p>
          <p class="hero-stat-value">${value}</p>
        </div>
      `
    )
    .join("");
}

function renderFinancialModelSummary() {
  const scenario = getSelectedScenario();
  const optionState = getScenarioOptions(scenario);
  const activeOptionalLabels = Object.entries(OPTION_DEFINITIONS)
    .filter(([key]) => optionState[key])
    .map(([, option]) => option.label);

  financialModelSummaryEl.innerHTML = `
    <article class="summary-card summary-card-base">
      <span class="card-tag card-tag-base">Basisscenario</span>
      <h3>Vast meegenomen in elke berekening</h3>
      <p>Kratprijs, Opbrengst Unilin, Logistiek kratten, Fulfilment, Logistiek naar verwerker en Software kosten vormen samen het basisscenario.</p>
      <ul class="summary-list">
        <li>Omzet: kratprijs + Opbrengst Unilin</li>
        <li>Kosten: logistiek kratten + fulfilment + logistiek naar verwerker + software kosten</li>
      </ul>
    </article>
    <article class="summary-card summary-card-option">
      <span class="card-tag card-tag-option">Opties</span>
      <h3>Extra posten bovenop het basisscenario</h3>
      <p>${activeOptionalLabels.length ? `Actief in dit scenario: ${activeOptionalLabels.join(", ")}.` : "Er staan nu geen extra opties aan in dit scenario."}</p>
      <ul class="summary-list">
        <li>Extra omzet: abonnementen en retourrit opbrengst</li>
        <li>Extra kosten: personeel, sales, administratie en afschrijvingen</li>
      </ul>
    </article>
  `;
}

function renderKpis(metrics) {
  const latest = metrics[metrics.length - 1];
  const { woodMix } = getSelectedScenario().assumptions;
  const cards = [
    {
      label: "Omzet per krat",
      value: formatCurrency(latest.revenuePerCrateNormalized),
      subvalue: `Basisscenario ${formatCurrency(latest.revenuePerCrateCurrent)}`,
      details: [
        `${latest.year} omzet scenario met opties ${formatCurrency(latest.normalizedRevenue)} / ${formatNumber(latest.crates)} kratten`,
        `Kratomzet: ${formatNumber(latest.crates)} x ${formatCurrency(latest.crateRevenue / latest.crates)} = ${formatCurrency(latest.crateRevenue)}`,
        `Unilin-omzet: ${formatCurrency(latest.unilinRevenue)}`,
        `Abonnementen${latest.includedSubscriptionRevenue ? "" : " (uit)"}: ${formatNumber(latest.participants)} x ${formatCurrency(safeDivide(latest.subscriptionRevenue, latest.participants * 12))} x 12 = ${formatCurrency(latest.includedSubscriptionRevenue)}`,
        `Retourrit${latest.includedReturnTripRevenue ? "" : " (uit)"}: ${formatNumber(latest.walkingFloors, 1)} x ${formatCurrency(latest.returnTripRevenuePerTrip)} = ${formatCurrency(latest.includedReturnTripRevenue)}`,
      ],
    },
    {
      label: "Kosten per krat",
      value: formatCurrency(latest.costPerCrateNormalized),
      subvalue: `Basisscenario ${formatCurrency(latest.costPerCrateCurrent)}`,
      details: [
        `${latest.year} kosten scenario met opties ${formatCurrency(latest.normalizedCost)} / ${formatNumber(latest.crates)} kratten`,
        `Logistiek kratten: ${formatCurrency(latest.logisticsCost)}`,
        `Logistiek naar verwerker: ${formatCurrency(latest.recycleTransportCost)}`,
        `Fulfilment: ${formatCurrency(latest.fulfilmentCost)}`,
        `Software kosten: ${formatCurrency(latest.softwareCost)}`,
        `Personeel + sales + administratie + afschrijvingen: ${formatCurrency(latest.includedPersonnelCost + latest.includedSalesCost + latest.includedAdminCost + latest.includedDepreciation)}`,
      ],
    },
    {
      label: "Ritten per jaar",
      value: formatNumber(latest.trips, 1),
      subvalue: `${formatNumber(latest.cratesPerHour, 2)} kratten per uur`,
      details: [
        `Ritten: ${formatNumber(latest.crates)} / ${formatDetailNumber(FIXED_LOGISTICS.cratesPerTrip)} kratten per rit = ${formatDetailNumber(latest.trips)}`,
        `Totale rituren: ${formatDetailNumber(latest.trips)} x ${formatDetailNumber(FIXED_LOGISTICS.hoursPerTrip)} = ${formatDetailNumber(latest.crates / latest.cratesPerHour)} uur`,
        `Kratten per uur: ${formatNumber(latest.crates)} / ${formatDetailNumber(latest.crates / latest.cratesPerHour)} = ${formatDetailNumber(latest.cratesPerHour)}`,
        `Vaste aannames: ${formatDetailNumber(FIXED_LOGISTICS.cratesPerTrip)} kratten per rit, ${formatDetailNumber(FIXED_LOGISTICS.hoursPerTrip)} uur per rit, ${formatDetailNumber(FIXED_LOGISTICS.kmPerTrip)} km per rit`,
      ],
    },
    {
      label: "Abonnementen omzet",
      value: formatCurrency(latest.subscriptionRevenue),
      subvalue: `${formatNumber(latest.participants)} deelnemers`,
      details: [
        `Omzet abonnementen: ${formatNumber(latest.participants)} deelnemers x ${formatCurrency(latest.subscriptionRevenue / latest.participants / 12)} p/m x 12`,
        `Meegenomen in model ${latest.year}: ${formatCurrency(latest.includedSubscriptionRevenue)}`,
      ],
    },
    {
      label: "Omzet totaal",
      value: formatCurrency(latest.normalizedRevenue),
      subvalue: `Basisscenario ${formatCurrency(latest.currentRevenue)}`,
      details: [
        `Basisscenario: kratomzet ${formatCurrency(latest.crateRevenue)} + Opbrengst Unilin ${formatCurrency(latest.unilinRevenue)} = ${formatCurrency(latest.currentRevenue)}`,
        `Scenario met opties: basisscenario ${formatCurrency(latest.currentRevenue)} + abonnementen ${formatCurrency(latest.includedSubscriptionRevenue)} + retourrit ${formatCurrency(latest.includedReturnTripRevenue)} = ${formatCurrency(latest.normalizedRevenue)}`,
      ],
    },
    {
      label: "Retourrit opbrengst",
      value: formatCurrency(latest.returnTripRevenue),
      subvalue: `${formatNumber(latest.walkingFloors, 1)} walking floors`,
      details: [
        `Handmatige invoer ${latest.year}: ${formatCurrency(latest.returnTripRevenuePerTrip)} per rit`,
        `Berekening ${latest.year}: ${formatNumber(latest.walkingFloors, 1)} x ${formatCurrency(latest.returnTripRevenuePerTrip)} = ${formatCurrency(latest.returnTripRevenue)}`,
        `Meegenomen in model ${latest.year}: ${formatCurrency(latest.includedReturnTripRevenue)}`,
      ],
    },
    {
      label: "Kilo's totaal",
      value: `${formatNumber(latest.totalKg)} kg`,
      subvalue: `${formatPercentage(woodMix.spaanplaat)} SP / ${formatPercentage(woodMix.mdf)} MDF / ${formatPercentage(woodMix.abHout)} AB`,
      details: [
        `Totaal kg: ${formatNumber(latest.crates)} kratten x ${formatDetailNumber(latest.totalKg / latest.crates)} kg per krat = ${formatNumber(latest.totalKg)} kg`,
        `Spaanplaat: ${formatNumber(latest.kgSpaanplaat)} kg`,
        `MDF: ${formatNumber(latest.kgMdf)} kg`,
        `AB-hout: ${formatNumber(latest.kgAbHout)} kg`,
      ],
    },
    {
      label: "Personeelskosten",
      value: formatCurrency(latest.personnelCost),
      subvalue: `Handmatig per jaar instelbaar`,
      details: [
        `Handmatige invoer ${latest.year}: ${formatCurrency(latest.personnelCost)}`,
        `Meegenomen in model: ${formatCurrency(latest.includedPersonnelCost)}`,
      ],
    },
    {
      label: "EBITDA",
      value: formatCurrency(latest.normalizedEbitda),
      subvalue: `Basisscenario ${formatCurrency(latest.currentEbitda)}`,
      details: [
        `EBITDA basisscenario: ${formatCurrency(latest.currentRevenue)} - ${formatCurrency(latest.currentCost)} = ${formatCurrency(latest.currentEbitda)}`,
        `EBITDA scenario met opties: ${formatCurrency(latest.normalizedRevenue)} - ${formatCurrency(latest.normalizedCost)} = ${formatCurrency(latest.normalizedEbitda)}`,
      ],
    },
  ];

  kpiCardsEl.innerHTML = cards
    .map(
      (card) => `
        <button class="kpi-card metric-trigger" type="button" data-metric-title="${escapeHtml(card.label)}" data-metric-details='${escapeHtml(JSON.stringify([{ title: `Opbouw ${latest.year}`, lines: card.details }]))}'>
          <p class="kpi-label">${card.label}</p>
          <p class="kpi-value ${card.value.startsWith("-") ? "negative" : ""}">${card.value}</p>
          <p class="kpi-subvalue">${card.subvalue}</p>
        </button>
      `
    )
    .join("");
}

function createBarChart(title, keyCurrent, keyNormalized, detailBuilder) {
  const values = calculateScenario(getSelectedScenario());
  const maxValue = Math.max(
    ...values.flatMap((year) => [Math.abs(year[keyCurrent]), Math.abs(year[keyNormalized])])
  );

  const groups = values
    .map((year) => {
      const currentHeight = Math.max((Math.abs(year[keyCurrent]) / maxValue) * 180, 3);
      const normalizedHeight = Math.max((Math.abs(year[keyNormalized]) / maxValue) * 180, 3);
      return `
        <div class="bar-group">
          <div class="bar-stack">
            <div class="bar current" style="height:${currentHeight}px" title="Basisscenario ${formatCurrency(year[keyCurrent])}"></div>
            <div class="bar normalized" style="height:${normalizedHeight}px" title="Scenario met opties ${formatCurrency(year[keyNormalized])}"></div>
          </div>
          <div class="bar-label">${year.year}</div>
        </div>
      `;
    })
    .join("");

  return `
    <article class="chart-card">
      <h3>${title}</h3>
      <div class="bars">${groups}</div>
      <button class="chart-detail-trigger ghost-button metric-trigger" type="button" data-metric-title="${escapeHtml(title)}" data-metric-details='${escapeHtml(
        JSON.stringify([{ title: "Opbouw per jaar", lines: values.flatMap((year) => detailBuilder(year)) }])
      )}'>
        Bekijk opbouw
      </button>
    </article>
  `;
}

function renderCharts() {
  comparisonChartEl.innerHTML = [
    createBarChart("Omzetvergelijking", "currentRevenue", "normalizedRevenue", (year) => [
      `${year.year} basisscenario: kratomzet ${formatCurrency(year.crateRevenue)} + Opbrengst Unilin ${formatCurrency(year.unilinRevenue)} = ${formatCurrency(year.currentRevenue)}`,
      `${year.year} scenario met opties: basisscenario ${formatCurrency(year.currentRevenue)} + abonnementen ${formatCurrency(year.includedSubscriptionRevenue)} + retourrit ${formatCurrency(year.includedReturnTripRevenue)} = ${formatCurrency(year.normalizedRevenue)}`,
    ]),
    createBarChart("EBITDA-vergelijking", "currentEbitda", "normalizedEbitda", (year) => [
      `${year.year} EBITDA basisscenario: ${formatCurrency(year.currentRevenue)} - ${formatCurrency(year.currentCost)} = ${formatCurrency(year.currentEbitda)}`,
      `${year.year} EBITDA scenario met opties: ${formatCurrency(year.normalizedRevenue)} - ${formatCurrency(year.normalizedCost)} = ${formatCurrency(year.normalizedEbitda)}`,
    ]),
  ].join("");
}

function getMetricDetailLines(label, year) {
  const logisticsHours = year.tripHours;
  const logisticsKm = year.tripKm;
  const assumptions = getSelectedScenario().assumptions;

  const detailMap = {
    "Opgehaalde kratten": [
      `${year.year}: handmatige scenario-input voor kratten = ${formatNumber(year.crates)}`,
    ],
    "Walking floors": [
      `${year.year}: ${formatNumber(year.crates)} kratten / ${formatNumber(year.processorLogisticsCratesPerTrip)} kratten per walking floor = ${formatDetailNumber(year.walkingFloors)}`,
      `Scenario-aanname verwerker: ${formatNumber(year.processorLogisticsCratesPerTrip)} kratten per rit`,
    ],
    Deelnemers: [
      `${year.year}: handmatige scenario-input voor deelnemers = ${formatNumber(year.participants)}`,
    ],
    "Ritten per jaar": [
      `${year.year}: ${formatNumber(year.crates)} kratten / ${formatNumber(FIXED_LOGISTICS.cratesPerTrip)} kratten per rit = ${formatDetailNumber(year.trips)}`,
      `Gebruikte vaste aanname: ${formatNumber(FIXED_LOGISTICS.cratesPerTrip)} kratten per rit`,
    ],
    "Kratten per uur": [
      `${year.year}: ${formatNumber(year.crates)} kratten / ${formatDetailNumber(logisticsHours)} rituren = ${formatDetailNumber(year.cratesPerHour)}`,
      `Rituren = ${formatDetailNumber(year.trips)} ritten x ${formatNumber(FIXED_LOGISTICS.hoursPerTrip, 1)} uur per rit`,
    ],
    "Kg totaal": [
      `${year.year}: ${formatNumber(year.crates)} kratten x ${formatDetailNumber(year.totalKg / year.crates)} kg per krat = ${formatNumber(year.totalKg)} kg`,
      `Scenario-input kg per krat = ${formatDetailNumber(year.totalKg / year.crates)}`,
    ],
    "Omzet kratten": [
      `${year.year}: ${formatNumber(year.crates)} kratten x ${formatCurrency(year.crateRevenue / year.crates)} per krat = ${formatCurrency(year.crateRevenue)}`,
    ],
    "Omzet Unilin": [
      `${year.year}: spaanplaat ${formatNumber(year.kgSpaanplaat)} kg x ${formatCurrency(assumptions.unilinRates.spaanplaat, 3)} + MDF ${formatNumber(year.kgMdf)} kg x ${formatCurrency(assumptions.unilinRates.mdf, 3)} + AB-hout ${formatNumber(year.kgAbHout)} kg x ${formatCurrency(assumptions.unilinRates.abHout, 3)} = ${formatCurrency(year.unilinRevenue)}`,
      `Gebruikte houtmix: ${formatPercentage(assumptions.woodMix.spaanplaat)} spaanplaat, ${formatPercentage(assumptions.woodMix.mdf)} MDF, ${formatPercentage(assumptions.woodMix.abHout)} AB-hout`,
    ],
    "Omzet abonnementen": [
      `${year.year}: ${formatNumber(year.participants)} deelnemers x ${formatCurrency(safeDivide(year.subscriptionRevenue, year.participants * 12))} per maand x 12 = ${formatCurrency(year.subscriptionRevenue)}`,
      `${year.year}: meegenomen in scenario = ${formatCurrency(year.includedSubscriptionRevenue)}`,
    ],
    "Retourrit opbrengst": [
      `${year.year}: handmatige scenario-input retourrit opbrengst = ${formatCurrency(year.returnTripRevenuePerTrip)} per rit`,
      `${year.year}: ${formatDetailNumber(year.walkingFloors)} walking floors x ${formatCurrency(year.returnTripRevenuePerTrip)} = ${formatCurrency(year.returnTripRevenue)}`,
      `${year.year}: meegenomen in scenario = ${formatCurrency(year.includedReturnTripRevenue)}`,
    ],
    "Omzet basisscenario": [
      `${year.year}: basisscenario omzet = kratomzet ${formatCurrency(year.crateRevenue)} + Opbrengst Unilin ${formatCurrency(year.unilinRevenue)} = ${formatCurrency(year.currentRevenue)}`,
    ],
    "Omzet scenario met opties": [
      `${year.year}: scenario met opties = basisscenario ${formatCurrency(year.currentRevenue)} + abonnementen ${formatCurrency(year.includedSubscriptionRevenue)} + retourrit ${formatCurrency(year.includedReturnTripRevenue)} = ${formatCurrency(year.normalizedRevenue)}`,
    ],
    "Omzet per krat": [
      `${year.year}: omzet scenario met opties ${formatCurrency(year.normalizedRevenue)} / ${formatNumber(year.crates)} kratten = ${formatCurrency(year.revenuePerCrateNormalized)}`,
    ],
    "Logistiek kratten": [
      `${year.year}: ${formatDetailNumber(year.trips)} ritten op basis van ${formatNumber(year.crates)} kratten / ${formatNumber(FIXED_LOGISTICS.cratesPerTrip)} kratten per rit`,
      `${year.year}: ${formatDetailNumber(logisticsHours)} uur x ${formatCurrency(year.logisticsHourlyRate)} + ${formatDetailNumber(logisticsKm)} km x ${formatCurrency(year.logisticsKmRate)} = ${formatCurrency(year.logisticsCost)}`,
      `Vaste aannames: ${formatNumber(FIXED_LOGISTICS.hoursPerTrip, 1)} uur per rit en ${formatNumber(FIXED_LOGISTICS.kmPerTrip)} km per rit`,
    ],
    "Logistiek naar verwerker": [
      `${year.year}: ${formatDetailNumber(year.recycleTrips)} ritten op basis van ${formatNumber(year.crates)} kratten / ${formatNumber(year.processorLogisticsCratesPerTrip)} kratten per walking floor`,
      `${year.year}: rijtijd per rit = ${formatNumber(year.processorLogisticsKmOneWay)} km enkele reis / ${formatNumber(year.processorLogisticsAvgSpeedKmPerHour)} km/u = ${formatDetailNumber(year.driveHoursPerTrip, " uur")}`,
      `${year.year}: totale ritduur = ${formatDetailNumber(year.driveHoursPerTrip, " uur")} rijden + ${formatDetailNumber(year.recycleLoadUnloadHoursPerTrip, " uur")} laden/lossen = ${formatDetailNumber(year.recycleHoursPerTrip, " uur")}`,
      `${year.year}: ${formatDetailNumber(year.recycleTripHours)} uur x ${formatCurrency(year.logisticsHourlyRate)} + ${formatDetailNumber(year.recycleTripKm)} km x ${formatCurrency(year.logisticsKmRate)} = ${formatCurrency(year.recycleTransportCost)}`,
      `Scenario-aannames verwerker: ${formatNumber(year.processorLogisticsKmOneWay)} km alleen heenreis, ${formatNumber(year.processorLogisticsCratesPerTrip)} kratten per rit en ${formatNumber(year.recycleLoadUnloadHoursPerTrip, 1)} uur laden/lossen`,
      `${year.year}: deze kostenpost hoort vast bij het basisscenario`,
    ],
    Fulfilmentkosten: [
      `${year.year}: ${formatNumber(year.crates)} kratten x ${formatCurrency(safeDivide(year.fulfilmentCost, year.crates))} per krat = ${formatCurrency(year.fulfilmentCost)}`,
    ],
    Softwarekosten: [
      `${year.year}: handmatige scenario-input software kosten = ${formatCurrency(year.softwareCost)}`,
    ],
    Personeelskosten: [
      `${year.year}: handmatige scenario-input personeelskosten = ${formatCurrency(year.personnelCost)}`,
      `${year.year}: meegenomen in model = ${formatCurrency(year.includedPersonnelCost)}`,
    ],
    Saleskosten: [
      `${year.year}: handmatige scenario-input saleskosten = ${formatCurrency(year.salesCost)}`,
      `${year.year}: meegenomen in model = ${formatCurrency(year.includedSalesCost)}`,
    ],
    Administratiekosten: [
      `${year.year}: handmatige scenario-input administratiekosten = ${formatCurrency(year.adminCost)}`,
      `${year.year}: meegenomen in model = ${formatCurrency(year.includedAdminCost)}`,
    ],
    Afschrijvingen: [
      `${year.year}: (${formatCurrency(year.depreciationAssetValue)} - ${formatCurrency(year.depreciationResidualValue)}) / ${formatNumber(year.depreciationUsefulLifeYears)} = ${formatCurrency(year.depreciation)}`,
      `${year.year}: afschrijving loopt ${year.depreciationUsefulLifeYears} jaar vanaf het basisjaar en valt daarna terug naar ${formatCurrency(0)}`,
      `${year.year}: meegenomen in model = ${formatCurrency(year.includedDepreciation)}`,
    ],
    "Kosten basisscenario": [
      `${year.year}: basisscenario kosten = logistiek kratten ${formatCurrency(year.logisticsCost)} + fulfilment ${formatCurrency(year.fulfilmentCost)} + logistiek naar verwerker ${formatCurrency(year.recycleTransportCost)} + software kosten ${formatCurrency(year.softwareCost)} = ${formatCurrency(year.currentCost)}`,
    ],
    "Kosten scenario met opties": [
      `${year.year}: scenario met opties = basisscenario kosten ${formatCurrency(year.currentCost)} + personeel ${formatCurrency(year.includedPersonnelCost)} + sales ${formatCurrency(year.includedSalesCost)} + administratie ${formatCurrency(year.includedAdminCost)} + afschrijvingen ${formatCurrency(year.includedDepreciation)} = ${formatCurrency(year.normalizedCost)}`,
    ],
    "Kosten per krat": [
      `${year.year}: kosten scenario met opties ${formatCurrency(year.normalizedCost)} / ${formatNumber(year.crates)} kratten = ${formatCurrency(year.costPerCrateNormalized)}`,
    ],
    "EBITDA basisscenario": [
      `${year.year}: EBITDA basisscenario = omzet basisscenario ${formatCurrency(year.currentRevenue)} - kosten basisscenario ${formatCurrency(year.currentCost)} = ${formatCurrency(year.currentEbitda)}`,
    ],
    "EBITDA scenario met opties": [
      `${year.year}: EBITDA scenario met opties = omzet met opties ${formatCurrency(year.normalizedRevenue)} - kosten met opties ${formatCurrency(year.normalizedCost)} = ${formatCurrency(year.normalizedEbitda)}`,
    ],
  };

  return detailMap[label] ?? [`${year.year}: geen detailregel beschikbaar`];
}

function renderTable(metrics) {
  const optionRowLabels = new Set([
    "Omzet abonnementen",
    "Retourrit opbrengst",
    "Personeelskosten",
    "Saleskosten",
    "Administratiekosten",
    "Afschrijvingen",
    "Omzet scenario met opties",
    "Kosten scenario met opties",
    "EBITDA scenario met opties",
  ]);

  const sections = [
    {
      title: "Volume en logistiek",
      tone: "neutral",
      rows: [
        ["Opgehaalde kratten", (year) => formatNumber(year.crates)],
        ["Walking floors", (year) => formatNumber(year.walkingFloors, 1)],
        ["Deelnemers", (year) => formatNumber(year.participants)],
        ["Ritten per jaar", (year) => formatNumber(year.trips, 1)],
        ["Kratten per uur", (year) => formatNumber(year.cratesPerHour, 2)],
        ["Kg totaal", (year) => formatNumber(year.totalKg)],
      ],
    },
    {
      title: "Opbrengsten",
      tone: "revenue",
      rows: [
        ["Omzet kratten", (year) => formatCurrency(year.crateRevenue)],
        ["Omzet Unilin", (year) => formatCurrency(year.unilinRevenue)],
        ["Omzet abonnementen", (year) => formatCurrency(year.includedSubscriptionRevenue)],
        ["Retourrit opbrengst", (year) => formatCurrency(year.includedReturnTripRevenue)],
        ["Omzet basisscenario", (year) => formatCurrency(year.currentRevenue)],
        ["Omzet scenario met opties", (year) => formatCurrency(year.normalizedRevenue)],
        ["Omzet per krat", (year) => formatCurrency(year.revenuePerCrateNormalized)],
      ],
    },
    {
      title: "Kosten",
      tone: "cost",
      rows: [
        ["Logistiek kratten", (year) => formatCurrency(year.logisticsCost)],
        ["Logistiek naar verwerker", (year) => formatCurrency(year.recycleTransportCost)],
        ["Fulfilmentkosten", (year) => formatCurrency(year.fulfilmentCost)],
        ["Softwarekosten", (year) => formatCurrency(year.softwareCost)],
        ["Personeelskosten", (year) => formatCurrency(year.includedPersonnelCost)],
        ["Saleskosten", (year) => formatCurrency(year.includedSalesCost)],
        ["Administratiekosten", (year) => formatCurrency(year.includedAdminCost)],
        ["Afschrijvingen", (year) => formatCurrency(year.includedDepreciation)],
        ["Kosten basisscenario", (year) => formatCurrency(year.currentCost)],
        ["Kosten scenario met opties", (year) => formatCurrency(year.normalizedCost)],
        ["Kosten per krat", (year) => formatCurrency(year.costPerCrateNormalized)],
      ],
    },
    {
      title: "Resultaat",
      tone: "result",
      rows: [
        ["EBITDA basisscenario", (year) => formatCurrency(year.currentEbitda)],
        ["EBITDA scenario met opties", (year) => formatCurrency(year.normalizedEbitda)],
      ],
    },
  ];

  const renderMetricCell = (label, year, formatter) => {
    const rawValue =
      label === "EBITDA basisscenario"
        ? year.currentEbitda
        : label === "EBITDA scenario met opties"
          ? year.normalizedEbitda
          : null;
    const className = rawValue === null ? "" : rawValue >= 0 ? "positive" : "negative";
    return `<td class="${className}">${formatter(year)}</td>`;
  };

  const renderSection = (section) => `
    <tbody class="section-body section-${section.tone}">
      <tr class="section-row section-${section.tone}">
        <td class="section-title">${section.title}</td>
        ${metrics.map(() => `<td class="section-spacer"></td>`).join("")}
      </tr>
      ${section.rows
        .map(
          ([label, formatter]) => `
            <tr class="metric-row metric-trigger ${optionRowLabels.has(label) ? "metric-row-option" : ""}" tabindex="0" role="button" data-metric-title="${escapeHtml(label)}" data-metric-details='${escapeHtml(
              JSON.stringify(metrics.map((year) => ({ title: String(year.year), lines: getMetricDetailLines(label, year) })))
            )}'>
              <td>${label}</td>
              ${metrics.map((year) => renderMetricCell(label, year, formatter)).join("")}
            </tr>
          `
        )
        .join("")}
    </tbody>
  `;

  resultsTableEl.innerHTML = `
    <thead>
      <tr>
        <th>Metric</th>
        ${metrics.map((year) => `<th>${year.year}</th>`).join("")}
      </tr>
    </thead>
    ${sections.map((section) => renderSection(section)).join("")}
  `;
}

function render(shouldRenderList = true) {
  const scenario = getSelectedScenario();
  const metrics = calculateScenario(scenario);
  if (shouldRenderList) {
    renderScenarioList();
  }
  renderForm();
  renderFixedAssumptions();
  renderHero(metrics);
  renderKpis(metrics);
  renderCharts();
  renderFinancialModelSummary();
  renderTable(metrics);
  bindMetricTriggers();
}

async function initializeSecurityUi() {
  try {
    const response = await fetch("/auth/status");
    if (!response.ok) {
      return;
    }
    const status = await response.json();
    if (!status.enabled) {
      return;
    }
    appSecurityStatusEl.hidden = false;
    logoutButtonEl.addEventListener("click", async () => {
      const logoutResponse = await fetch("/auth/logout", { method: "POST" });
      if (logoutResponse.ok) {
        window.location.reload();
      }
    });
  } catch (error) {
    console.error("Kon auth-status niet ophalen.", error);
  }
}

function bindMetricTriggers() {
  document.querySelectorAll(".metric-trigger").forEach((element) => {
    const open = () => {
      const title = element.dataset.metricTitle ?? "Metric";
      const sections = JSON.parse(element.dataset.metricDetails ?? "[]");
      openMetricPopup(title, sections);
    };

    element.addEventListener("click", (event) => {
      if (event.target.closest(".metric-popup-close")) {
        return;
      }
      open();
    });

    if (element.matches("tr")) {
      element.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    }
  });
}

newScenarioButton.addEventListener("click", () => {
  const nextScenario = structuredClone(getSelectedScenario());
  nextScenario.id = crypto.randomUUID();
  nextScenario.name = `Scenario ${state.scenarios.length + 1}`;
  state.scenarios.push(nextScenario);
  state.selectedScenarioId = nextScenario.id;
  saveState();
  render();
});

duplicateScenarioButton.addEventListener("click", () => {
  const duplicate = structuredClone(getSelectedScenario());
  duplicate.id = crypto.randomUUID();
  duplicate.name = `${duplicate.name} kopie`;
  state.scenarios.push(duplicate);
  state.selectedScenarioId = duplicate.id;
  saveState();
  render();
});

resetScenarioButton.addEventListener("click", () => {
  const scenario = getSelectedScenario();
  const reset = structuredClone(baseScenario);
  reset.id = scenario.id;
  reset.name = scenario.name;
  scenario.assumptions = reset.assumptions;
  saveState();
  render();
});

metricPopupCloseEl.addEventListener("click", closeMetricPopup);
metricPopupBackdropEl.addEventListener("click", closeMetricPopup);
metricPopupCardEl.addEventListener("click", (event) => {
  event.stopPropagation();
});
metricPopupEl.addEventListener("click", (event) => {
  if (event.target === metricPopupEl) {
    closeMetricPopup();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !metricPopupEl.hidden) {
    closeMetricPopup();
  }
});

window.addEventListener("beforeunload", () => {
  if (saveTimeoutId) {
    clearTimeout(saveTimeoutId);
    saveTimeoutId = null;
    navigator.sendBeacon(
      "/api/state",
      new Blob([JSON.stringify({ state })], { type: "application/json" })
    );
  }
});
