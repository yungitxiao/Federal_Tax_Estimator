2026–2027 Federal Income & OBBBA Senior Tax Calculator

A zero-dependency, client-side web calculator built with vanilla HTML, CSS, and JavaScript for modeling U.S. federal income taxes across 2026 and 2027.

Key Features

• Tax Year Selection (2026 & 2027): Embeds official IRS inflation-adjusted ordinary tax brackets, standard deductions, age 65+/blind add-ons, and long-term capital gains thresholds (Rev. Proc. 2026-35).
• Filing Status Validation: Supports Married Filing Jointly, Single, Head of Household, and Married Filing Separately, automatically capping Individuals Age 65+ and Individuals Blind selections at 0 or 1 for Single and Head of Household filers.
• Social Security Provisional Income Modeling: Computes exact taxable Social Security benefits (0%, 50%, or 85% tiers) factoring in ordinary income, capital gains/qualified dividends, and tax-exempt interest.
• OBBBA Enhanced Senior Deduction (2025–2028): Automatically applies the $6,000 per eligible person (age 65+) bonus deduction and calculates the 6% phaseout above $150,000 MAGI (Married Filing Jointly) or $75,000 MAGI (Single / Head of Household).
• Preferential Capital Gains Stacking: Separates ordinary taxable income from qualified dividends and long-term capital gains, stacking preferential income across the 0%, 15%, and 20% rate tiers.
• 5-Card KPI Dashboard & Line-by-Line Breakdown: Displays Total Federal Tax, Adjusted Gross Income (AGI), Total Deductions, Marginal Tax Rates (Ordinary / LTCG), and Effective Tax Rates (on AGI / on Taxable Income) alongside a complete step-by-step calculation table.
• Interactive Social Security Taxability Contour Maps: Side-by-side contour visualizations for both Taxable Percentage (%) and Taxable Dollars ($) with a live gold star overlay that tracks your exact (Other Income + Tax-Exempt Interest, Social Security Benefit) position and automatically switches between Married Filing Jointly and Single / Head of Household maps.

Evaluating a Roth Conversion

To estimate the tax impact of a Roth IRA conversion:
1. Enter your baseline Ordinary Income (without the conversion) and note your Total Federal Tax, Effective Tax Rates, and gold star position on the Social Security contour maps.
2. Add your planned Roth conversion amount to the Ordinary Income field and compare the updated tax totals and Social Security taxability shift.

Repository Structure

• index.html — Main user interface, 5-card KPI summary, step-by-step breakdown table, and contour map containers.
• styles.css — Responsive grid layout, card styling, and canvas overlay positioning.
• calculator.js — Embedded 2026–2027 IRS tax tables, tax calculation functions, and HTML5 <canvas> star overlay renderer.
• ss_pct_mfj.png, ss_dol_mfj.png — High-resolution Social Security taxability contour maps for Married Filing Jointly ($32,000 / $44,000 thresholds).
• ss_pct_single.png, ss_dol_single.png — High-resolution Social Security taxability contour maps for Single and Head of Household ($25,000 / $34,000 thresholds).
• README.md — Project documentation and usage guide.

Deploying on GitHub Pages

1. Upload all project files (index.html, styles.css, calculator.js, README.md, and the four .png contour maps) to the root of a GitHub repository.
2. Open your repository Settings → Pages.
3. Under Build and deployment, select Deploy from a branch, choose main and / (root), and click Save.
4. Your calculator will be live at https://<your-username>.github.io/<repository-name>/.

Extending to 2028

When the IRS publishes 2028 inflation-adjusted brackets and standard deductions (typically in fall 2027), add a 2028 entry inside the TAX_DATA object in calculator.js and add <option value="2028">2028</option> to index.html.
