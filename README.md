---

### 4. `README.md`

```markdown
# 2026–2027 Federal Income & OBBBA Senior Tax Calculator

A zero-dependency, client-side web calculator built with vanilla HTML, CSS, and JavaScript for modeling U.S. federal income taxes across **2026** and **2027**.

## Key Features
* **Tax Year Dropdown (`2026` & `2027`):** Uses official IRS inflation-adjusted ordinary brackets, standard deductions, age 65+/blind add-ons, and long-term capital gains thresholds (Rev. Proc. 2026-35).
* **Social Security Provisional Income Modeling:** Computes exact taxable Social Security benefits (`0%`, `50%`, or `85%` tiers) factoring in ordinary income, capital gains/dividends, and tax-exempt interest.
* **OBBBA Enhanced Senior Deduction (`2025–2028`):** Automatically applies the `$6,000` per eligible person (age 65+) bonus deduction and calculates the `6%` phaseout above `$150,000` MAGI (`Married Filing Jointly`) or `$75,000` MAGI (`Single` / `Head of Household`).
* **Preferential Capital Gains Stacking:** Separates ordinary taxable income from qualified dividends and long-term capital gains, stacking preferential income across the `0%`, `15%`, and `20%` rate tiers.
* **Multi-Scenario Comparison Table:** Compares your custom income scenario side-by-side against benchmark income tiers (`$85k`, `$120k`, `$250k`, `$850k`).

## Deploying on GitHub Pages
1. Upload `index.html`, `styles.css`, `calculator.js`, and `README.md` to the root of a GitHub repository.
2. Open your repository **Settings** → **Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` (or `master`) and `/ (root)`, and click **Save**.
4. Your calculator will be live at `https://<your-username>.github.io/<repository-name>/`.

## Extending to 2028
When the IRS publishes 2028 inflation-adjusted brackets and standard deductions (typically in fall 2027), add a `2028` entry inside the `TAX_DATA` object in `calculator.js` and add `<option value="2028">2028</option>` to `index.html`.