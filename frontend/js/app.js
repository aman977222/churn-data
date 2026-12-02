(() => {
  const MODEL_DATA = window.CHURN_MODEL_DATA;

  const PRESETS = {
    high_risk: {
      gender: "Female",
      SeniorCitizen: "1",
      Partner: "No",
      Dependents: "No",
      tenure: 2,
      PhoneService: "Yes",
      MultipleLines: "Yes",
      Contract: "Month-to-month",
      TotalCharges: 195.0,
    },
    loyal: {
      gender: "Male",
      SeniorCitizen: "0",
      Partner: "Yes",
      Dependents: "Yes",
      tenure: 64,
      PhoneService: "Yes",
      MultipleLines: "No",
      Contract: "Two year",
      TotalCharges: 3650.0,
    },
    sample_row: {
      gender: "Female",
      SeniorCitizen: "0",
      Partner: "Yes",
      Dependents: "No",
      tenure: 1,
      PhoneService: "No",
      MultipleLines: "No phone service",
      Contract: "Month-to-month",
      TotalCharges: 29.85,
    },
  };

  const form = document.getElementById("churnForm");
  const tenureRange = document.getElementById("tenureRange");
  const tenureInput = document.getElementById("tenureInput");
  const totalChargesInput = document.getElementById("totalChargesInput");
  const multipleLinesSelect = document.getElementById("MultipleLines");
  const estimateChargesBtn = document.getElementById("estimateChargesBtn");
  const resetBtn = document.getElementById("resetBtn");
  const predictBtn = document.getElementById("predictBtn");
  const predictBtnText = document.getElementById("predictBtnText");
  const btnSpinner = document.getElementById("btnSpinner");
  const formError = document.getElementById("formError");

  const apiStatus = document.getElementById("apiStatus");
  const apiStatusText = document.getElementById("apiStatusText");

  const resultEmpty = document.getElementById("resultEmpty");
  const resultBody = document.getElementById("resultBody");
  const riskBadge = document.getElementById("riskBadge");
  const gaugeArc = document.getElementById("gaugeArc");
  const churnProbText = document.getElementById("churnProbText");
  const churnProbSide = document.getElementById("churnProbSide");
  const retentionProbText = document.getElementById("retentionProbText");
  const verdictTitle = document.getElementById("verdictTitle");
  const contributionsList = document.getElementById("contributionsList");
  const recommendationsList = document.getElementById("recommendationsList");

  const contractChart = document.getElementById("contractChart");
  const historyContainer = document.getElementById("historyContainer");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");

  const sessionHistory = [];
  const GAUGE_ARC_LENGTH = 267;

  function setRadioValue(name, value) {
    const radios = form.querySelectorAll(`input[name="${name}"]`);
    radios.forEach((radio) => {
      radio.checked = radio.value === String(value);
    });
  }

  function getFormPayload() {
    const data = new FormData(form);
    return {
      gender: String(data.get("gender") || "").trim(),
      SeniorCitizen: Number(data.get("SeniorCitizen")),
      Partner: String(data.get("Partner") || "").trim(),
      Dependents: String(data.get("Dependents") || "").trim(),
      tenure: Number(data.get("tenure")),
      PhoneService: String(data.get("PhoneService") || "").trim(),
      MultipleLines: String(data.get("MultipleLines") || "").trim(),
      Contract: String(data.get("Contract") || "").trim(),
      TotalCharges: Number(data.get("TotalCharges")),
    };
  }

  function applyPayloadToForm(payload) {
    setRadioValue("gender", payload.gender);
    setRadioValue("SeniorCitizen", payload.SeniorCitizen);
    setRadioValue("Partner", payload.Partner);
    setRadioValue("Dependents", payload.Dependents);
    setRadioValue("PhoneService", payload.PhoneService);
    setRadioValue("Contract", payload.Contract);

    multipleLinesSelect.value = payload.MultipleLines;
    syncMultipleLinesWithPhone();

    const clampedSlider = Math.min(72, Math.max(0, Number(payload.tenure) || 0));
    tenureRange.value = String(clampedSlider);
    tenureInput.value = String(payload.tenure);
    totalChargesInput.value = Number(payload.TotalCharges).toFixed(2);
    hideError();
  }

  function syncMultipleLinesWithPhone() {
    const phoneVal = form.querySelector('input[name="PhoneService"]:checked')?.value;
    if (phoneVal === "No") {
      multipleLinesSelect.value = "No phone service";
    } else if (multipleLinesSelect.value === "No phone service") {
      multipleLinesSelect.value = "No";
    }
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.hidden = false;
  }

  function hideError() {
    formError.textContent = "";
    formError.hidden = true;
  }

  function buildRecommendations(payload, churnProb) {
    const tips = [];
    if (payload.Contract === "Month-to-month") {
      tips.push("Offer a 1-year or 2-year contract migration discount to lock in retention.");
    }
    if (Number(payload.tenure) < 12) {
      tips.push("Customer is in the early tenure window (<12 months); schedule proactive onboarding check-ins.");
    }
    if (payload.MultipleLines === "Yes" && churnProb >= 50) {
      tips.push("Review multi-line bundle pricing or offer a loyalty bill credit.");
    }
    if (payload.SeniorCitizen === 1 && churnProb >= 50) {
      tips.push("Provide priority customer support and simplified billing options.");
    }
    if (tips.length === 0) {
      if (churnProb >= 50) {
        tips.push("Assign an account retention specialist to review usage and offer tailored loyalty incentives.");
      } else {
        tips.push("Customer profile shows strong retention signals; maintain engagement with periodic loyalty perks.");
      }
    }
    return tips;
  }

  function predictLocally(payload) {
    if (!MODEL_DATA) {
      throw new Error("Model weights (model_data.js) failed to load.");
    }

    const {
      features,
      feature_labels: featureLabels,
      encodings,
      scaler_mean: scalerMean,
      scaler_scale: scalerScale,
      coefficients,
      intercept,
    } = MODEL_DATA;

    const rawValues = features.map((col) => {
      if (Object.prototype.hasOwnProperty.call(encodings, col)) {
        const map = encodings[col];
        const val = payload[col];
        if (!Object.prototype.hasOwnProperty.call(map, val)) {
          throw new Error(`Invalid value "${val}" for ${col}.`);
        }
        return map[val];
      }
      return Number(payload[col]);
    });

    const scaled = rawValues.map((val, idx) => (val - scalerMean[idx]) / scalerScale[idx]);

    let logit = intercept;
    const contributions = features.map((col, idx) => {
      const impact = coefficients[idx] * scaled[idx];
      logit += impact;
      const displayVal =
        col === "SeniorCitizen"
          ? payload.SeniorCitizen === 1
            ? "Yes"
            : "No"
          : payload[col];

      return {
        feature: col,
        label: featureLabels[col],
        value: displayVal,
        impact: Number(impact.toFixed(4)),
        direction: impact >= 0 ? "increases_churn" : "reduces_churn",
      };
    });

    contributions.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    const churnProbRaw = 1 / (1 + Math.exp(-logit));
    const churnProb = Number((churnProbRaw * 100).toFixed(1));
    const retentionProb = Number(((1 - churnProbRaw) * 100).toFixed(1));
    const prediction = churnProbRaw >= 0.5 ? 1 : 0;

    let riskLevel = "Low";
    if (churnProb >= 65) {
      riskLevel = "High";
    } else if (churnProb >= 35) {
      riskLevel = "Moderate";
    }

    return {
      prediction,
      label: prediction === 1 ? "Churn" : "Not Churn",
      churn_probability: churnProb,
      retention_probability: retentionProb,
      risk_level: riskLevel,
      input: payload,
      contributions,
      recommendations: buildRecommendations(payload, churnProb),
    };
  }

  function initDashboard() {
    if (!MODEL_DATA || !MODEL_DATA.stats) {
      apiStatus.className = "status-pill status-offline";
      apiStatusText.textContent = "Model Data Missing (model_data.js)";
      return;
    }

    const { stats } = MODEL_DATA;
    apiStatus.className = "status-pill status-online";
    apiStatusText.textContent = `Model Ready • Browser Inference (${stats.model_file})`;

    document.getElementById("kpiModelType").textContent = "Logistic Regression";
    document.getElementById("kpiModelFile").textContent = `${stats.model_file} → JS`;
    document.getElementById("kpiAccuracy").textContent = `${stats.model_accuracy}%`;
    document.getElementById("kpiTotalCustomers").textContent =
      stats.total_customers.toLocaleString();
    document.getElementById("kpiChurnRate").textContent = `Baseline churn: ${stats.churn_rate}%`;
    document.getElementById("kpiAvgTenure").textContent = `${stats.avg_tenure} mo`;
    document.getElementById("kpiAvgCharges").textContent =
      `Avg Total Charges: $${stats.avg_total_charges.toLocaleString()}`;

    renderContractChart(stats.contract_breakdown);
  }

  function renderContractChart(items) {
    if (!Array.isArray(items) || items.length === 0) return;

    const sorted = [...items].sort((a, b) => b.churn_rate - a.churn_rate);
    contractChart.innerHTML = sorted
      .map(
        (item) => `
      <div class="benchmark-row">
        <div class="benchmark-top">
          <span><strong>${escapeHtml(item.contract)}</strong> (${item.customers.toLocaleString()} customers)</span>
          <strong>${item.churn_rate}% churn</strong>
        </div>
        <div class="benchmark-track">
          <div class="benchmark-fill" style="width: ${Math.min(100, item.churn_rate)}%"></div>
        </div>
      </div>`
      )
      .join("");
  }

  function renderPrediction(result) {
    resultEmpty.hidden = true;
    resultBody.hidden = false;

    const churnProb = Number(result.churn_probability);
    const retentionProb = Number(result.retention_probability);
    const offset = GAUGE_ARC_LENGTH * (1 - churnProb / 100);

    let accentColor = "#10b981";
    let riskClass = "risk-low";
    if (result.risk_level === "High") {
      accentColor = "#f43f5e";
      riskClass = "risk-high";
    } else if (result.risk_level === "Moderate") {
      accentColor = "#f59e0b";
      riskClass = "risk-moderate";
    }

    gaugeArc.style.stroke = accentColor;
    gaugeArc.style.strokeDashoffset = String(offset);

    churnProbText.textContent = `${churnProb.toFixed(1)}%`;
    churnProbText.style.color = accentColor;
    churnProbSide.textContent = `${churnProb.toFixed(1)}%`;
    retentionProbText.textContent = `${retentionProb.toFixed(1)}%`;

    verdictTitle.textContent = result.prediction === 1 ? "Likely to Churn" : "Likely to Stay";
    verdictTitle.style.color = result.prediction === 1 ? "#fda4af" : "#6ee7b7";

    riskBadge.className = `risk-badge ${riskClass}`;
    riskBadge.textContent = `${result.risk_level} Risk`;

    const maxImpact = Math.max(
      0.01,
      ...result.contributions.map((c) => Math.abs(c.impact))
    );

    contributionsList.innerHTML = result.contributions
      .slice(0, 6)
      .map((item) => {
        const isPos = item.impact >= 0;
        const pct = Math.min(100, (Math.abs(item.impact) / maxImpact) * 100);
        const sign = isPos ? "+" : "";
        return `
        <div class="contrib-row">
          <div class="contrib-name" title="${escapeHtml(item.label)}: ${escapeHtml(String(item.value))}">
            ${escapeHtml(item.label)}
            <div class="contrib-val">${escapeHtml(String(item.value))}</div>
          </div>
          <div class="contrib-track">
            <div class="contrib-bar ${isPos ? "pos" : "neg"}" style="width: ${pct.toFixed(1)}%"></div>
          </div>
          <span class="contrib-score ${isPos ? "pos" : "neg"}">${sign}${item.impact.toFixed(2)}</span>
        </div>`;
      })
      .join("");

    recommendationsList.innerHTML = result.recommendations
      .map((tip) => `<li>${escapeHtml(tip)}</li>`)
      .join("");
  }

  function addHistoryEntry(payload, result) {
    sessionHistory.unshift({ payload, result, time: new Date().toLocaleTimeString() });
    if (sessionHistory.length > 10) sessionHistory.pop();
    renderHistory();
  }

  function renderHistory() {
    if (sessionHistory.length === 0) {
      clearHistoryBtn.hidden = true;
      historyContainer.innerHTML =
        '<p class="muted-text">No predictions run in this session yet.</p>';
      return;
    }

    clearHistoryBtn.hidden = false;
    historyContainer.innerHTML = `
      <table class="history-table">
        <thead>
          <tr>
            <th>Contract</th>
            <th>Tenure</th>
            <th>Charges</th>
            <th>Churn %</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          ${sessionHistory
            .map(
              (entry, idx) => `
            <tr class="history-row" data-index="${idx}" title="Click to load inputs">
              <td>${escapeHtml(entry.payload.Contract)}</td>
              <td>${entry.payload.tenure} mo</td>
              <td>$${Number(entry.payload.TotalCharges).toFixed(0)}</td>
              <td>${entry.result.churn_probability.toFixed(1)}%</td>
              <td>
                <span class="pill-mini ${entry.result.prediction === 1 ? "pill-churn" : "pill-stay"}">
                  ${escapeHtml(entry.result.label)}
                </span>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    historyContainer.querySelectorAll(".history-row").forEach((row) => {
      row.addEventListener("click", () => {
        const entry = sessionHistory[Number(row.dataset.index)];
        if (entry) {
          applyPayloadToForm(entry.payload);
          renderPrediction(entry.result);
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Event Listeners
  tenureRange.addEventListener("input", () => {
    tenureInput.value = tenureRange.value;
  });

  tenureInput.addEventListener("input", () => {
    const val = Math.min(72, Math.max(0, Number(tenureInput.value) || 0));
    tenureRange.value = String(val);
  });

  form.querySelectorAll('input[name="PhoneService"]').forEach((radio) => {
    radio.addEventListener("change", syncMultipleLinesWithPhone);
  });

  estimateChargesBtn.addEventListener("click", () => {
    const tenure = Math.max(0, Number(tenureInput.value) || 0);
    const hasMulti = multipleLinesSelect.value === "Yes";
    const hasPhone = form.querySelector('input[name="PhoneService"]:checked')?.value === "Yes";
    const approxMonthly = hasPhone ? (hasMulti ? 85 : 65) : 35;
    totalChargesInput.value = (tenure * approxMonthly).toFixed(2);
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS[btn.dataset.preset];
      if (preset) {
        applyPayloadToForm(preset);
      }
    });
  });

  resetBtn.addEventListener("click", () => {
    applyPayloadToForm({
      gender: "Female",
      SeniorCitizen: "0",
      Partner: "Yes",
      Dependents: "No",
      tenure: 12,
      PhoneService: "Yes",
      MultipleLines: "No",
      Contract: "Month-to-month",
      TotalCharges: 750.0,
    });
    resultBody.hidden = true;
    resultEmpty.hidden = false;
    riskBadge.className = "risk-badge risk-neutral";
    riskBadge.textContent = "Awaiting Input";
  });

  clearHistoryBtn.addEventListener("click", () => {
    sessionHistory.length = 0;
    renderHistory();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideError();

    const payload = getFormPayload();
    if (Number.isNaN(payload.tenure) || payload.tenure < 0) {
      showError("Please enter a valid non-negative tenure in months.");
      return;
    }
    if (Number.isNaN(payload.TotalCharges) || payload.TotalCharges < 0) {
      showError("Please enter a valid non-negative Total Charges amount.");
      return;
    }

    try {
      btnSpinner.hidden = true;
      predictBtn.disabled = false;
      predictBtnText.textContent = "Predict Churn Risk";
      const result = predictLocally(payload);
      renderPrediction(result);
      addHistoryEntry(payload, result);
    } catch (err) {
      showError(err.message || "Prediction failed.");
    }
  });

  initDashboard();
})();
