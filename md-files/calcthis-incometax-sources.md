# Income tax calculator: figures READ from official sources (session #20, from 2026-11-28)

Order in tables: single / married joint (and surviving spouse) / married separate / head of household.

## Competitors opened live 2026-11-28 (session 20)
- FTB calculator webapp.ftb.ca.gov/taxcalc/ (2025): filing status (5) + California taxable income only -> tax.
- SmartAsset California (2025): income, location, status (4), standard/itemized, 401(k), IRA, advanced: tax credits, dependent deductions, other pre-tax. Outputs federal, FICA, state, local, total, marginal/effective, take-home. $80,000 single: federal 9,049, FICA 6,120, state 3,334, total 18,503, take-home 61,497, state marginal 9.30%.
- SmartAsset Texas (2025): same inputs. $80,000: federal 9,049, FICA 6,120, state 0, total 15,169, take-home 64,831.
- talent.com California / Texas (2026): gross income, per (annual/month/biweekly/weekly/day/hour), state. Outputs SDI (CA 880), Medicare 1,160, Social Security 4,960, state, federal (10,368, no standard deduction visible), total, net per period, marginal and average rate, employer tax 6,540, "real tax rate", bonus $1,000 / $5,000 effect, tax by income table, state ranking.
- calculator.net with California: only a typed "State+Local Tax Rate" field, no California rules.

## Federal 2026: Rev. Proc. 2025-32 (https://www.irs.gov/irb/2025-45_IRB)
- Brackets, tops of 10/12/22/24/32/35 (37 above):
  single 12400,50400,105700,201775,256225,640600
  joint 24800,100800,211400,403550,512450,768700
  separate 12400,50400,105700,201775,256225,384350
  head 17700,67450,105700,201750,256200,640600
- Capital gains 0% up to / 15% up to: single 49450/545500; joint 98900/613700; separate 49450/306850; head 66200/579600
- Standard deduction: 16100 / 32200 / 16100 / 24150. Dependent: greater of 1350 or earned+450. Aged/blind extra 1650 each (2050 if unmarried).
- Child tax credit 2200, refundable up to 1700.
- EIC (0,1,2,3 children): earned amount 8680,13020,18290,18290; max 664,4427,7316,8231; phaseout start joint 18140,31160,31160,31160, other 10860,23890,23890,23890; end joint 26820,58863,65899,70244, other 19540,51593,58629,62974; investment income limit 12200.
- AMT: exemption single/head 90100, joint 140200, separate 70100; phaseout start 500000 / 1000000 / 500000 (complete 680200 / 1280400 / 640200, i.e. 50% rate); 28% above 244500 (122250 separate).
- QBI threshold/upper: joint 403500/553500; separate 201775/276775; others 201750/276750. Minimum deduction 400 if QBI >= 1000 (OBBBA).
- Student loan interest max 2500, phaseout 85000-100000 (joint 175000-205000).
- Educator 350. Qualifying relative gross income 5300. Adoption credit 17670, phaseout 265080-305080, refundable 5120.

## Federal 2025: Rev. Proc. 2024-40 (https://www.irs.gov/irb/2024-45_IRB) + OBBBA
- Brackets: single 11925,48475,103350,197300,250525,626350; joint 23850,96950,206700,394600,501050,751600; separate 11925,48475,103350,197300,250525,375800; head 17000,64850,103350,197300,250500,626350
- Capital gains: single 48350/533400; joint 96700/600050; separate 48350/300000; head 64750/566700
- Standard deduction (OBBBA, quoted in Rev. Proc. 2025-32 sec. 3): 15750 / 31500 / 15750 / 23625
- Child tax credit 2200 (OBBBA, same source), refundable 1700.
- EIC: earned 8490,12730,17880,17880; max 649,4328,7152,8046; start joint 17730,30470,30470,30470, other 10620,23350,23350,23350; end joint 26214,57554,64430,68675, other 19104,50434,57310,61555; investment limit 11950.
- QBI: joint 394600/494600; others 197300/247300.
- Student loan phaseout 85000-100000 (joint 170000-200000).
- Qualifying relative 5200 (check digit). Excess advance premium credit repayment caps 2025 (<200% 375/750; 200-300% 975/1950; 300-400% 1625/3250). Removed for 2026.
- AMT 2025 (Instructions for Form 6251, 2025): exemption 88100 / 137000 / 68500; phaseout start 626350 / 1252700 / 626350 at 25%; 28% above 239100 (119550 separate); separate filers add 25% of AMTI over 900350 (max 68500). Line 1a = AGI minus deductions without senior deduction (added back); line 2a adds back Schedule A taxes, or the whole standard deduction if not itemizing.

## Schedule 1-A (Form 1040) 2025 (irs.gov/pub/irs-pdf/f1040s1a.pdf, read 2026-11-28); MAGI = AGI
- Tips: min(tips, 25000) minus 100 x floor((MAGI - 150000 [300000 joint]) / 1000). Joint only if married.
- Overtime: min(ot, 12500 [25000 joint]) minus 100 x floor((MAGI - 150000 [300000]) / 1000).
- Car loan interest: min(int, 10000) minus 200 x ceil((MAGI - 100000 [200000]) / 1000).
- Senior: per person born before Jan 2 1961 (2025): 6000 - 6% x (MAGI - 75000 [150000]), floor 0. Married must file jointly.
- 2026: Form 1040-ES (2026) gives the same caps (see research md).

## Form 8880 saver's credit (2026 revision, irs.gov/pub/irs-pdf/f8880.pdf)
- 2026 AGI tops for 50% / 20% / 10%: joint 48500/52500/80500; head 36375/39375/60375; single+separate+surviving spouse 24250/26250/40250. Contribution cap 2000 per person; no credit if under 18, a dependent, or a student; distributions reduce it; limited to tax liability.

## Social Security Benefits Worksheet (1040 instructions 2025, irs.gov/instructions/i1040gi)
- L2 = 50% benefits; L5 = L2 + other income + tax-exempt interest; L7 = L5 - adjustments (Sch 1 lines 11-20, 23, 25; NOT student loan interest); if <=0 none taxable. Base L8 32000 joint, 25000 single/head/surviving/separate lived apart; MFS lived together: taxable = min(85% L7, 85% benefits). L9 = L7 - L8 (<=0 none). L10 12000 joint / 9000 other; L11 = max(0, L9-L10); L12 = min(L9, L10); L13 = L12/2; L14 = min(L2, L13); L15 = 85% L11; taxable = min(L14+L15, 85% benefits).

## Standard deduction 2025 (1040 instructions 2025)
- Aged/blind extra per box: 2000 single/head, 1600 married and surviving spouse. Dependent: greater of 1350 or earned+450 (earned > 900), capped at the basic amount, plus aged/blind. Married filing separately where spouse itemizes: 0. Born before Jan 2 1961 = 65+.

## Form 2441 (2025)
- Expenses cap 3000 (1 person) / 6000 (2+); limited to the lower earned income; minus excluded employer benefits (max 5000, 2500 MFS) from the 3000/6000 cap. Rate: 35% to AGI 15000, minus 1 point per 2000 or part, 20% above 43000. Nonrefundable. Under age 13 or disabled.
## 26 USC 21 (2026)
- 50% minus 1 point per 2000 or part over 15000 AGI (not below 35%); further minus 1 point per 2000 (4000 joint) or part over 75000 (150000 joint), not below 20%.

## Schedule 8812 (2026 form, same structure 2025)
- 2200 per child under 17 + 500 per other dependent; reduce by 5% of excess AGI over 400000 joint / 200000 others, excess rounded up to next 1000. CTC/ODC limited to tax; refundable ACTC = min(unused, 1700 x children, 15% x (earned - 2500)); with 3+ children may use larger of that and (SS+Medicare withheld + half SE tax - EIC). Combat pay counts in earned income.
## Form 8863 (2026 form; same 2025)
- AOTC per student: 100% of first 2000 + 25% of next 2000 (max 2500); 40% refundable. LLC 20% of up to 10000 per return. Both phase out 80000-90000 (160000-180000 joint), ratio at least 3 decimals. Not for married filing separately.
## Form 8880 (2025 form, irs-prior)
- AGI tops for 50% / 20% / 10%: joint 47500/51000/79000; head 35625/38250/59250; others 23750/25500/39500. Cap 2000 per person.
## Form 5695 (2025)
- Clean energy: 30% of solar electric, solar water, wind, geothermal, battery (>=3 kWh); fuel cell 30% up to 1000 per kW(per 0.5kW... line 10: kW x 1000). Carryforward if tax too small.
- Home improvement: 30%; insulation cap 1200; doors 250 for one, 500 total; windows 600; central AC 600; gas water heater 600; furnace/boiler 600; panel 600; audit 150; all these together max 1200; heat pumps / HP water heater / biomass 2000 separate. Total max 3200. No carryforward.
## Form 8960 (2025)
- 3.8% x min(net investment income, MAGI - threshold). (thresholds: confirm in instructions)
## Schedule H (2025)
- Applies if one employee paid >= 2800 (2025): SS 12.4% + Medicare 2.9% of cash wages; FUTA 0.6% if >= 1000 in any quarter (FUTA wage base: confirm 7000).
## Form 8962 (2025 instructions)
- Poverty line used for 2025: 15060 + 5380 per extra person (Alaska 18810 + 6730; Hawaii 17310 + 6190). Percent = floor(income / FPL x 100).
- Applicable figure 2025: <=150: 0; 150-200 +0.0004/point to 0.02; 200-250 +0.0004 to 0.04; 250-300 +0.0004 to 0.06; 300-400 +0.00025 to 0.085 (round 4 dp); 400+: 0.085.
- Credit = min(premium, benchmark SLCSP - figure x household income); excess advance repayment caps 2025: <200% 375 single / 750 other; 200-300% 975/1950; 300-400% 1625/3250; 400+ no cap. Under 100% poverty generally no credit. Not for MFS (generally), not for dependents.

## Pub. 505 (2026) What's New (irs.gov/publications/p505)
- Child care max rate 50%; non-itemizer cash charity 1000 (2000 joint); itemized charity floor 0.5% AGI; energy credits expired for 2026; PTC: no credit above 400% poverty, no repayment limit.
- Itemized limit: reduce by 2/37 (26 USC 68) of lesser of itemized total or (taxable income + itemized) above 37% start (768700 joint, 640600 single/head, 384350 separate).
- SALT 2026: 40400 (20200 separate), reduced above MAGI 505000 (252500), floor 10000 (5000).
- Senior 2026: born before Jan 2 1962. QBI phase-in range 2026 150000 joint / 75000 others; min 400 with 1000 QBI.
## Schedule A instructions (2025)
- SALT 40000 (MFS half), reduce 30% of MAGI over 500000, not below 10000 (halved for MFS). Medical above 7.5% AGI. Mortgage interest on up to 750000 debt (375000 MFS), loans after Dec 15 2017. Cash charity up to 60% of AGI.

## More federal (read 2026-11-28)
- IRS news IR-2025-111: 401(k) 23500 (2025) / 24500 (2026); catch-up 50+ 7500 / 8000; ages 60-63 11250 both. IRA 7000 / 7500; IRA catch-up 1000 / 1100. IRA deduction phase-out with workplace plan: single 79000-89000 (2025) / 81000-91000; joint 126000-146000 / 129000-149000; not covered but spouse covered 236000-246000 / 242000-252000; separate 0-10000. Saver limits match Form 8880.
- HSA: 2025 4300 self / 8550 family (Pub 969); 2026 4400 / 8750 (Rev. Proc. 2025-19, IRB 2025-21); age 55+ +1000.
- i8960 NIIT thresholds: joint/surviving 250000, separate 125000, single/head 200000.
- i1116: credit without Form 1116 if only passive income and tax <= 300 (600 joint); no carryover.
- Pub 926 (2026): household employee threshold 3000 (2026), SS+Medicare 15.3% total (employer return pays both halves unless withheld), FUTA effective on wages to 7000 per employee (6% gross; Schedule H 0.6% with full state credit) if 1000 in any quarter. SS wage base 184500 (2026), 176100 (2025, Schedule 1-A note).
- Rev. Proc. 2025-25 (IRB 2025-32): 2026 applicable percentages, linear within band: <133%: 2.10; 133-150: 3.14-4.19; 150-200: 4.19-6.60; 200-250: 6.60-8.44; 250-300: 8.44-9.96; 300-400: 9.96.
- HHS poverty guidelines 2025 (used for 2026 coverage; Federal Register 2025-01377): 15650 + 5500; Alaska 19550 + 6880; Hawaii 17990 + 6330.
- Pub 596 (2025): EIC without a child: age 25-64.
- i8936 (2025): clean vehicles acquired after Sep 30 2025 no credit. New: up to 7500, MSRP <= 55000 (80000 van/SUV/pickup), MAGI (2024 or 2025) <= 150000 / 300000 joint / 225000 head. Used: min(4000, 30% price), price <= 25000, MAGI <= 75000 / 150000 / 112500.
- Schedule 8812 instructions: CTC limit = tax minus Schedule 3 lines 1,2,3,4,5b,6d,6f,6m (foreign, care, education, saver, home improvement, elderly, EV); adoption and clean energy come after.
- Educator 300 (2025), 350 (2026).

## California 2026 (FTB Tax News October 2026, ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html)
- Brackets (tops of 1,2,4,6,8,9.3,10.3,11.3; 12.3 above): single/separate 11456,27157,42861,59498,75197,384109,460927,768213; joint 22912,54314,85722,118996,150394,768218,921854,1536426; head 22927,54316,70018,86654,102356,522385,626864,1044771
- Standard deduction 5900 / 11800 (joint, head, surviving) / separate 5900. Exemption credit 158 (316 joint/surviving), dependent 491. Renter's credit AGI 55830 / 111660. Complete tables due late December: NOT yet published for 2026: exemption/itemized phase-out thresholds, AMT exemption, CalEITC, young child credit.
- Form 540-ES 2026 uses 2025 amounts for estimates; behavioral health tax 1% over 1,000,000.

## California 2025 (540 booklet, Schedule CA, 3506, 3514, Schedule P instructions)
- Brackets tops: single 11079,26264,41452,57542,72724,371479,445771,742953; joint 22158,52528,82904,115084,145448,742958,891542,1485906; head 22173,52530,67716,83805,98990,505208,606251,1010417. Taxable <= 100000 uses the printed tax table (few dollars from the schedule). FTB web calculator showed a bot challenge: not used.
- Standard deduction 5706 / 11412. Dependent: greater of 1350 or earned+450, up to the basic amount. Exemption credit 153 per person (joint 306), blind and 65+ 153 each, dependent 475. Not if claimed as dependent.
- Exemption phase-out: AGI above 252203 single/separate, 504411 joint/surviving, 378310 head: n = ceil(excess/2500) (1250 separate); each personal/blind/senior exemption reduced 6 x n, each dependent exemption reduced 6 x n, not below 0.
- Itemized limit above the same AGI amounts: reduce by lesser of 80% of limited deductions (excluding medical, investment interest, casualty) or 6% of excess AGI.
- Itemized differences: no state income tax or SDI deduction; property tax deductible, no 40000 cap; mortgage debt up to 1000000; cash charity up to 50% AGI; medical 7.5%.
- Income differences: Social Security not taxed; unemployment not taxed; state refunds not taxed; HSA contributions not deductible (add back); educator not deductible; no tips / overtime / car / senior federal deductions; no QBI deduction; capital gains taxed as ordinary income.
- Behavioral health services tax 1% over 1000000 taxable.
- Child and dependent care credit (nonrefundable): federal AGI <= 100000: min(expenses, 3000/6000, lower earned income) x federal decimal (35% to 15000, -1 point per 2000, 20% above 43000) x 50% (AGI <= 40000), 43% (<= 70000), 34% (<= 100000).
- Renter's credit (nonrefundable): AGI <= 53994 single/separate, 107988 joint/head/surviving: 60 single/separate, 120 joint/head/surviving.
- CalEITC: table in md-files/incometax-data/caleitc.js; investment income <= 4814; earned <= 32900; if federal AGI differs and AGI >= 4661 (0 children) / 6998 (1) / 9823 (2+), smaller of table(earned) and table(AGI); age 18+ (no child); not married filing separately unless separated rules.
- Young child tax credit: max 1189 with a child under 6 and CalEITC; minus 21.71 per 100 (or part) of earned income over 27425; zero above 32900. Foster youth credit: same amount and phase-out, age 18-25 in foster care at 13+.
- AMT: exemption 92749 single/head, 123667 joint/surviving, 61830 separate; reduced 25% of AMTI over 347808 / 463745 / 231868; rate 7% (Schedule P line 24); add back property taxes (or the standard deduction when not itemizing); AMT = tentative - regular tax.
- SDI: 1.2% (2025), 1.3% (2026), no wage limit (edd.ca.gov).

## Texas
- Texas Constitution art. 8 sec. 24-a (added Nov 5, 2019): no tax on net incomes of individuals; sec. 24-b: no capital gains tax (statutes.capitol.texas.gov/Docs/CN/htm/CN.8.htm).
