// Embedded 2026 & 2027 Federal Tax Brackets, OBBBA Deductions, and LTCG Thresholds
const TAX_DATA = {
  2026: {
    brackets: [
      { rate: 0.10, Single: 12400, Married_filing_jointly: 24800, Married_filing_separately: 12400, Head_of_household: 17700 },
      { rate: 0.12, Single: 50400, Married_filing_jointly: 100800, Married_filing_separately: 50400, Head_of_household: 67450 },
      { rate: 0.22, Single: 105700, Married_filing_jointly: 211400, Married_filing_separately: 105700, Head_of_household: 105700 },
      { rate: 0.24, Single: 201775, Married_filing_jointly: 403550, Married_filing_separately: 201775, Head_of_household: 201750 },
      { rate: 0.32, Single: 256225, Married_filing_jointly: 512450, Married_filing_separately: 256225, Head_of_household: 256200 },
      { rate: 0.35, Single: 640600, Married_filing_jointly: 768700, Married_filing_separately: 384350, Head_of_household: 640600 },
      { rate: 0.37, Single: Infinity, Married_filing_jointly: Infinity, Married_filing_separately: Infinity, Head_of_household: Infinity }
    ],
    deductions: {
      Married_filing_jointly: { base: 32200, ageBlindAddOn: 1650, seniorBonus: 6000, phaseoutStart: 150000, phaseoutRate: 0.06 },
      Single: { base: 16100, ageBlindAddOn: 2050, seniorBonus: 6000, phaseoutStart: 75000, phaseoutRate: 0.06 },
      Head_of_household: { base: 24150, ageBlindAddOn: 2050, seniorBonus: 6000, phaseoutStart: 75000, phaseoutRate: 0.06 },
      Married_filing_separately: { base: 16100, ageBlindAddOn: 1650, seniorBonus: 0, phaseoutStart: 0, phaseoutRate: 0.00 }
    },
    ltcgThresholds: {
      Married_filing_jointly: new Array(98900, 613700),
      Single: new Array(49450, 545500),
      Head_of_household: new Array(66200, 579600),
      Married_filing_separately: new Array(49450, 306850)
    }
  },
  2027: {
    brackets: [
      { rate: 0.10, Single: 12800, Married_filing_jointly: 25600, Married_filing_separately: 12800, Head_of_household: 18250 },
      { rate: 0.12, Single: 52025, Married_filing_jointly: 104050, Married_filing_separately: 52025, Head_of_household: 69650 },
      { rate: 0.22, Single: 109125, Married_filing_jointly: 218250, Married_filing_separately: 109125, Head_of_household: 109100 },
      { rate: 0.24, Single: 208325, Married_filing_jointly: 416650, Married_filing_separately: 208325, Head_of_household: 208300 },
      { rate: 0.32, Single: 264550, Married_filing_jointly: 529100, Married_filing_separately: 264550, Head_of_household: 264550 },
      { rate: 0.35, Single: 661375, Married_filing_jointly: 793650, Married_filing_separately: 396825, Head_of_household: 661350 },
      { rate: 0.37, Single: Infinity, Married_filing_jointly: Infinity, Married_filing_separately: Infinity, Head_of_household: Infinity }
    ],
    deductions: {
      Married_filing_jointly: { base: 33200, ageBlindAddOn: 1700, seniorBonus: 6000, phaseoutStart: 150000, phaseoutRate: 0.06 },
      Single: { base: 16600, ageBlindAddOn: 2100, seniorBonus: 6000, phaseoutStart: 75000, phaseoutRate: 0.06 },
      Head_of_household: { base: 24925, ageBlindAddOn: 2100, seniorBonus: 6000, phaseoutStart: 75000, phaseoutRate: 0.06 },
      Married_filing_separately: { base: 16600, ageBlindAddOn: 1700, seniorBonus: 0, phaseoutStart: 0, phaseoutRate: 0.00 }
    },
    ltcgThresholds: {
      Married_filing_jointly: new Array(102100, 633600),
      Single: new Array(51050, 563200),
      Head_of_household: new Array(68350, 598400),
      Married_filing_separately: new Array(51050, 316800)
    }
  }
};

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

// 1. Taxable Social Security Calculation
function calcTaxableSS(ssBenefits, otherIncome, taxExemptInt, filingStatus) {
  if (ssBenefits <= 0) return 0.0;

  const provisionalIncome = otherIncome + taxExemptInt + 0.5 * ssBenefits;
  let base1 = 25000;
  let base2 = 34000;

  if (filingStatus === "Married_filing_jointly") {
    base1 = 32000;
    base2 = 44000;
  } else if (filingStatus === "Married_filing_separately") {
    base1 = 0;
    base2 = 0;
  }

  if (provisionalIncome <= base1) {
    return 0.0;
  } else if (provisionalIncome <= base2) {
    const tier1 = 0.5 * (provisionalIncome - base1);
    return round2(Math.min(tier1, 0.5 * ssBenefits));
  } else {
    const maxTier1 = 0.5 * (base2 - base1);
    const tier2 = 0.85 * (provisionalIncome - base2) + Math.min(maxTier1, 0.5 * ssBenefits);
    return round2(Math.min(tier2, 0.85 * ssBenefits));
  }
}

// 2. Total Deduction Calculation (Base + Age 65+/Blind + OBBBA Senior Bonus with Phaseout)
function calcTotalDeduction(agi, filingStatus, taxYear, age65Count, blindCount) {
  const rules = TAX_DATA[taxYear].deductions[filingStatus];
  const base = rules.base;
  const ageBlindAddon = rules.ageBlindAddOn * (age65Count + blindCount);

  const rawSeniorBonus = rules.seniorBonus * age65Count;
  const excessMagi = Math.max(0.0, agi - rules.phaseoutStart);
  const seniorReduction = (excessMagi * rules.phaseoutRate) * age65Count;
  const netSeniorBonus = Math.max(0.0, rawSeniorBonus - seniorReduction);

  return {
    base: round2(base),
    ageBlindAddon: round2(ageBlindAddon),
    netSeniorBonus: round2(netSeniorBonus),
    total: round2(base + ageBlindAddon + netSeniorBonus)
  };
}

// 3. Progressive Ordinary Income Tax Calculation
function calculateOrdinaryTax(ordTaxableIncome, filingStatus, taxYear) {
  if (ordTaxableIncome <= 0) {
    return { tax: 0.0, marginalRate: 0.0 };
  }

  const brackets = TAX_DATA[taxYear].brackets;
  let totalTax = 0.0;
  let prevTop = 0.0;
  let marginalRate = 0.10;

  for (const b of brackets) {
    const top = b[filingStatus];
    if (ordTaxableIncome > prevTop) {
      const taxableInBracket = Math.min(ordTaxableIncome, top) - prevTop;
      totalTax += taxableInBracket * b.rate;
      marginalRate = b.rate;
      prevTop = top;
    } else {
      break;
    }
  }

  return {
    tax: round2(totalTax),
    marginalRate: marginalRate
  };
}

// 4. Stacked Long-Term Capital Gains & Qualified Dividends Tax Calculation
function calculateLtcgTax(ordTaxableIncome, totalTaxableIncome, filingStatus, taxYear) {
  const ltcgAmount = Math.max(0.0, totalTaxableIncome - ordTaxableIncome);
  if (ltcgAmount <= 0) {
    return { tax: 0.0, marginalRate: 0.0 };
  }

  const [cap0, cap15] = TAX_DATA[taxYear].ltcgThresholds[filingStatus];

  const amtAt0 = Math.max(0.0, Math.min(totalTaxableIncome, cap0) - ordTaxableIncome);
  const amtAt15 = Math.max(0.0, Math.min(totalTaxableIncome, cap15) - Math.max(ordTaxableIncome, cap0));
  const amtAt20 = Math.max(0.0, totalTaxableIncome - Math.max(ordTaxableIncome, cap15));

  const ltcgTax = round2(amtAt15 * 0.15 + amtAt20 * 0.20);

  let ltcgMarginalRate = 0.0;
  if (amtAt20 > 0) {
    ltcgMarginalRate = 0.20;
  } else if (amtAt15 > 0) {
    ltcgMarginalRate = 0.15;
  } else if (amtAt0 > 0) {
    ltcgMarginalRate = 0.00;
  }

  return {
    tax: ltcgTax,
    marginalRate: ltcgMarginalRate
  };
}

// Full Scenario Solver
function evaluateScenario(params) {
  const { taxYear, filingStatus, age65Count, blindCount, ordinaryIncome, ssBenefits, ltcgQdiv, taxExemptInterest } = params;

  const otherTaxable = ordinaryIncome + ltcgQdiv;
  const taxableSS = calcTaxableSS(ssBenefits, otherTaxable, taxExemptInterest, filingStatus);
  const ssTaxablePct = ssBenefits > 0 ? (taxableSS / ssBenefits) * 100 : 0.0;

  const agi = round2(otherTaxable + taxableSS);
  const ded = calcTotalDeduction(agi, filingStatus, taxYear, age65Count, blindCount);
  const totalTaxableIncome = Math.max(0.0, round2(agi - ded.total));

  const taxableLtcg = Math.min(ltcgQdiv, totalTaxableIncome);
  const ordTaxableIncome = Math.max(0.0, round2(totalTaxableIncome - taxableLtcg));

  const ordResult = calculateOrdinaryTax(ordTaxableIncome, filingStatus, taxYear);
  const ltcgResult = calculateLtcgTax(ordTaxableIncome, totalTaxableIncome, filingStatus, taxYear);

  const totalTax = round2(ordResult.tax + ltcgResult.tax);
  const effectiveRate = agi > 0 ? (totalTax / agi) * 100 : 0.0;
  const effectiveRateTaxable = totalTaxableIncome > 0 ? (totalTax / totalTaxableIncome) * 100 : 0.0;

  return {
    ordinaryIncome,
    ssBenefits,
    ltcgQdiv,
    taxableSS,
    ssTaxablePct,
    agi,
    ded,
    totalTaxableIncome,
    ordTaxableIncome,
    taxableLtcg,
    ordTax: ordResult.tax,
    ordMarginal: ordResult.marginalRate * 100,
    ltcgTax: ltcgResult.tax,
    ltcgMarginal: ltcgResult.marginalRate * 100,
    totalTax,
    effectiveRate,
    effectiveRateTaxable
  };
}

function formatCurrency(val) {
  return val.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function formatPercent(val) {
  return val.toFixed(2) + "%";
}

function enforceFilingStatusLimits() {
  const filingStatus = document.getElementById("filingStatus").value;
  const isSingleOrHoh = (filingStatus === "Single" || filingStatus === "Head_of_household");

  ["age65Count", "blindCount"].forEach((id) => {
    const selectEl = document.getElementById(id);
    const optionTwo = selectEl.querySelector('option[value="2"]');

    if (isSingleOrHoh) {
      if (optionTwo) optionTwo.disabled = true;
      if (selectEl.value === "2") selectEl.value = "1";
    } else {
      if (optionTwo) optionTwo.disabled = false;
    }
  });
}

function runCalculation() {
  enforceFilingStatusLimits();
  
  const taxYear = parseInt(document.getElementById("taxYear").value, 10);
  const filingStatus = document.getElementById("filingStatus").value;
  const age65Count = parseInt(document.getElementById("age65Count").value, 10);
  const blindCount = parseInt(document.getElementById("blindCount").value, 10);

  const ordinaryIncome = Math.max(0, parseFloat(document.getElementById("ordinaryIncome").value) || 0);
  const ssBenefits = Math.max(0, parseFloat(document.getElementById("ssBenefits").value) || 0);
  const ltcgQdiv = Math.max(0, parseFloat(document.getElementById("ltcgQdiv").value) || 0);
  const taxExemptInterest = Math.max(0, parseFloat(document.getElementById("taxExemptInterest").value) || 0);

  const baseParams = {
    taxYear,
    filingStatus,
    age65Count,
    blindCount,
    ordinaryIncome,
    ssBenefits,
    ltcgQdiv,
    taxExemptInterest
  };

  const res = evaluateScenario(baseParams);

  // Update KPI Cards
  document.getElementById("kpiTotalTax").textContent = formatCurrency(res.totalTax);
  document.getElementById("kpiEffectiveRate").textContent = `Effective Rate on AGI: ${formatPercent(res.effectiveRate)}`;

  document.getElementById("kpiAgi").textContent = formatCurrency(res.agi);
  document.getElementById("kpiTaxableSS").textContent = `Taxable SS: ${formatCurrency(res.taxableSS)} (${res.ssTaxablePct.toFixed(1)}%)`;

  document.getElementById("kpiDeduction").textContent = formatCurrency(res.ded.total);
  document.getElementById("kpiSeniorBonus").textContent = `OBBBA Senior Bonus: ${formatCurrency(res.ded.netSeniorBonus)}`;

  document.getElementById("kpiMarginal").textContent = `${res.ordMarginal.toFixed(0)}% / ${res.ltcgMarginal.toFixed(0)}%`;
  document.getElementById("kpiEffectivePair").textContent = `${res.effectiveRate.toFixed(2)}% / ${res.effectiveRateTaxable.toFixed(2)}%`;
  
  // Update Detailed Breakdown Table
  document.getElementById("rowOrdInc").textContent = formatCurrency(res.ordinaryIncome);
  document.getElementById("rowLtcgInc").textContent = formatCurrency(res.ltcgQdiv);
  document.getElementById("rowTaxableSS").textContent = formatCurrency(res.taxableSS);
  document.getElementById("badgeSSPct").textContent = `${res.ssTaxablePct.toFixed(1)}%`;
  document.getElementById("rowAgi").textContent = formatCurrency(res.agi);

  document.getElementById("rowBaseDed").textContent = formatCurrency(res.ded.base);
  document.getElementById("rowAgeDed").textContent = formatCurrency(res.ded.ageBlindAddon);
  document.getElementById("rowSeniorDed").textContent = formatCurrency(res.ded.netSeniorBonus);
  document.getElementById("rowTotalDed").textContent = formatCurrency(res.ded.total);

  document.getElementById("rowTotalTaxable").textContent = formatCurrency(res.totalTaxableIncome);
  document.getElementById("rowOrdTaxable").textContent = formatCurrency(res.ordTaxableIncome);
  document.getElementById("rowPrefTaxable").textContent = formatCurrency(res.taxableLtcg);

  document.getElementById("rowOrdTax").textContent = formatCurrency(res.ordTax);
  document.getElementById("rowLtcgTax").textContent = formatCurrency(res.ltcgTax);
  document.getElementById("rowTotalTax").textContent = formatCurrency(res.totalTax);

  // Build Multi-Scenario Comparison Table
  const benchmarkIncomes = new Array(85000, 120000, 250000, 850000);
  const scenarios = [{ label: "Your Input", inc: ordinaryIncome, isUser: true }];

  for (const bInc of benchmarkIncomes) {
    if (bInc !== ordinaryIncome) {
      scenarios.push({ label: `Benchmark ($${(bInc / 1000).toFixed(0)}k)`, inc: bInc, isUser: false });
    }
  }

  scenarios.sort((a, b) => a.inc - b.inc);

  const tbody = document.getElementById("comparisonBody");
  tbody.innerHTML = "";

  for (const sc of scenarios) {
    const sRes = evaluateScenario({ ...baseParams, ordinaryIncome: sc.inc });
    const tr = document.createElement("tr");
    if (sc.isUser) tr.classList.add("active-scenario");

    tr.innerHTML = `
      <td>${sc.label}</td>
      <td class="num">${formatCurrency(sRes.ordinaryIncome)}</td>
      <td class="num">${formatCurrency(sRes.taxableSS)}</td>
      <td class="num">${formatCurrency(sRes.agi)}</td>
      <td class="num">${formatCurrency(sRes.ded.total)}</td>
      <td class="num">${formatCurrency(sRes.totalTaxableIncome)}</td>
      <td class="num">${formatCurrency(sRes.ordTax)}</td>
      <td class="num">${formatCurrency(sRes.ltcgTax)}</td>
      <td class="num"><strong>${formatCurrency(sRes.totalTax)}</strong></td>
      <td class="num">${sRes.ordMarginal.toFixed(0)}%</td>
      <td class="num">${sRes.ltcgMarginal.toFixed(0)}%</td>
      <td class="num">${formatPercent(sRes.effectiveRate)}</td>
    `;
    tbody.appendChild(tr);
  }
}

// Auto-recalculate whenever any dropdown or input changes
document.querySelectorAll("#taxForm input, #taxForm select").forEach((el) => {
  el.addEventListener("input", runCalculation);
  el.addEventListener("change", runCalculation);
});

// Run initial calculation on page load
window.addEventListener("DOMContentLoaded", runCalculation);
