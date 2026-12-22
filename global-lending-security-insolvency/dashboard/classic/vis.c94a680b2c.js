/* Global Lending, Security Perfection, and Insolvency: visual layer. Every figure is from the primer unless marked. */
window.VIS = {
  map: {
    center: 'A loan, from signature to recovery',
    br: [
      { n: 'Legal foundations', d: 'Law as a system: sources, courts, reasoning and the subjects every lawyer learns first.', ch: 1, c: [
        ['Three questions', 'Is the claim valid, can I enforce it, and who ranks ahead of me?', 1],
        ['Common law and civil law', 'Judge-made precedent versus codes; trusts exist only in the first.', 26],
        ['Wall or furniture', 'A loan agreement can rearrange terms, never mandatory insolvency rules.', 1]] },
      { n: 'Contract and company', d: 'Is the promise binding, and did the right company validly make it?', ch: 4, c: [
        ['Debt, not damages', 'A lender sues for a debt due; no need to prove loss or mitigate.', 4],
        ['Capacity and authority', 'Board approval, corporate benefit and financial assistance limits.', 7],
        ['Guarantees', 'Secondary liability; the principal debtor clause makes it primary.', 8]] },
      { n: 'Property and security', d: 'What a lender can take, and how it beats everyone else.', ch: 5, c: [
        ['In rem beats in personam', 'A property right survives the debtor\'s insolvency; a promise does not.', 28],
        ['Attach then perfect', 'Create the right between the parties, then make it bind third parties.', 29],
        ['Fixed or floating', 'Control decides the label; the label decides the ranking.', 30]] },
      { n: 'Trusts and set-off', d: 'Holding security for a syndicate, ring-fencing money and netting exposures.', ch: 6, c: [
        ['Security trustee', 'One holder for a changing syndicate; civil law uses parallel debt.', 32],
        ['Quistclose', 'Money lent for a purpose is held on trust if the purpose fails.', 32],
        ['Close-out netting', 'Many exposures collapse into one net sum in insolvency.', 33]] },
      { n: 'Insolvency design', d: 'The same few dials in every country.', ch: 14, c: [
        ['Who runs it', 'Debtor in possession or an officeholder.', 17],
        ['Moratorium', 'What is frozen, for how long, and whether secured lenders are caught.', 16],
        ['Cram-down', 'Can a plan bind a dissenting class?', 18]] },
      { n: 'Priorities and claw-back', d: 'Who is paid first, and which earlier payments can be reversed.', ch: 21, c: [
        ['Waterfall', 'Fixed security, expenses, preferential, prescribed part, floating, unsecured.', 21],
        ['Look-backs', 'Preferences, undervalues and late floating charges are attacked.', 22],
        ['Director liability', 'Wrongful trading and filing duties push early action.', 22]] },
      { n: 'Sixteen jurisdictions', d: 'England, the US and New York, the EU four, Asia-Pacific and the emerging five.', ch: 43, c: [
        ['Anchors', 'English schemes and plans; US Chapter 11 and the automatic stay.', 43],
        ['Continental Europe', 'StaRUG, the WHOA and French accelerated safeguard.', 53],
        ['Asia and emerging', 'IBC, PKPU, IRDA, recuperação judicial and the Saudi Bankruptcy Law.', 68]] },
      { n: 'Lender tax', d: 'Withholding on interest, treaty relief and who bears the cost.', ch: 44, c: [
        ['Domestic rate', 'From 0% (France, Hong Kong, UAE) to 30% (US).', 44],
        ['Treaty routes', 'Qualifying Lender status and treaty passports cut the rate.', 54],
        ['Gross-up', 'The borrower pays extra so the lender nets the same.', 95]] },
      { n: 'Loan documents', d: 'The LMA, LSTA and APLMA forms, clause by clause.', ch: 81, c: [
        ['Control loop', 'Representations, undertakings and Events of Default feed one another.', 84],
        ['Covenants', 'Leverage and interest cover tested on defined EBITDA.', 87],
        ['Intercreditor', 'Who enforces, who is paid first, and how releases work.', 99]] },
      { n: 'Fund finance', d: 'Lending against investor commitments and portfolio value.', ch: 126, c: [
        ['Subscription line', 'Secured on the right to call uncalled capital.', 127],
        ['Borrowing base', 'Advance rates against eligible investors.', 128],
        ['NAV facility', 'Secured on the portfolio; tested by loan-to-value.', 132]] }
    ]
  },
  big: [
    { ic: 'scale', t: 'Recovery is a legal forecast', m: 'LGD = law', d: 'A loss-given-default number is really a forecast of legal outcomes: how much collateral the law lets you keep, how long a court freeze delays you, and which statutory creditors rank above you.', n: 'When an assumed 70 cents turns into 20, the cause is usually a legal assumption that failed: an unregistered charge, a guarantee without corporate benefit, or a priority a statute reversed.', ch: 1 },
    { ic: 'lock', t: 'Attach, then perfect', m: 'valid + public', d: 'Attachment makes the security right binding between lender and borrower. Perfection (registration, notice, possession or control) makes it bind the administrator, a liquidator and competing creditors.', n: 'In England an unregistered charge is void against the liquidator and administrator if it is not filed within 21 days (section 859H Companies Act 2006).', ch: 29 },
    { ic: 'gear', t: 'Four dials set every insolvency regime', m: 'control · stay · cram · rank', d: 'Who runs the company, how long creditors are frozen, whether a plan can bind a dissenting class, and which claims jump ahead of the secured lender.', n: 'US Chapter 11 keeps management and stays secured lenders; English liquidation leaves fixed-charge holders free to enforce.', ch: 14 },
    { ic: 'users', t: 'One holder for the whole syndicate', m: 'trust or parallel debt', d: 'Common-law systems let a security trustee hold security for whoever the lenders are from time to time. Civil-law systems need a substitute: parallel debt, joint and several creditorship, or naming every lender.', n: 'Thai land mortgages still name each lender on the register, so every transfer means re-registration.', ch: 32 },
    { ic: 'percent', t: 'Withholding is a pricing term', m: 'net = gross × (1 − WHT)', d: 'A 20% withholding on 100 of interest leaves the lender 80. A gross-up raises the payment to 125 so that the lender still nets 100; treaty relief at 0% removes the cost altogether.', n: 'The Qualifying Lender definition decides who bears withholding: lenders outside it get no gross-up.', ch: 44 }
  ],
  flows: [
    { id: 'perfect', t: 'Is my security effective in insolvency?', why: 'Five questions every lender must answer before closing.', ch: [29, 30, 112], s: [
      { k: 'start', t: 'Identify the asset and its location', d: 'Land, shares, receivables, bank accounts, inventory, IP. The law of the place of the asset (lex situs) governs most property questions.', ch: 26 },
      { t: 'Create the right (attachment)', d: 'A written security agreement, value given, and rights in the asset. Board approval and corporate benefit for the grantor.', x: 'UCC 9-203: authenticated agreement + value + rights in the collateral.', ch: 29 },
      { k: 'dec', t: 'Is a public step required?', d: 'Registration, filing, notice to the debtor, possession or control.', y: 'Do it within the deadline (England 21 days; India 30 days)', n: 'Possession or control perfects instead (e.g. deposit account control)', ch: 30 },
      { t: 'Check priority against others', d: 'First to file or perfect usually wins; purchase-money and statutory liens can jump ahead.', x: 'UCC 9-322: first to file or perfect.', ch: 21 },
      { k: 'dec', t: 'Could it be clawed back?', d: 'Was the security given for old debt, close to insolvency, or to a connected person?', y: 'Restructure as new money or wait out the look-back', n: 'Security stands', ch: 22 },
      { t: 'Plan enforcement', d: 'Out-of-court sale, receiver, court auction or appropriation; check the moratorium.', ch: 36 }] },
    { id: 'rescue', t: 'Which rescue tool fits?', why: 'The English toolkit, chosen by what the company needs.', ch: [36, 37], s: [
      { k: 'start', t: 'Company in financial difficulty', d: 'Cash runway short; lenders and trade creditors pressing.', ch: 35 },
      { k: 'dec', t: 'Is it only a balance-sheet problem with the lenders?', d: 'Operations are viable; the debt is too large.', y: 'Scheme or restructuring plan', n: 'Administration (with a pre-pack sale if needed)', ch: 37 },
      { k: 'dec', t: 'Will every class vote in favour?', d: 'Scheme: majority in number and 75% in value in each class.', y: 'Scheme of arrangement (Part 26)', n: 'Restructuring plan with cross-class cram-down (Part 26A)', ch: 37 },
      { t: 'Prove Conditions A and B', d: 'No dissenting class worse off than in the relevant alternative, and one in-the-money class in favour.', x: 'Adler and Thames Water: the court still weighs fairness.', ch: 37 },
      { t: 'Seek recognition abroad', d: 'Chapter 15 in the US; Model Law recognition elsewhere.', ch: 38 }] },
    { id: 'wht', t: 'Will interest be paid gross?', why: 'Walk an interest payment from borrower to an offshore lender.', ch: [44, 95], s: [
      { k: 'start', t: 'Borrower pays interest to an offshore lender', d: 'Domestic law may tax the interest at source.', ch: 44 },
      { k: 'dec', t: 'Is there a domestic exemption?', d: 'Quoted Eurobond, portfolio interest, section 128F, qualifying debt securities.', y: 'Pay gross', n: 'Look at the treaty', ch: 44 },
      { k: 'dec', t: 'Does a treaty cut the rate?', d: 'Lender must be resident and beneficial owner, and pass the principal purpose test.', y: 'Apply (UK DTTP passport, US W-8BEN-E)', n: 'Withhold at the domestic rate', ch: 54 },
      { k: 'dec', t: 'Is the lender a Qualifying Lender?', d: 'The facility agreement defines who is entitled to a gross-up.', y: 'Borrower grosses up', n: 'Lender bears the withholding', ch: 95 },
      { t: 'Price it in', d: 'Withholding not grossed up is a direct cut to the lender\'s margin.', ch: 109 }] },
    { id: 'subline', t: 'How a subscription line gets repaid', why: 'The collateral is a promise by investors to pay in.', ch: [127, 129, 131], s: [
      { k: 'start', t: 'Fund draws the facility', d: 'Bridges capital calls so the fund can close deals quickly.', ch: 127 },
      { t: 'Borrowing base sets the limit', d: 'Advance rate × uncalled commitments of eligible investors.', x: '90% for rated institutions, 65% for designated investors (typical).', ch: 128 },
      { t: 'GP calls capital', d: 'Investors pay into a pledged collateral account.', ch: 129 },
      { k: 'dec', t: 'Did investors fund?', d: 'Investor defaults are rare but are the core risk.', y: 'Facility repaid from the account', n: 'Lender steps in to issue calls under its security', ch: 131 },
      { t: 'Enforce against defaulting investors', d: 'The LPA, investor letters and the security assignment decide the lender\'s rights.', ch: 131 }] }
  ],
  charts: [
    { id: 'wht', type: 'bar', ic: 'percent', t: 'Domestic withholding on interest to an offshore lender', why: 'Before treaty relief. The gap between countries is what treaty planning closes.', x: ['US', 'Korea', 'Japan', 'UK', 'Indonesia', 'India', 'China', 'Singapore', 'Malaysia', 'Thailand', 'Brazil', 'Australia', 'Turkey (non-bank)', 'Saudi Arabia', 'France', 'Germany', 'Netherlands', 'Hong Kong', 'UAE'], suf: '%', s: [{ n: 'Domestic rate', v: [30, 22, 20.42, 20, 20, 20, 16.7, 15, 15, 15, 15, 10, 10, 5, 0, 0, 0, 0, 0] }], src: 'From the primer, Lender Tax at a Glance (Volumes IIA to IID). China includes 6% VAT and surcharges; India excludes surcharge and cess.', ch: [44, 54, 68, 79] },
    { id: 'lookback', type: 'bar', ic: 'clock', t: 'Preference look-back for an unconnected creditor', why: 'How far back a liquidator can reach to unwind a payment or security.', x: ['US', 'Brazil', 'Thailand', 'England', 'Hong Kong', 'Australia', 'UAE', 'Singapore', 'India', 'Turkey', 'Saudi Arabia', 'France (suspect period, max)'], suf: ' months', s: [{ n: 'Months', v: [3, 3, 3, 6, 6, 6, 6, 12, 12, 12, 12, 18] }], src: 'From the primer, capstone matrices of Volumes IIA to IID', ch: [43, 53, 68, 79] },
    { id: 'thresh', type: 'bar', ic: 'users', t: 'Value needed in each class to approve a plan', why: 'Most regimes cluster at two-thirds or three-quarters of value.', x: ['US Chapter 11', 'France', 'Netherlands WHOA', 'India CoC', 'England scheme or plan', 'Germany StaRUG', 'Singapore scheme', 'Hong Kong scheme', 'Malaysia scheme'], suf: '%', s: [{ n: 'Value threshold', v: [66.7, 66.7, 66.7, 66, 75, 75, 75, 75, 75] }], src: 'From the primer, capstone matrices. US also needs more than half in number; England schemes need a majority in number.', ch: [43, 53, 68] },
    { id: 'recov', type: 'bar', ic: 'chart', t: 'English waterfall: who takes the first 100', why: 'A worked example: 100 of floating-charge assets, 30 of expenses and preferential claims, GBP 800,000 prescribed-part cap ignored for scale.', x: ['Expenses', 'Preferential (employees, HMRC)', 'Prescribed part (to unsecured)', 'Floating-charge lender'], s: [{ n: 'Share of 100', v: [15, 15, 14, 56] }], src: 'Illustrative, using the primer\'s English waterfall (prescribed part = 50% of the first 10,000 plus 20% of the rest, capped at GBP 800,000)', ch: [21, 38] },
    { id: 'stay', type: 'bar', ic: 'shield', t: 'Statutory stay or respite on filing (days, headline)', why: 'How long creditors are frozen before extensions.', x: ['Singapore (s 64)', 'Malaysia CVA', 'England Part A1', 'Indonesia PKPU (secured)', 'Brazil RJ', 'Saudi reorganisation', 'Netherlands WHOA (max)', 'Germany StaRUG (max)'], suf: ' days', s: [{ n: 'Days', v: [30, 28, 28, 90, 180, 180, 240, 240] }], src: 'From the primer. England: 20 business days shown as 28 calendar days. Maxima before extensions where marked.', ch: [37, 50, 52, 61, 62, 63, 72, 78] }
  ],
  cmp: [
    { t: 'Security perfection at a glance', ic: 'lock', why: 'Can one document cover all assets, and does a security agent work? More dots = easier for a lender.', cols: ['How it is perfected', 'All-asset security', 'Security agent or trustee', 'Out-of-court enforcement'], rows: [
      ['England', 'Companies House within 21 days', 3, 3, 3], ['New York', 'UCC-1 filing; control for accounts', 3, 3, 3], ['France', 'Registers; Dailly notice; account pledges', 1, 2, 2], ['Germany', 'Land register; security transfers by contract', 1, 2, 2],
      ['Netherlands', 'Notarial deed or registered undisclosed pledge', 2, 2, 3], ['Singapore', 'ACRA within 30 days', 3, 3, 3], ['India', 'CHG-1 within 30 days; CERSAI', 2, 3, 2], ['Brazil', 'Registry of deeds, asset by asset', 0, 2, 2],
      ['UAE onshore', 'Emirates Movable Collateral Registry', 1, 2, 1], ['Saudi Arabia', 'Unified Registry for Commercial Pledges', 2, 2, 1]], key: 'Dots: 0 = not available, 3 = straightforward.', ch: [43, 53, 68, 79] },
    { t: 'Rescue tools compared', ic: 'gear', why: 'More dots = stronger for that feature.', cols: ['Tool', 'Debtor keeps control', 'Binds secured lenders', 'Cross-class cram-down'], rows: [
      ['US Chapter 11', 'Plan with classes, DIP finance', 3, 3, 3], ['English restructuring plan', 'Part 26A', 3, 3, 3], ['English scheme', 'Part 26', 3, 3, 0], ['German StaRUG', 'Court-light plan', 3, 3, 3],
      ['Dutch WHOA', 'Public or closed', 3, 3, 3], ['Singapore scheme', 'With IRDA moratorium', 3, 3, 3], ['India CIRP', 'Resolution professional runs it', 0, 3, 1], ['Australia VA and DOCA', 'Administrator runs it', 0, 1, 0]], key: 'Dots: 0 = no, 3 = fully.', ch: [43, 53, 68] }
  ],
  mn: [
    { t: 'The four dials of an insolvency regime', items: [['C', 'Control', 'Debtor in possession or officeholder'], ['S', 'Stay', 'Who is frozen and for how long'], ['C', 'Cram-down', 'Can a dissenting class be bound?'], ['R', 'Rank', 'What jumps ahead of secured lenders']], hook: 'C-S-C-R: "Control, Stay, Cram, Rank" before you price a loan.', ch: 14 },
    { t: 'Perfection methods', items: [['R', 'Registration', 'Companies House, UCC-1, land register'], ['N', 'Notice', 'Tell the debtor of an assignment'], ['P', 'Possession', 'Pledge by delivery'], ['C', 'Control', 'Account control agreement, financial collateral']], hook: '"Really Need Proper Control": the four ways a right becomes public.', ch: 29 },
    { t: 'Attachment under UCC 9-203', items: [['V', 'Value', 'The lender has given value'], ['R', 'Rights', 'The debtor has rights in the collateral'], ['A', 'Agreement', 'An authenticated security agreement']], hook: '"VRA": value, rights, agreement, and the lien attaches.', ch: 30 }
  ],
  fx: [
    { t: 'Withholding gross-up', eq: [['G', 'Grossed-up payment'], ['='], ['I', 'Interest due'], ['÷'], ['(1 − w)', 'One minus the withholding rate']], ex: 'At 20%: 100 ÷ 0.8 = 125; the lender nets 100 after 25 is withheld.', ch: 95 },
    { t: 'English prescribed part', eq: [['PP', 'Ring-fenced for unsecured creditors'], ['='], ['50% × first 10,000', ''], ['+'], ['20% × remainder', 'Of net floating-charge realisations'], ['≤ GBP 800,000', 'Cap since April 2020']], ex: 'Floating-charge realisations of 1,000,000: 5,000 + 198,000 = 203,000 for unsecured creditors.', ch: 21 },
    { t: 'Borrowing base', eq: [['BB', 'Availability'], ['='], ['Σ advance rate × uncalled capital', 'Per eligible investor'], ['−'], ['exclusions', 'Concentration limits and excluded investors']], ex: '90% × 400m (included) + 65% × 200m (designated) = 490m.', ch: 128 }
  ],
  take: [
    { ic: 'lock', q: 'What does perfection do that attachment does not?', a: 'It makes the security bind third parties: the administrator, a liquidator and competing creditors.', ch: 29 },
    { ic: 'clock', q: 'What happens to an English charge not registered within 21 days?', a: 'It is void against a liquidator, administrator and creditors (section 859H); the debt stays, unsecured.', ch: 35 },
    { ic: 'users', q: 'Why do civil-law deals use parallel debt?', a: 'Without the trust, the security agent needs its own claim; parallel debt creates one equal to the lenders\' claims.', ch: 32 },
    { ic: 'shield', q: 'Does an English liquidation stop a fixed-charge holder enforcing?', a: 'No. Administration does; liquidation does not.', ch: 38 },
    { ic: 'gear', q: 'What is cross-class cram-down?', a: 'A court confirms a plan over the objection of a whole class, if statutory protections are met.', ch: 18 },
    { ic: 'scale', q: 'What is the absolute priority rule?', a: 'A dissenting class must be paid in full before any junior class receives anything (US section 1129(b)).', ch: 40 },
    { ic: 'percent', q: 'What does the gross-up clause do?', a: 'Increases the borrower\'s payment so a Qualifying Lender receives what it would have without withholding.', ch: 95 },
    { ic: 'globe', q: 'What is the Gibbs rule?', a: 'An English-law debt can be discharged only under English law, not by a foreign insolvency.', ch: 38 },
    { ic: 'bank', q: 'What does a US DIP lender get?', a: 'Super-priority and, if existing lienholders are adequately protected, a priming lien (section 364).', ch: 40 },
    { ic: 'flag', q: 'What is India\'s IBC entry threshold?', a: 'A default of Rs 1 crore.', ch: 67 },
    { ic: 'coin', q: 'What is the collateral for a subscription line?', a: 'The fund\'s right to call uncalled capital from investors, and the account into which it is paid.', ch: 127 }
  ],
  tlt: 'Statutes and cases that shaped lending law',
  tl: [
    { y: '1897', t: 'Salomon v Salomon', d: 'The company is a separate person from its shareholders.', ch: 7 },
    { y: '1968', t: 'Quistclose', d: 'Money lent for a purpose is held on trust if the purpose fails.', ch: 32 },
    { y: '1978', t: 'US Bankruptcy Code', d: 'Chapter 11 and the automatic stay.', ch: 39 },
    { y: '1986', t: 'Insolvency Act 1986', d: 'Administration, CVAs and the modern English framework.', ch: 35 },
    { y: '2005', t: 'Spectrum Plus', d: 'A charge over book debts is floating unless the lender controls the proceeds.', ch: 30 },
    { y: '2015', t: 'Recast EU Insolvency Regulation', d: 'COMI decides where main proceedings open.', ch: 45 },
    { y: '2016', t: 'India\'s IBC', d: 'Creditor-in-control resolution replaces debtor-friendly regimes.', ch: 67 },
    { y: '2019', t: 'EU Restructuring Directive', d: 'Preventive frameworks with cross-class cram-down.', ch: 46 },
    { y: '2020', t: 'CIGA and the restructuring plan', d: 'English Part 26A cram-down and the Part A1 moratorium.', ch: 37 },
    { y: '2021', t: 'StaRUG and WHOA', d: 'German and Dutch court-light restructuring plans.', ch: 50 },
    { y: '2024', t: 'Harrington v Purdue Pharma', d: 'No non-consensual third-party releases in Chapter 11.', ch: 40 },
    { y: '2026', t: 'Harmonisation Directive', d: 'EU-wide filing duty and pre-pack rules.', ch: 46 }
  ],
  jar: [],
  dd: []
};
VIS.dd.push(
{
  id: 'law', t: 'Legal foundations: how law works', short: 'Foundations', ic: 'book', img: 'dd-law.webp', col: 1,
  tag: 'The first-year law course in one page: sources, courts, reasoning and the divisions of law.',
  why: 'Every lending decision rests on three legal questions: is the claim valid, can it be enforced against assets, and who ranks ahead. Before any country or document, learn how a legal system answers them.',
  ch: [1, 2, 3, 26],
  stats: [
    ['Questions under every loan', '3', 'Validity, enforcement, competition; from the primer, Chapter 0.1'],
    ['Jurisdictions compared', '21', 'England, the US and New York, the EU and 17 national systems'],
    ['Legal families', '3', 'Common law, civil law and Islamic law (Chapter I.1)'],
    ['Building blocks shared by every system', '4', 'Persons, things, obligations and remedies'],
    ['English limitation period, simple contract', '6 years', '12 years for a deed (Chapter 0.4)'],
    ['New York statutory interest', '9%', 'On judgments and contract damages (Chapter IIA.9)']
  ],
  ex: { t: 'Wall or furniture?', sc: [
    { k: 'vs', t: 'What a loan agreement can and cannot change',
      a: { t: 'Furniture (contract can rearrange)', items: ['Interest rate and margin', 'Covenants and Events of Default', 'Governing law and jurisdiction', 'Who can transfer and how'] },
      b: { t: 'Load-bearing walls (mandatory law)', items: ['Registration deadlines for security', 'Insolvency stays and priorities', 'Usury and public-policy limits', 'Avoidance of preferences'] },
      cap: 'Contract freedom is wide inside the room.', cap2: 'Most expensive mistakes treat a wall as if it were furniture.' },
    { k: 'list', t: 'The four great divisions', items: [
      ['scale', 'Public law (state, tax, regulation) versus private law (contract, property, trusts)'],
      ['shield', 'Civil liability versus criminal liability'],
      ['book', 'Substantive rules versus procedural rules (how you get to court)'],
      ['globe', 'Domestic law versus private international law (which law and which court)']] },
    { k: 'eq', t: 'Hohfeld\'s vocabulary, applied to a loan', parts: [
      ['Right ↔ duty', 'The lender\'s right to be repaid matches the borrower\'s duty to pay'],
      ['Power ↔ liability', 'The lender\'s power to accelerate exposes the borrower to that change'],
      ['Privilege ↔ no-right', 'The borrower may prepay; the lender cannot object'],
      ['Immunity ↔ disability', 'A sovereign borrower\'s immunity disables enforcement unless waived']] }
  ] },
  basics: [
    { h: 'What makes a rule legal', ic: 'scale', b: ['A court in that jurisdiction will apply it and the state will enforce the result.', 'LMA, LSTA, APLMA and ISDA forms are contracts, not law; they bind only the parties who sign.', 'Basel standards bind only once a jurisdiction enacts them.'] },
    { h: 'Sources of law', ic: 'layers', b: ['Constitution, statute, delegated legislation, case law and custom.', 'Common law: precedent binds lower courts (stare decisis).', 'Civil law: codes are primary; case law guides but does not formally bind.'] },
    { h: 'Legal families', ic: 'globe', b: ['Common law: England, the US, Hong Kong, Singapore, Malaysia, India, Australia, DIFC and ADGM.', 'Civil law: France, Germany, the Netherlands, Brazil, Turkey, Indonesia, Thailand, Japan, Korea, China, UAE onshore.', 'Sharia-based: Saudi Arabia, with codified civil transactions law since 2023.'] },
    { h: 'Choosing law and court', ic: 'flag', b: ['Rome I lets parties choose the law of a contract, subject to overriding mandatory rules.', 'Property rights follow the law of the place of the asset (lex situs).', 'Insolvency follows the place of proceedings (lex concursus), usually the COMI.'] }
  ],
  chain: { t: 'Every stage of a loan maps to an area of law', why: 'Select a stage to see which body of law governs it.', n: [
    { ic: 'users', t: 'Formation', b: ['Contract law: offer, acceptance, consideration, intention, certainty.', 'Company law: capacity, authority, corporate benefit.'] },
    { ic: 'lock', t: 'Security', b: ['Property law: what can be charged and how.', 'Registration statutes: Companies Act, UCC Article 9, land registers.'] },
    { ic: 'coin', t: 'Life of the loan', b: ['Contract: covenants, information undertakings, transfers.', 'Regulation: licensing, sanctions, capital.'] },
    { ic: 'warn', t: 'Default and enforcement', b: ['Contract remedies: acceleration, debt claims.', 'Civil procedure: judgment, execution, recognition abroad.'] },
    { ic: 'shield', t: 'Insolvency', b: ['Mandatory collective rules override the contract.', 'Private international law decides which country\'s insolvency applies.'] }] },
  drivers: [
    ['Common-law governing law and courts', 'up', 'Predictable precedent and strong contract enforcement (English or New York law).'],
    ['Mandatory local law', 'down', 'Registration, insolvency and public-policy rules apply whatever the contract says.'],
    ['Civil-law asset location', 'both', 'Security over local assets must follow local formalities, often notarial.'],
    ['Sovereign immunity', 'down', 'Needs an express waiver of immunity from suit and from execution.'],
    ['Arbitration and treaty enforcement', 'up', 'New York Convention awards enforce in about 170 states.']
  ],
  charts: [
    { id: 'law-fam', type: 'bar', ic: 'globe', t: 'Jurisdictions in the primer by legal family', why: 'Most of the primer\'s borrowers sit in civil-law systems, even when the loan is under English or New York law.', x: ['Common law', 'Civil law', 'Sharia-based'], s: [{ n: 'Jurisdictions', v: [9, 11, 1] }], src: 'From the primer, Chapter I.1 (DIFC and ADGM counted with the UAE under civil law onshore)', ch: [26] }
  ],
  flows: [
    { id: 'law-q', t: 'Classifying a legal question', why: 'Classification decides which rules, which court and which remedy.', ch: [1, 26], s: [
      { k: 'start', t: 'A lender asks: can I enforce?', d: 'Start by naming the question precisely.' },
      { k: 'dec', t: 'Is it about the promise or the asset?', d: 'Contract (in personam) or property (in rem).', y: 'Promise: governing law of the contract', n: 'Asset: law of where the asset is' },
      { k: 'dec', t: 'Is the borrower in insolvency?', d: 'Collective rules displace individual enforcement.', y: 'Apply the law of the proceedings', n: 'Ordinary enforcement and civil procedure' },
      { t: 'Check overriding mandatory rules', d: 'Sanctions, exchange control, usury, registration.' }] }
  ],
  cmp: [
    { t: 'Common law versus civil law for lenders', ic: 'scale', why: 'More dots = more of that feature.', cols: ['System', 'Trust recognised', 'Floating or all-asset security', 'Self-help enforcement'], rows: [
      ['Common law', 'England, NY, HK, Singapore', 3, 3, 3], ['Civil law (Europe)', 'France, Germany, Netherlands', 0, 1, 2], ['Civil law (emerging)', 'Brazil, Turkey, Thailand', 0, 1, 1], ['Sharia-based', 'Saudi Arabia', 0, 2, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [26] }
  ],
  desk: [
    { h: 'First questions on any cross-border deal', ic: 'target', b: ['Which law governs the loan, each guarantee and each security document?', 'Where are the assets, and what does that law require?', 'Where would insolvency open, and what would it override?'] },
    { h: 'Legal opinions', ic: 'book', b: ['Capacity and authority opinion from borrower\'s counsel.', 'Enforceability opinion from lender\'s counsel in each relevant jurisdiction.', 'Qualifications on insolvency, equitable remedies and public policy are standard.'] }
  ],
  jar: [
    ['Stare decisis', 'Lower courts follow higher courts\' decisions', 'Common law method'], ['Ratio decidendi', 'The legal principle necessary to the decision', 'The binding part of a case'], ['Obiter dictum', 'A remark not necessary to the decision', 'Persuasive only'],
    ['Lex situs', 'The law of where an asset is located', 'Governs land and most security'], ['Lex concursus', 'The law of the insolvency proceedings', 'Governs ranking and stays'], ['Rome I', 'EU regulation on the law applicable to contracts', 'Lets parties choose the law'],
    ['Overriding mandatory rule', 'A rule applied whatever law the parties choose', 'Sanctions, exchange control'], ['In personam', 'A right against a person', 'A debt claim'], ['In rem', 'A right in a thing, good against the world', 'A mortgage'],
    ['Hard law', 'Rules courts apply and the state enforces', 'Statutes, case law'], ['Soft law', 'Guidance that influences but does not bind', 'INSOL principles'], ['Comity', 'Courts\' respect for foreign proceedings and judgments', 'Basis for recognition']
  ],
  take: ['Three questions sit under every loan: validity, enforcement, competition.', 'Market forms are contracts, not law; mandatory rules override them.', 'The contract follows its chosen law; property follows its location; insolvency follows the proceedings.', 'Common-law systems have trusts and floating charges; most civil-law systems do not.', 'Classify the question before you answer it.'],
  quiz: [
    { q: 'Which law usually governs whether a mortgage over German land is valid?', o: ['German law, as the law of the place of the land', 'The law chosen in the facility agreement', 'EU law', 'The lender\'s home law'], a: 0, w: 'Property rights follow lex situs. The facility agreement can be English-law, but the land charge must satisfy German law.' },
    { q: 'Is the LMA facility agreement form a source of law?', o: ['No, it is a contract that binds only its parties', 'Yes, it is soft law binding on banks', 'Yes, in England only', 'Only after court approval'], a: 0, w: 'Trade body forms become binding only because parties sign them, and mandatory law can override them.' },
    { q: 'What is the ratio decidendi of a case?', o: ['The principle necessary to the decision', 'Any remark by the judge', 'The facts', 'The dissenting judgment'], a: 0, w: 'Only the ratio binds later courts; obiter dicta are persuasive.' },
    { q: 'Which jurisdiction in the primer is Sharia-based?', o: ['Saudi Arabia', 'Turkey', 'Indonesia', 'Malaysia'], a: 0, w: 'Saudi Arabia applies Sharia, now partly codified in the 2023 Civil Transactions Law. Turkey and Indonesia are civil-law; Malaysia is common law.' }
  ]
},
{
  id: 'contract', t: 'Contract, companies and guarantees', short: 'Contract', ic: 'users', img: 'dd-contract.webp', col: 2,
  tag: 'Is the promise binding, did the company validly make it, and who else stands behind it?',
  why: 'A loan is first a contract. If it was not validly formed, or the borrower or guarantor lacked capacity or authority, no amount of security will save it.',
  ch: [4, 7, 8, 9],
  stats: [
    ['Elements of an English contract', '5', 'Offer, acceptance, consideration, intention, certainty'],
    ['Limitation for a deed', '12 years', 'Six for a simple contract (Chapter 0.4)'],
    ['NY criminal usury rate', '25%', 'Civil usury 16%; loans of USD 2.5m or more exempt from civil usury'],
    ['Penalty rule leading case', '2015', 'Cavendish v Makdessi (UK Supreme Court)'],
    ['Guarantee formality', 'Writing', 'Statute of Frauds 1677, section 4 (England)'],
    ['Thai interest cap, non-bank lenders', '15%', 'From the primer, Chapter IID.1']
  ],
  ex: { t: 'Debt claim versus damages claim', sc: [
    { k: 'vs', t: 'Why lenders sue for debt', a: { t: 'Debt claim', items: ['Sum due under the contract', 'No need to prove loss', 'No duty to mitigate', 'Summary judgment is common'] }, b: { t: 'Damages claim', items: ['Compensation for loss caused by breach', 'Loss must be proved', 'Duty to mitigate', 'Remoteness limits recovery'] }, cap: 'Repayment and interest are drafted as debts.', cap2: 'Default interest must be a genuine commercial interest, not a penalty.' },
    { k: 'list', t: 'Company law checks before signing', items: [['key', 'Capacity: can the company do this under its constitution and law?'], ['users', 'Authority: did the right people approve and sign?'], ['coin', 'Corporate benefit: does a guarantor benefit from guaranteeing the group?'], ['warn', 'Financial assistance: public companies still restricted in England']] },
    { k: 'eq', t: 'How a guarantee works', parts: [['Guarantee', 'Secondary: the guarantor pays if the borrower does not'], ['+ indemnity', 'Primary: survives if the guaranteed debt is void'], ['+ principal debtor clause', 'Treats the guarantor as a primary obligor'], ['− release risk', 'Amendments can discharge a guarantor unless the clause preserves liability']] }
  ] },
  basics: [
    { h: 'Forming the contract', ic: 'book', b: ['Offer and acceptance; consideration (or a deed); intention to create legal relations; certainty of terms.', 'A term sheet marked "indicative" or "subject to contract" is usually not binding.', 'Commitment letters can bind if the terms are certain.'] },
    { h: 'Terms and their effect', ic: 'layers', b: ['Conditions, warranties and innominate terms decide the right to terminate.', 'Facility agreements avoid that classification by listing Events of Default.', 'Representations repeated on each utilisation can create fresh defaults.'] },
    { h: 'Capacity and authority', ic: 'key', b: ['English companies have unlimited objects unless restricted (Companies Act 2006, section 31).', 'Section 40 protects third parties dealing in good faith with directors.', 'Civil-law systems often require registered signatories and notarisation.'] },
    { h: 'Guarantees and agency', ic: 'users', b: ['Guarantees must be in writing in England and New York.', 'An agent binds a principal within actual or apparent authority.', 'A power of attorney given as security is irrevocable (Powers of Attorney Act 1971, section 4).'] }
  ],
  chain: { t: 'From term sheet to signed facility', why: 'Select a step.', n: [
    { ic: 'book', t: 'Term sheet', b: ['Usually non-binding except confidentiality, costs and exclusivity.'] },
    { ic: 'target', t: 'Commitment papers', b: ['Commitment letter, fee letter and term sheet; certain funds in acquisitions.'] },
    { ic: 'users', t: 'Board approvals', b: ['Minutes, corporate benefit analysis, shareholder approvals where needed.'] },
    { ic: 'key', t: 'Signing', b: ['Execution blocks and deeds; electronic signatures accepted in most systems.'] },
    { ic: 'target', t: 'Conditions precedent', b: ['Constitutional documents, opinions, KYC and security before first drawing.'] }] },
  drivers: [
    ['Clear Events of Default', 'up', 'Contractual triggers avoid arguing whether a breach is repudiatory.'],
    ['Penalty rule', 'down', 'A default rate out of all proportion to the lender\'s legitimate interest is unenforceable.'],
    ['Usury and interest caps', 'down', 'NY, Thailand and Saudi Arabia limit or refuse interest.'],
    ['Missing corporate benefit', 'down', 'Upstream guarantees can be set aside or limited.'],
    ['Guarantee preservation clauses', 'up', 'Keep the guarantor liable through amendments and time given to the borrower.']
  ],
  charts: [
    { id: 'con-lim', type: 'bar', ic: 'clock', t: 'Limitation periods for a debt claim', why: 'How long a lender has to sue.', x: ['England, simple contract', 'England, deed', 'New York contract'], suf: ' years', s: [{ n: 'Years', v: [6, 12, 6] }], src: 'From the primer, Chapters 0.4 and IIA.8', ch: [4, 42] }
  ],
  flows: [
    { id: 'con-gtee', t: 'Will the upstream guarantee hold?', why: 'Group guarantees fail on company law, not contract law.', ch: [7, 8], s: [
      { k: 'start', t: 'Subsidiary guarantees parent\'s loan', d: 'An upstream or cross-stream guarantee.' },
      { k: 'dec', t: 'Is there corporate benefit?', d: 'Does the guarantor benefit from the group financing?', y: 'Record it in board minutes', n: 'Limit the guarantee (guarantee limitation language)' },
      { k: 'dec', t: 'Financial assistance or capital maintenance issue?', d: 'Germany, France and the Netherlands limit upstream support.', y: 'Use limitation language and whitewash procedures', n: 'Proceed' },
      { t: 'Obtain capacity and authority opinions', d: 'From local counsel in the guarantor\'s jurisdiction.' }] }
  ],
  cmp: [
    { t: 'Interest restrictions', ic: 'percent', why: 'More dots = more restrictive.', cols: ['Jurisdiction', 'Rule', 'Restrictiveness'], rows: [['England', 'No cap; penalty rule for default interest', 1], ['New York', '16% civil, 25% criminal usury', 2], ['Thailand', '15% for non-financial lenders', 2], ['Turkey', 'Compounding only at 3-month-plus periods', 1], ['Saudi Arabia', 'Interest not enforced by courts', 3]], key: 'Dots: 0 = none, 3 = high.', ch: [9, 69, 77] }
  ],
  desk: [
    { h: 'Signing checklist', ic: 'target', b: ['Constitutional documents and board minutes for every obligor.', 'Corporate benefit and guarantee limitations by jurisdiction.', 'Process agent appointment and submission to jurisdiction.'] },
    { h: 'Default interest', ic: 'percent', b: ['Typically 1% to 2% over the contractual rate.', 'Justified as compensation for increased credit risk, which survives the penalty test.'] }
  ],
  jar: [
    ['Consideration', 'Something of value given in return for a promise', 'Not needed for a deed'], ['Deed', 'A formal document binding without consideration', '12-year limitation'], ['Privity', 'Only parties can enforce a contract', 'Contracts (Rights of Third Parties) Act 1999'],
    ['Misrepresentation', 'A false statement of fact inducing the contract', 'Non-reliance clauses limit it'], ['MAC clause', 'Material adverse change trigger', 'Hard to invoke in practice'], ['Penalty', 'A clause out of proportion to a legitimate interest', 'Cavendish v Makdessi'],
    ['Ultra vires', 'Beyond the company\'s capacity', 'Largely abolished in England'], ['Corporate benefit', 'The commercial benefit to a company from a transaction', 'Key for guarantees'], ['Financial assistance', 'A company helping finance purchase of its own shares', 'Restricted for public companies'],
    ['Apparent authority', 'Authority a principal represents an agent has', 'Binds the principal'], ['Principal debtor clause', 'Makes a guarantor liable as a primary obligor', 'Avoids release defences'], ['Usury', 'Charging interest above a legal limit', 'NY 16% civil']
  ],
  take: ['A lender sues for debt, not damages: no loss to prove, no duty to mitigate.', 'Events of Default replace arguments about repudiatory breach.', 'Capacity, authority and corporate benefit are checked for every obligor.', 'Guarantees need writing and preservation clauses.', 'Interest caps and usury rules are mandatory local law.'],
  quiz: [
    { q: 'Why do lenders sue for a debt rather than damages?', o: ['No need to prove loss or mitigate', 'Damages are always higher', 'Debt claims ignore the contract', 'Courts prefer damages'], a: 0, w: 'A debt is a sum due under the contract. Damages require proof of loss and are subject to mitigation and remoteness.' },
    { q: 'Which case set the modern English penalty test?', o: ['Cavendish v Makdessi (2015)', 'Salomon v Salomon', 'Spectrum Plus', 'Quistclose'], a: 0, w: 'The test asks whether the clause protects a legitimate interest and is not out of all proportion to it.' },
    { q: 'Which clause stops a guarantor being released by later amendments?', o: ['A guarantee preservation (non-release) clause', 'A gross-up clause', 'A MAC clause', 'A negative pledge'], a: 0, w: 'Without it, giving the borrower time or varying the loan can discharge a guarantor.' },
    { q: 'Above what loan size does New York civil usury stop applying?', o: ['USD 2.5 million', 'USD 250,000', 'USD 10 million', 'It always applies'], a: 0, w: 'Loans of USD 2.5 million or more are exempt from civil usury; criminal usury (25%) still applies below that amount.' }
  ]
},
{
  id: 'security', t: 'Property and security: what a lender can take', short: 'Security', ic: 'lock', img: 'dd-security.webp', col: 3,
  tag: 'In rem beats in personam: security turns a promise into a claim on assets.',
  why: 'When the borrower is insolvent, unsecured creditors share what is left. A properly created and perfected security interest takes the asset out of that pool. This is the core of the primer.',
  ch: [5, 28, 29, 30, 31],
  stats: [
    ['English registration deadline', '21 days', 'Section 859A Companies Act 2006'],
    ['Singapore and India deadline', '30 days', 'ACRA; Form CHG-1 (India, plus 60 days on fee)'],
    ['Prescribed part cap', 'GBP 800,000', 'Taken from floating-charge recoveries for unsecured creditors'],
    ['Late floating charge look-back', '12 months', 'Two years for connected persons (section 245 IA 1986)'],
    ['UCC financing statement life', '5 years', 'Continuation within six months before lapse'],
    ['Types of consensual security (English law)', '4', 'Mortgage, charge, pledge, contractual lien']
  ],
  ex: { t: 'Fixed versus floating', sc: [
    { k: 'vs', t: 'Control decides the label', a: { t: 'Fixed charge', items: ['Lender controls the asset or its proceeds', 'Borrower cannot dispose without consent', 'Paid ahead of preferential creditors', 'Not subject to the prescribed part'] }, b: { t: 'Floating charge', items: ['Borrower deals with assets in the ordinary course', 'Crystallises on default or insolvency', 'Behind expenses and preferential creditors', 'Prescribed part comes out of it'] }, cap: 'Spectrum Plus (2005): a charge over book debts is floating unless the lender controls the proceeds.', cap2: 'Calling it fixed does not make it fixed.' },
    { k: 'list', t: 'Four kinds of consensual security in English law', items: [['building', 'Mortgage: transfer of title with a right to redeem'], ['lock', 'Charge: an encumbrance without transfer of title'], ['hand', 'Pledge: possession of goods or documents of title'], ['key', 'Contractual lien: right to retain goods already held']] },
    { k: 'eq', t: 'From promise to priority', parts: [['Attachment', 'Agreement + value + rights in the asset'], ['+ perfection', 'Registration, notice, possession or control'], ['+ priority', 'First to file or perfect, subject to statute'], ['= recovery', 'What survives insolvency and claw-back']] }
  ] },
  basics: [
    { h: 'Rights in rem', ic: 'shield', b: ['A property right binds the world, including a liquidator.', 'Tracing follows value into substitute assets.', 'Subrogation and marshalling move rights between creditors.'] },
    { h: 'Quasi-security', ic: 'swap', b: ['Retention of title, finance leases, sale and repurchase, factoring.', 'English law looks at form; the US and Australia look at substance (functional approach).', 'Under UCC Article 9 and the PPSA, a title-retention sale is a security interest.'] },
    { h: 'Assets and methods', ic: 'layers', b: ['Land: registered charge at the Land Registry.', 'Shares: legal mortgage or equitable charge with signed transfers.', 'Receivables: assignment, with notice for priority (Dearle v Hall).', 'Accounts: control agreements in New York; charges or pledges elsewhere.'] },
    { h: 'The New York floating lien', ic: 'link', b: ['UCC Article 9 lets one security agreement cover all present and future assets.', 'A UCC-1 financing statement filed in the debtor\'s state of organisation perfects most collateral.', 'Deposit accounts need control; certificated securities perfect best by control.'] }
  ],
  chain: { t: 'Taking security over a typical company', why: 'Select an asset class to see how it is charged and perfected.', n: [
    { ic: 'building', t: 'Real estate', b: ['Mortgage or charge by deed.', 'Registered at the land registry; NY mortgage recording tax about 2.8% in New York City.'] },
    { ic: 'pie', t: 'Shares', b: ['Share charge with undated transfer forms and resignation letters.', 'In civil law, a notarised share pledge (Germany, Netherlands).'] },
    { ic: 'coin', t: 'Receivables', b: ['Assignment by way of security.', 'Notice to debtors gives priority and stops set-off building up.'] },
    { ic: 'bank', t: 'Bank accounts', b: ['Account charge; blocked or springing control.', 'US: deposit account control agreement (DACA).'] },
    { ic: 'gear', t: 'Inventory and equipment', b: ['Floating charge in England; security transfer in Germany; fidusia in Indonesia.'] }] },
  drivers: [
    ['Timely registration', 'up', 'Missing the 21-day window makes an English charge void against the officeholder.'],
    ['Real control over proceeds', 'up', 'Turns a floating charge into a fixed one and moves it up the waterfall.'],
    ['Preferential and prescribed-part claims', 'down', 'Come out of floating-charge recoveries before the lender.'],
    ['Purchase-money and statutory liens', 'down', 'Can rank ahead of an earlier general lien.'],
    ['Security for old debt near insolvency', 'down', 'Exposed to preference and late floating charge rules.']
  ],
  charts: [
    { id: 'sec-dead', type: 'bar', ic: 'clock', t: 'Deadline to register company security', why: 'Miss it and the security is void against the officeholder.', x: ['England', 'Hong Kong', 'Singapore', 'Malaysia', 'India'], suf: ' days', s: [{ n: 'Days', v: [21, 30, 30, 30, 30] }], src: 'From the primer. Hong Kong: one month; India: plus 60 days on payment of additional fees', ch: [35, 55, 60, 62, 66] }
  ],
  flows: [
    { id: 'sec-fixed', t: 'Is my book-debt charge fixed?', why: 'The Spectrum Plus test.', ch: [30], s: [
      { k: 'start', t: 'Charge over receivables described as fixed', d: 'Labels do not decide.' },
      { k: 'dec', t: 'Must proceeds go into a blocked account?', d: 'The borrower cannot withdraw without the lender\'s consent.', y: 'Likely fixed', n: 'Floating, whatever it is called' },
      { k: 'dec', t: 'Is the block operated in practice?', d: 'Courts look at what actually happens.', y: 'Fixed charge holds', n: 'Recharacterised as floating' }] }
  ],
  cmp: [
    { t: 'Security interests by asset', ic: 'layers', why: 'More dots = easier to take and enforce.', cols: ['Asset', 'Typical security', 'Ease of perfection', 'Enforcement speed'], rows: [['Shares', 'Charge or pledge', 3, 3], ['Bank accounts', 'Charge with control', 3, 3], ['Receivables', 'Assignment with notice', 2, 2], ['Land', 'Registered mortgage', 2, 1], ['Inventory', 'Floating charge or transfer', 1, 1]], key: 'Dots: 0 = hard, 3 = easy.', ch: [29, 30] }
  ],
  desk: [
    { h: 'Closing a security package', ic: 'target', b: ['Asset-by-asset matrix: law, method, registration, cost, timing.', 'Register within the deadline and diarise continuation dates.', 'Obtain perfection opinions in each jurisdiction.'] },
    { h: 'Share pledge enforcement', ic: 'pie', b: ['Fastest route to control: sell or appropriate the holding company shares.', 'Selecta (Netherlands) and the New York UCC sale show the technique.'] }
  ],
  jar: [
    ['Attachment', 'Creation of the security right between the parties', 'UCC 9-203'], ['Perfection', 'Making security effective against third parties', 'Filing, control, possession'], ['Crystallisation', 'Floating charge fixing on specific assets', 'On default or insolvency'],
    ['Negative pledge', 'Promise not to grant security to others', 'Contractual only'], ['Equity of redemption', 'The borrower\'s right to recover the asset on repayment', 'Mortgage concept'], ['Retention of title', 'Seller keeps title until paid', 'Romalpa clause'],
    ['Tracing', 'Following value into substitute assets', 'Equitable remedy'], ['Marshalling', 'Making a creditor with two funds use the one a junior cannot', 'Equitable doctrine'], ['Subrogation', 'Stepping into another creditor\'s rights after paying', 'Guarantors paying lenders'],
    ['UCC-1', 'US financing statement filed to perfect', 'State of organisation'], ['DACA', 'Deposit account control agreement', 'Perfects over US accounts'], ['PMSI', 'Purchase-money security interest', 'Can prime an earlier lien']
  ],
  take: ['Security takes an asset out of the common pool.', 'Attach, perfect, then check priority and claw-back.', 'Control decides whether a charge is fixed or floating.', 'Register within the deadline: 21 days in England, 30 in Singapore and India.', 'New York\'s floating lien covers all assets through one agreement and one filing.'],
  quiz: [
    { q: 'What makes a charge over book debts fixed rather than floating?', o: ['Lender control over the proceeds', 'Calling it fixed', 'Registering it', 'Taking it by deed'], a: 0, w: 'Spectrum Plus: without control over the proceeds, the charge is floating whatever its label.' },
    { q: 'Within how many days must an English company charge be registered?', o: ['21 days', '30 days', '14 days', '60 days'], a: 0, w: 'Section 859A Companies Act 2006; late or no registration makes it void against officeholders and creditors.' },
    { q: 'How is security over a US deposit account best perfected?', o: ['Control, usually through a DACA', 'Filing a UCC-1 only', 'Notice to the borrower', 'Registration with the SEC'], a: 0, w: 'Under Article 9, deposit accounts as original collateral can be perfected only by control.' },
    { q: 'Which creditors are paid from floating-charge assets before the floating-charge lender in England?', o: ['Expenses, preferential creditors and the prescribed part', 'Shareholders', 'Only HMRC', 'No one'], a: 0, w: 'Fixed-charge assets go to the fixed chargee first; floating-charge realisations bear expenses, preferential claims and the prescribed part.' }
  ]
}
);
VIS.dd.push(
{
  id: 'trusts', t: 'Trusts, set-off and netting', short: 'Trusts', ic: 'umbrella', img: 'dd-trusts.webp', col: 4,
  tag: 'How syndicates hold one security package, and how mutual debts shrink exposure.',
  why: 'A syndicate changes every week as loans trade. A security trustee holds the package for whoever the lenders are. Civil-law systems without the trust use parallel debt. Set-off and close-out netting then cut exposure before any security is enforced.',
  ch: [6, 32, 33],
  stats: [
    ['Quistclose decided', '1968', 'House of Lords; reported as [1970] AC 567'],
    ['Insolvency set-off in England', 'Mandatory', 'Rule 14.25 (liquidation), rule 14.24 (administration)'],
    ['Financial collateral rules', '2003', 'UK Financial Collateral Arrangements Regulations'],
    ['Netting opinions coverage', '50+', 'ISDA commissions opinions for over 50 jurisdictions'],
    ['Parallel debt users', 'Civil law', 'Germany, Netherlands, Indonesia, Turkey, others'],
    ['Agent removal threshold, LMA', 'Majority Lenders', '66⅔% of commitments in the LMA forms']
  ],
  ex: { t: 'Why a security trustee', sc: [
    { k: 'vs', t: 'Two ways to hold security for a syndicate', a: { t: 'Security trustee (common law)', items: ['One holder of the whole package', 'Lenders are beneficiaries', 'Transfers need no re-taking of security', 'Trust assets are outside the trustee\'s insolvency'] }, b: { t: 'Parallel debt (civil law)', items: ['Borrower owes the agent a debt equal to all lender debts', 'Security secures the agent\'s own claim', 'Payment of one reduces the other', 'Upheld in the Netherlands and Germany'] }, cap: 'Common law: hold the security on trust.', cap2: 'Civil law: create a creditor who can hold it.' },
    { k: 'eq', t: 'Close-out netting in numbers', parts: [['Gross owed to bank', '100 on swap A'], ['Gross owed by bank', '70 on swap B'], ['Net on close-out', 'One sum of 30 to the bank'], ['Without netting', 'Bank pays 70 and proves for 100 as unsecured']] },
    { k: 'list', t: 'Four trust tools in finance', items: [['umbrella', 'Security trust for syndicates and bondholders'], ['lock', 'Quistclose trust: money lent for a stated purpose'], ['building', 'Orphan SPV held on charitable or purpose trust for bankruptcy remoteness'], ['coin', 'Collection account trusts for receivables']] }
  ] },
  basics: [
    { h: 'Equity and the trust', ic: 'scale', b: ['Equity grew in the Court of Chancery to soften the common law.', 'A trust splits legal title (trustee) from beneficial ownership (beneficiaries).', 'Trust assets are protected from the trustee\'s own creditors.'] },
    { h: 'Quistclose', ic: 'lock', b: ['Money lent for a specific purpose, and not to be used otherwise, is held on trust.', 'If the purpose fails, the money returns to the lender ahead of other creditors.', 'Useful for dividend funding, acquisition escrow and project draws.'] },
    { h: 'Set-off', ic: 'swap', b: ['Legal (statutory), equitable (closely connected claims), contractual and insolvency set-off.', 'English insolvency set-off is mandatory and cannot be contracted out of.', 'Requires mutuality: same parties, same capacity.'] },
    { h: 'Netting and financial collateral', ic: 'cycle', b: ['Close-out netting under ISDA ends all trades and nets to one amount.', 'Flawed asset clauses make a deposit repayable only when the loan is repaid.', 'Financial collateral rules disapply many registration and insolvency rules.'] }
  ],
  chain: { t: 'Who holds what in a syndicated loan', why: 'Select a role.', n: [
    { ic: 'users', t: 'Lenders', b: ['Own the loan claims; trade them by transfer or assignment.'] },
    { ic: 'gear', t: 'Facility agent', b: ['Administers payments and notices; acts on instructions; no fiduciary duty beyond the contract.'] },
    { ic: 'umbrella', t: 'Security agent or trustee', b: ['Holds the security for the secured parties; enforces on instructions.'] },
    { ic: 'link', t: 'Parallel debt', b: ['Gives the security agent its own claim where trusts are not recognised.'] },
    { ic: 'building', t: 'Obligors', b: ['Grant security to the security agent once, for all present and future lenders.'] }] },
  drivers: [
    ['Security trust recognised locally', 'up', 'Loan transfers carry the security automatically.'],
    ['No trust concept', 'down', 'Needs parallel debt or joint and several creditorship, and local opinions.'],
    ['Mandatory insolvency set-off', 'up', 'Reduces exposure to deposit-holding borrowers automatically in England.'],
    ['Loss of mutuality', 'down', 'Assignment or trust capacity can break set-off.'],
    ['Netting-friendly statute', 'up', 'Close-out netting protected by law in most major markets.']
  ],
  charts: [
    { id: 'tr-net', type: 'bar', ic: 'swap', t: 'Exposure with and without close-out netting', why: 'Netting turns two gross claims into one net claim.', x: ['Gross claim against borrower', 'Gross owed to borrower', 'Net exposure'], s: [{ n: 'Amount', v: [100, 70, 30] }], src: 'Illustrative worked example (Chapter I.8)', ch: [33] }
  ],
  flows: [
    { id: 'tr-setoff', t: 'Can the bank set off the deposit?', why: 'Four tests in order.', ch: [33], s: [
      { k: 'start', t: 'Borrower has a deposit with the lending bank', d: 'And defaults on the loan.' },
      { k: 'dec', t: 'Mutual: same parties, same right?', d: 'Not if the deposit is held on trust for someone else.', y: 'Continue', n: 'No set-off' },
      { k: 'dec', t: 'Is the borrower in insolvency?', d: 'England: insolvency set-off applies automatically.', y: 'Net the account against the loan', n: 'Use contractual set-off under the facility' },
      { t: 'Apply flawed asset clause if needed', d: 'The deposit stays unpaid until the loan is repaid.', x: 'Loan 100, deposit 40: claim drops to 60' }] }
  ],
  cmp: [
    { t: 'How syndicates hold security', ic: 'umbrella', why: 'More dots = more of that feature.', cols: ['Jurisdiction', 'Method', 'Trust recognised', 'Market comfort'], rows: [['England, HK, Singapore', 'Security trustee', 3, 3], ['New York', 'Collateral agent', 3, 3], ['Germany', 'Parallel debt; accessory security', 0, 2], ['Netherlands', 'Parallel debt', 0, 3], ['France', 'Agent des sûretés (2017)', 2, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [32] }
  ],
  desk: [
    { h: 'Documenting the trust', ic: 'book', b: ['Intercreditor or security trust deed sets the waterfall and instructions.', 'Exculpation and indemnity for the trustee.', 'Parallel debt clause in every civil-law-governed security.'] },
    { h: 'Bankruptcy remoteness', ic: 'building', b: ['Orphan SPV, independent director, limited recourse and non-petition clauses.', 'Used in securitisation, fund finance and project finance.'] }
  ],
  jar: [
    ['Trust', 'Legal and beneficial ownership split', 'Security trustee'], ['Beneficiary', 'The person for whom a trust is held', 'Secured lenders'], ['Quistclose trust', 'Purpose trust over lent money', 'Returns money if purpose fails'],
    ['Parallel debt', 'Independent debt owed to the security agent', 'Civil law workaround'], ['Agent des sûretés', 'French statutory security agent', '2017 reform'], ['Mutuality', 'Same parties in the same capacity', 'Needed for set-off'],
    ['Insolvency set-off', 'Automatic netting of mutual dealings', 'Mandatory in England'], ['Close-out netting', 'Terminating trades and netting to one sum', 'ISDA Master Agreement'], ['Flawed asset', 'Deposit not repayable until a condition is met', 'Cash collateral'],
    ['Financial collateral', 'Cash, securities and credit claims under special rules', 'FCARs 2003'], ['Non-petition clause', 'Promise not to start insolvency against an SPV', 'Securitisation'], ['Limited recourse', 'Claims limited to specific assets', 'SPV debt']
  ],
  take: ['A security trustee holds one package for a changing syndicate.', 'Civil law uses parallel debt where trusts are not recognised.', 'Quistclose returns purpose money to the lender if the purpose fails.', 'English insolvency set-off is mandatory and needs mutuality.', 'Close-out netting turns gross exposure into one net sum.'],
  quiz: [
    { q: 'Why do Dutch and German security packages use parallel debt?', o: ['Security must secure a claim the security agent itself holds', 'It doubles recovery', 'It avoids tax', 'It is required by the EU'], a: 0, w: 'Without the trust, the agent needs its own claim. The parallel debt mirrors the lenders\' claims and payment of either reduces the other.' },
    { q: 'What happens to Quistclose money if the purpose fails?', o: ['It returns to the lender on trust', 'It becomes the borrower\'s general asset', 'It goes to preferential creditors', 'It is forfeited'], a: 0, w: 'The money is held on trust for the lender, so it sits outside the borrower\'s insolvent estate.' },
    { q: 'Can parties contract out of English insolvency set-off?', o: ['No, it is mandatory', 'Yes, by any clause', 'Only with court consent', 'Only in administration'], a: 0, w: 'National Westminster Bank v Halesowen (1972) confirmed it is mandatory.' },
    { q: 'Exposure after netting gross claims of 100 owed to the bank and 70 owed by it?', o: ['30', '170', '100', '70'], a: 0, w: 'Close-out netting reduces exposure to 100 − 70 = 30.' }
  ]
},
{
  id: 'design', t: 'Insolvency design: the four dials', short: 'Design', ic: 'gear', img: 'dd-design.webp', col: 5,
  tag: 'Who runs the company, how strong the stay is, who can be crammed down, and who ranks first.',
  why: 'Every insolvency system answers the same questions. Learn the dials once and any new country becomes a quick read: debtor or creditor friendly, rescue or liquidation, and how much a secured lender can be bound against its will.',
  ch: [10, 11, 13, 14, 15, 16, 17, 18, 19, 20],
  stats: [
    ['Dials every system sets', '4', 'Control, moratorium, cram-down, priority (Chapter 0B.2)'],
    ['Insolvency tests', '2', 'Cash flow and balance sheet'],
    ['Chapter 11 automatic stay', 'On filing', 'Section 362 Bankruptcy Code'],
    ['English Part A1 moratorium', '20 business days', 'Extendable; directors stay in control'],
    ['English scheme majority', '75% by value', 'And a majority in number of each class'],
    ['Indian IBC timeline', '330 days', 'Outer limit, including litigation']
  ],
  ex: { t: 'Debtor-friendly versus creditor-friendly', sc: [
    { k: 'vs', t: 'Two poles', a: { t: 'Debtor in possession (US Chapter 11)', items: ['Management stays in control', 'Automatic worldwide stay', 'Cross-class cram-down', 'Super-priority DIP finance'] }, b: { t: 'Officeholder in control (England, administration)', items: ['Administrator replaces the board', 'Statutory moratorium', 'Secured creditors keep fixed-charge assets', 'Lender can appoint the administrator'] }, cap: 'Chapter 11: the debtor steers.', cap2: 'English administration: a professional steers, often chosen by the floating-charge lender.' },
    { k: 'list', t: 'The four dials', items: [['users', 'Who runs it: debtor in possession or an officeholder'], ['shield', 'Moratorium: none, partial or automatic, and whether secured creditors are caught'], ['scale', 'Cram-down: can dissenting classes, including secured, be bound?'], ['layers', 'Priority: absolute priority or relative, and statutory preferences']] },
    { k: 'eq', t: 'The two insolvency tests', parts: [['Cash flow', 'Cannot pay debts as they fall due'], ['Balance sheet', 'Liabilities exceed assets, counting contingent and prospective'], ['England s123', 'Either test; or unpaid statutory demand of GBP 750'], ['Germany', 'Illiquidity, over-indebtedness, or imminent illiquidity (voluntary)']] }
  ] },
  basics: [
    { h: 'Why insolvency law exists', ic: 'scale', b: ['Stops a race to the courthouse that destroys value.', 'Replaces individual enforcement with a collective process.', 'Allows a viable business to be rescued and a dead one closed fairly.'] },
    { h: 'Getting in', ic: 'key', b: ['Debtor filing, creditor petition or director duty to file.', 'Germany requires filing within three weeks of illiquidity (six for over-indebtedness).', 'France: cessation des paiements must be declared within 45 days.'] },
    { h: 'Rescue tools', ic: 'cycle', b: ['Administration, CVA, scheme of arrangement, restructuring plan.', 'Chapter 11 plan; French safeguard; German StaRUG; Dutch WHOA.', 'Pre-packs sell the business on day one.'] },
    { h: 'Ending', ic: 'flag', b: ['Liquidation realises assets and distributes by priority.', 'Bank resolution is a separate regime (bail-in, transfer powers).', 'Recognition abroad via Model Law, EU Regulation or common-law assistance.'] }
  ],
  chain: { t: 'The life of a corporate insolvency', why: 'Select a stage.', n: [
    { ic: 'warn', t: 'Distress', b: ['Covenant breach, liquidity squeeze; standstill and waiver talks.'] },
    { ic: 'shield', t: 'Moratorium', b: ['Stay on enforcement; secured creditors may be caught.'] },
    { ic: 'gear', t: 'Process', b: ['Plan, sale or liquidation; creditor classes formed.'] },
    { ic: 'scale', t: 'Vote and sanction', b: ['Class votes; court tests fairness and best interests.'] },
    { ic: 'coin', t: 'Distribution', b: ['Waterfall: secured, expenses, preferential, unsecured, equity.'] }] },
  drivers: [
    ['Lender appoints the officeholder', 'up', 'English qualifying floating charge holders can appoint an administrator.'],
    ['Automatic stay catching secured creditors', 'down', 'US, Singapore, Australia (VA) freeze enforcement.'],
    ['Cross-class cram-down', 'down', 'A dissenting secured class can be bound if better off than the alternative.'],
    ['Absolute priority rule', 'up', 'Juniors receive nothing until seniors are paid in full, unless seniors consent.'],
    ['Super-priority rescue finance', 'down', 'DIP or rescue financing can prime existing liens with court approval.']
  ],
  charts: [
    { id: 'des-maj', type: 'bar', ic: 'percent', t: 'Approval threshold by value', why: 'What share of a class must vote yes.', x: ['English scheme and plan', 'US Chapter 11', 'Singapore scheme', 'India IBC (committee)', 'Germany StaRUG', 'Netherlands WHOA'], suf: '%', s: [{ n: 'By value', v: [75, 66.7, 75, 66, 75, 66.7] }], src: 'From the primer, capstone tables (Chapters IIA.9, IIB.9, IIC.14). US also needs more than half in number', ch: [43, 53, 68] }
  ],
  flows: [
    { id: 'des-cram', t: 'Can a dissenting class be crammed down?', why: 'The English restructuring plan test (section 901G).', ch: [18, 37], s: [
      { k: 'start', t: 'A class votes against the plan', d: 'Below 75% by value.' },
      { k: 'dec', t: 'Condition A: no worse off than in the relevant alternative?', d: 'Compared with the most likely outcome if the plan fails.', y: 'Continue', n: 'Court cannot sanction' },
      { k: 'dec', t: 'Condition B: did an in-the-money class approve?', d: 'A class with a genuine economic interest in the alternative.', y: 'Court may sanction', n: 'Court cannot sanction' },
      { t: 'Court exercises discretion', d: 'Fair allocation of restructuring benefits (Adler, Thames Water, Petrofac).' }] }
  ],
  cmp: [
    { t: 'The four dials by system', ic: 'gear', why: 'More dots = more debtor-friendly.', cols: ['System', 'Debtor control', 'Stay over secured', 'Cram-down of secured'], rows: [['US Chapter 11', 'DIP', 3, 3, 3], ['England administration', 'Officeholder', 0, 2, 0], ['England restructuring plan', 'Debtor', 3, 1, 3], ['Germany StaRUG', 'Debtor', 3, 2, 3], ['Netherlands WHOA', 'Debtor', 3, 2, 3], ['India IBC', 'Resolution professional', 0, 3, 3]], key: 'Dots: 0 = none, 3 = high.', ch: [14, 43, 53] }
  ],
  desk: [
    { h: 'Reading a new jurisdiction', ic: 'target', b: ['Set the four dials first.', 'Then: insolvency tests, look-back periods and priority list.', 'Then: recognition of foreign proceedings.'] },
    { h: 'Negotiating in distress', ic: 'hand', b: ['Standstill, waiver and amendment first.', 'Credible threat of a scheme or plan drives consent.', 'Secured lenders price their enforcement alternative.'] }
  ],
  jar: [
    ['COMI', 'Centre of main interests', 'Decides where main proceedings open'], ['Moratorium', 'Statutory stay on creditor action', 'Part A1, s362'], ['DIP', 'Debtor in possession', 'Chapter 11'],
    ['Cram-down', 'Binding a dissenting class', 'Section 1129(b)'], ['Absolute priority rule', 'Seniors paid in full before juniors', 'US plans'], ['Relative priority', 'Juniors can keep some value if seniors do better', 'EU Directive option'],
    ['Relevant alternative', 'What happens if the plan fails', 'English plan test'], ['Best interests test', 'No worse than in liquidation', 'Chapter 11, StaRUG'], ['Pre-pack', 'Sale agreed before the process opens', 'England, Netherlands'],
    ['Cessation des paiements', 'French cash-flow insolvency', '45-day filing duty'], ['Over-indebtedness', 'Balance-sheet insolvency (Überschuldung)', 'Germany'], ['Scheme of arrangement', 'Court-sanctioned compromise with classes', 'Part 26 Companies Act']
  ],
  take: ['Four dials: control, moratorium, cram-down, priority.', 'Chapter 11 is debtor-led; English administration is officeholder-led.', 'Cram-down needs a no-worse-off test and an assenting in-the-money class.', 'Schemes need 75% by value; Chapter 11 needs two-thirds by value and half in number.', 'Always ask how the system treats secured creditors in the stay.'],
  quiz: [
    { q: 'Who runs the company in Chapter 11?', o: ['The debtor in possession', 'A court-appointed liquidator', 'The secured lender', 'The US Trustee'], a: 0, w: 'Management continues unless a trustee is appointed for cause.' },
    { q: 'What is the relevant alternative in an English restructuring plan?', o: ['What would most likely happen if the plan were not sanctioned', 'Always liquidation', 'The best possible outcome', 'The creditors\' preferred option'], a: 0, w: 'The court decides the most likely alternative, often an administration or a sale.' },
    { q: 'Which dial captures whether juniors can keep value before seniors are paid in full?', o: ['Priority', 'Control', 'Moratorium', 'Entry'], a: 0, w: 'Absolute priority says no; relative priority allows it in some cases.' },
    { q: 'What majority by value does an English scheme need in each class?', o: ['75%', '50%', '66⅔%', '90%'], a: 0, w: '75% by value and a majority in number of those voting in each class.' }
  ]
},
{
  id: 'priority', t: 'Priorities and claw-back', short: 'Priority', ic: 'layers', img: 'dd-priority.webp', col: 6,
  tag: 'The waterfall decides who is paid; avoidance rules decide what is pulled back first.',
  why: 'Two companies with identical assets can pay a lender very different amounts because of statutory preferences, carve-outs and look-back rules. This page is the arithmetic of recovery.',
  ch: [21, 22, 23, 24],
  stats: [
    ['Preference look-back, England', '6 months', 'Two years for connected persons (s239)'],
    ['Preference look-back, US', '90 days', 'One year for insiders (s547)'],
    ['Undervalue look-back, England', '2 years', 'Section 238'],
    ['US fraudulent transfer', '2 years', 'Section 548; state law up to 6 years in NY'],
    ['Prescribed part, England', '50% + 20%', 'First GBP 10,000, then 20%, cap GBP 800,000'],
    ['French suspect period', 'Up to 18 months', 'Before the date of cessation des paiements']
  ],
  ex: { t: 'The English waterfall', sc: [
    { k: 'list', t: 'Order of payment', items: [['lock', '1. Fixed-charge holders from fixed-charge assets'], ['gear', '2. Expenses of the process'], ['users', '3. Preferential: employees, then HMRC (since 2020)'], ['coin', '4. Prescribed part for unsecured, then floating-charge holder'], ['layers', '5. Unsecured creditors, then shareholders']] },
    { k: 'eq', t: 'Prescribed part on GBP 1m of net property', parts: [['50% of first 10,000', '5,000'], ['+ 20% of next 990,000', '198,000'], ['= prescribed part', '203,000 (under the 800,000 cap)'], ['Floating-charge lender', 'Receives 797,000']] },
    { k: 'vs', t: 'Preference versus transaction at undervalue', a: { t: 'Preference (s239)', items: ['Puts a creditor in a better position', 'Requires a desire to prefer', 'Six months, or two years if connected', 'Paying down an overdraft guaranteed by a director'] }, b: { t: 'Undervalue (s238)', items: ['Gift or significantly less value received', 'No intent needed', 'Two years', 'Defence: good faith, for business, reasonable grounds'] }, cap: 'Preference: who got paid.', cap2: 'Undervalue: what was given away.' }
  ] },
  basics: [
    { h: 'Ranking principles', ic: 'layers', b: ['Pari passu among unsecured creditors of the same class.', 'Secured creditors take their collateral subject to statute.', 'Subordination by contract is respected in insolvency.'] },
    { h: 'Statutory preferences', ic: 'users', b: ['Employees, tax authorities and pensions vary by country.', 'France: superprivilège des salaires ranks ahead of secured lenders.', 'Brazil: labour claims capped at 150 minimum wages per worker.'] },
    { h: 'Avoidance', ic: 'cycle', b: ['Preferences, undervalue transactions, late floating charges, extortionate credit.', 'Look-backs run from the onset of insolvency or filing.', 'Lenders taking new security for old debt face the highest risk.'] },
    { h: 'Director liability', ic: 'warn', b: ['Wrongful and fraudulent trading (England, ss214 and 213).', 'German Geschäftsführer liability for payments after insolvency.', 'Shadow director risk for lenders who control the board.'] }
  ],
  chain: { t: 'From gross assets to lender recovery', why: 'Select a step.', n: [
    { ic: 'coin', t: 'Gross realisations', b: ['Sale proceeds of all assets.'] },
    { ic: 'cycle', t: 'Claw-back', b: ['Officeholder recovers preferences and undervalue transactions.'] },
    { ic: 'gear', t: 'Costs and expenses', b: ['Officeholder fees, DIP or rescue finance, trading costs.'] },
    { ic: 'users', t: 'Statutory preferences', b: ['Employees, tax, pension contributions, depending on country.'] },
    { ic: 'lock', t: 'Secured and general creditors', b: ['Fixed security first; floating and unsecured by statute.'] }] },
  drivers: [
    ['Fixed rather than floating security', 'up', 'Fixed-charge assets bypass expenses, preferential creditors and the prescribed part.'],
    ['Tax as preferential creditor', 'down', 'HMRC regained secondary preferential status in England in 2020.'],
    ['Security granted long before distress', 'up', 'Outside all look-back periods.'],
    ['Security for existing debt near insolvency', 'down', 'Preference and late floating charge exposure.'],
    ['Employee super-priority', 'down', 'France and Brazil rank employees ahead of some secured claims.']
  ],
  charts: [
    { id: 'pri-lb', type: 'bar', ic: 'clock', t: 'Preference look-back periods (unconnected creditor)', why: 'How far back a payment or security can be clawed.', x: ['US', 'Thailand', 'England', 'Hong Kong', 'Australia', 'Singapore', 'India', 'France (max)'], suf: ' mo', s: [{ n: 'Months', v: [3, 3, 6, 6, 6, 12, 12, 18] }], src: 'From the primer, capstone look-back tables', ch: [22, 43, 68] }
  ],
  flows: [
    { id: 'pri-pref', t: 'Is this payment a preference?', why: 'English section 239.', ch: [22], s: [
      { k: 'start', t: 'Company paid a creditor before insolvency', d: 'Or granted security for existing debt.' },
      { k: 'dec', t: 'Within six months (two years if connected)?', d: 'Counting back from the onset of insolvency.', y: 'Continue', n: 'Not a preference' },
      { k: 'dec', t: 'Was the company insolvent at the time or made so?', d: 'Cash flow or balance sheet.', y: 'Continue', n: 'Not a preference' },
      { k: 'dec', t: 'Was it influenced by a desire to prefer?', d: 'Presumed for connected persons.', y: 'Court can reverse it', n: 'Not a preference' }] }
  ],
  cmp: [
    { t: 'Who ranks ahead of the secured lender', ic: 'warn', why: 'More dots = greater dilution of secured recovery.', cols: ['Jurisdiction', 'Main priming claims', 'Dilution risk'], rows: [['England (fixed charge)', 'None', 0], ['England (floating charge)', 'Expenses, preferential, prescribed part', 2], ['France', 'Superprivilège, procedure costs, new money', 3], ['Brazil', 'Labour claims (capped), extra-concursal', 2], ['US', 'DIP priming lien (with adequate protection)', 1]], key: 'Dots: 0 = none, 3 = high.', ch: [21, 48, 72] }
  ],
  desk: [
    { h: 'Protecting against claw-back', ic: 'shield', b: ['Take security at the outset, for new money.', 'Solvency certificates and board minutes on corporate benefit.', 'Watch hardening periods when adding guarantors or security later.'] },
    { h: 'Modelling recovery', ic: 'calc', b: ['Start from enterprise value, not book assets.', 'Deduct priming claims by jurisdiction.', 'Apply the look-back to any recent security.'] }
  ],
  jar: [
    ['Pari passu', 'Equal ranking, sharing pro rata', 'Unsecured creditors'], ['Prescribed part', 'Fund ring-fenced for unsecured creditors', 'Capped at GBP 800,000'], ['Preferential creditor', 'Creditor given statutory priority', 'Employees, HMRC'],
    ['Preference', 'Payment putting a creditor in a better position', 'Section 239'], ['Transaction at undervalue', 'Gift or deal for significantly less value', 'Section 238'], ['Late floating charge', 'Floating charge for old debt near insolvency', 'Section 245'],
    ['Wrongful trading', 'Continuing to trade with no reasonable prospect of avoiding insolvency', 'Section 214'], ['Shadow director', 'A person whose instructions directors are accustomed to follow', 'Lender control risk'], ['Hardening period', 'Look-back during which security can be set aside', 'France, Singapore'],
    ['Suspect period', 'French période suspecte', 'Up to 18 months'], ['Superprivilège', 'French employee super-priority', 'Ahead of secured'], ['Subordination', 'Agreement to rank behind another creditor', 'Intercreditor']
  ],
  take: ['Fixed security avoids expenses, preferential claims and the prescribed part.', 'Prescribed part: 50% of first GBP 10,000 plus 20% of the rest, cap GBP 800,000.', 'England: six months for preferences, two years for undervalue; US: 90 days and two years.', 'New security for old debt is the classic claw-back risk.', 'Priming claims vary most in France and Brazil.'],
  quiz: [
    { q: 'What is the prescribed part on GBP 1,000,000 of net floating-charge property?', o: ['GBP 203,000', 'GBP 200,000', 'GBP 800,000', 'GBP 105,000'], a: 0, w: '50% of 10,000 = 5,000 plus 20% of 990,000 = 198,000, giving 203,000.' },
    { q: 'What is the US preference look-back for a non-insider?', o: ['90 days', 'Six months', 'One year', 'Two years'], a: 0, w: 'Section 547: 90 days, extended to one year for insiders.' },
    { q: 'Which English claw-back rule needs no intention?', o: ['Transaction at undervalue', 'Preference', 'Fraudulent trading', 'None'], a: 0, w: 'Section 238 looks at value given; section 239 needs a desire to prefer.' },
    { q: 'Why is fixed-charge security worth more than floating in England?', o: ['It is paid before expenses, preferential creditors and the prescribed part', 'It has a higher interest rate', 'It lasts longer', 'It is exempt from registration'], a: 0, w: 'Floating-charge realisations bear those deductions; fixed-charge assets do not.' }
  ]
}
);
/* Country deep dives. J() adds the standard security chain, withholding chart and tax card. */
VIS.J = function (o) {
  o.chain = { t: 'Security typically taken in ' + o.short, why: 'Select an asset class to see the instrument, how it is perfected and what to watch.', n: o.sec.map(function (s) { return { ic: s[0], t: s[1], b: s[2] }; }) };
  o.charts = (o.charts || []).concat([{ id: o.id + '-wht', type: 'bar', ic: 'percent', t: 'Withholding tax on loan interest paid by a ' + o.short + ' borrower', why: 'Domestic rate against the best treaty and exemption routes. The gap is what a gross-up clause costs the borrower.', x: o.wht.map(function (w) { return w[0]; }), suf: '%', s: [{ n: 'Withholding rate', v: o.wht.map(function (w) { return w[1]; }) }], src: o.whtsrc || 'From the primer, lender tax chapters and the lender tax matrix', ch: o.taxch }]);
  o.desk = [{ h: 'Tax: onshore versus offshore lender', ic: 'calc', b: o.tax }].concat(o.desk || []);
  delete o.sec; delete o.wht; delete o.tax; delete o.taxch; delete o.whtsrc;
  return o;
};
VIS.dd.push(
VIS.J({
  id: 'england', t: 'England and Wales', short: 'England', ic: 'flag', img: 'dd-england.webp', col: 0,
  tag: 'The world\'s finance law: creditor-friendly security, the scheme, the plan and administration.',
  why: 'Most international loans, and the LMA forms, are governed by English law. English security is flexible, enforcement is fast, and schemes and restructuring plans are used by foreign groups worldwide. This is the benchmark against which every other system is read.',
  ch: [35, 36, 37, 38, 43, 44],
  stats: [
    ['Registration of charges', '21 days', 'Section 859A Companies Act 2006'],
    ['Part A1 moratorium', '20 business days', 'Extendable by 20, then with consent or court order'],
    ['Scheme and plan threshold', '75% by value', 'Scheme also needs a majority in number'],
    ['Administration term', '1 year', 'Extendable by creditors once, or by the court'],
    ['Withholding on yearly interest', '20%', '0% to UK banks; treaty relief to 0% common'],
    ['Statutory demand threshold', 'GBP 750', 'Section 123 Insolvency Act 1986']
  ],
  ex: { t: 'Which English tool?', sc: [
    { k: 'list', t: 'The five procedures', items: [['shield', 'Administration: officeholder, moratorium, rescue or sale; QFCH can appoint'], ['scale', 'Scheme (Part 26): classes at 75% by value and majority in number; no cram-down'], ['gear', 'Restructuring plan (Part 26A): 75% by value; cross-class cram-down'], ['users', 'CVA: 75% of creditors by value; cannot bind secured without consent'], ['flag', 'Liquidation: realise and distribute; no moratorium on secured creditors']] },
    { k: 'vs', t: 'Scheme versus restructuring plan', a: { t: 'Scheme', items: ['Majority in number + 75% by value in every class', 'No cross-class cram-down', 'No financial difficulty needed', 'Used for amend-and-extend'] }, b: { t: 'Restructuring plan', items: ['75% by value, no numerosity', 'Cross-class cram-down (Conditions A and B)', 'Financial difficulties required', 'Adler, Thames Water, Petrofac on fairness'] }, cap: 'Scheme: every class must agree.', cap2: 'Plan: one in-the-money class can carry the rest.' },
    { k: 'eq', t: 'Why the floating-charge lender likes administration', parts: [['QFCH', 'Holder of a qualifying floating charge over substantially all assets'], ['+ appointment right', 'Out of court, with five business days\' notice to prior holders'], ['+ pre-pack', 'Sale of the business on appointment'], ['= control of the process', 'The lender chooses the administrator']] }
  ] },
  basics: [
    { h: 'Architecture', ic: 'layers', b: ['Insolvency Act 1986 and Insolvency Rules 2016.', 'Companies Act 2006 Parts 26 and 26A for schemes and plans.', 'Corporate Insolvency and Governance Act 2020 added Part A1, Part 26A and section 233B.'] },
    { h: 'Lending regulation', ic: 'bank', b: ['Corporate lending is not regulated by FSMA; consumer lending is.', 'No exchange control; no usury cap.', 'Sanctions and anti-money-laundering rules apply.'] },
    { h: 'Security law', ic: 'lock', b: ['Debenture with fixed and floating charges over all assets.', 'Register at Companies House within 21 days.', 'Land at HM Land Registry; shares by charge with stock transfer forms.'] },
    { h: 'Cross-border', ic: 'globe', b: ['Model Law via Cross-Border Insolvency Regulations 2006.', 'Gibbs rule: English-law debt can only be discharged under English law.', 'Schemes used by foreign companies with sufficient connection.'] }
  ],
  sec: [
    ['layers', 'All-asset debenture', ['Fixed charges over land, shares, accounts, IP; floating charge over the rest.', 'One deed, one Companies House filing within 21 days.', 'Floating charge gives administrator appointment rights.']],
    ['building', 'Real estate', ['Legal mortgage by deed.', 'Registered at HM Land Registry; SDLT not payable on mortgages.']],
    ['pie', 'Shares', ['Share charge with undated stock transfer forms and director resignation letters.', 'Enforce by appropriation under FCARs or by sale.']],
    ['bank', 'Bank accounts', ['Fixed charge with blocked account to keep it fixed.', 'Notice to account bank and acknowledgement.']],
    ['coin', 'Receivables and contracts', ['Assignment by way of security; notice to debtors for legal assignment (s136 LPA 1925).', 'Section 233B does not affect financial contracts.']]
  ],
  wht: [['Domestic rate', 20], ['UK bank lender', 0], ['US, France, Germany treaty', 0], ['Singapore treaty', 10], ['Quoted Eurobond', 0]],
  taxch: [44],
  tax: ['Onshore: UK banks and UK branches receive interest gross and pay corporation tax on net margin.', 'Offshore: 20% on yearly interest; relief needs an HMRC direction or a DTTP passport before payment.', 'Treaty routes: 0% for US, French, German, Dutch, Irish, Luxembourg and Japanese lenders; 10% Singapore.', 'Exemptions: quoted Eurobonds, qualifying private placements and short interest under a year.', 'LMA gross-up only for Qualifying Lenders; Treaty Lenders must complete formalities.'],
  drivers: [
    ['QFCH appointment right', 'up', 'The lender chooses the administrator and can run a pre-pack.'],
    ['Fixed charges with real control', 'up', 'Ahead of expenses, preferential creditors and the prescribed part.'],
    ['Restructuring plan cram-down', 'down', 'Secured classes can be bound if no worse off than the relevant alternative.'],
    ['HMRC secondary preference', 'down', 'Since 2020 HMRC ranks ahead of floating-charge holders for some taxes.'],
    ['Gibbs rule', 'up', 'English-law debt is not discharged by foreign proceedings.']
  ],
  charts: [
    { id: 'eng-t', type: 'bar', ic: 'clock', t: 'Typical duration of English procedures', why: 'Schemes and plans are fast; liquidations are slow.', x: ['Scheme', 'Restructuring plan', 'Administration', 'Compulsory liquidation'], suf: ' wks', s: [{ n: 'Weeks (midpoint)', v: [9, 12, 52, 104] }], src: 'From the primer, timeline table (Chapter IIA.9); midpoints of quoted ranges', ch: [43] }
  ],
  flows: [
    { id: 'eng-enf', t: 'English lender enforcement path', why: 'From default to recovery.', ch: [36, 38], s: [
      { k: 'start', t: 'Event of Default continuing', d: 'Majority Lenders instruct the agent.' },
      { t: 'Accelerate and demand', d: 'Debt becomes due; security becomes enforceable.' },
      { k: 'dec', t: 'Qualifying floating charge in place?', d: 'Over substantially all assets.', y: 'Appoint administrator out of court', n: 'Appoint receiver over specific assets or sell shares' },
      { t: 'Sale or pre-pack', d: 'Proceeds through the waterfall.', x: 'Fixed-charge assets go to the lender first' }] }
  ],
  cmp: [
    { t: 'English procedures for lenders', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Procedure', 'Who controls', 'Binds secured', 'Lender control'], rows: [['Administration', 'Administrator', 2, 3], ['Scheme', 'Directors', 2, 2], ['Restructuring plan', 'Directors', 3, 1], ['CVA', 'Directors with nominee', 0, 1], ['Liquidation', 'Liquidator', 0, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [36, 37] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Spectrum Plus (2005): fixed versus floating.', 'BTI v Sequana (2022): creditor duty of directors.', 'Adler (2024), Thames Water (2025), Petrofac (2025): plan fairness.'] }],
  jar: [['Debenture', 'All-asset security deed', 'Fixed and floating charges'], ['QFCH', 'Qualifying floating charge holder', 'Can appoint an administrator'], ['Pre-pack', 'Sale agreed before appointment', 'Completed on day one'], ['Part A1', 'Standalone moratorium', '20 business days'], ['Part 26A', 'Restructuring plan', 'Cross-class cram-down'], ['Relevant alternative', 'Outcome if the plan fails', 'Condition A'], ['Gibbs rule', 'English-law debt discharged only under English law', '1890 case'], ['DTTP', 'Double Taxation Treaty Passport scheme', 'Treaty relief at source'], ['Qualifying Lender', 'Lender that can receive interest gross', 'LMA tax clause'], ['Section 233B', 'Ipso facto ban for suppliers', 'CIGA 2020'], ['Statutory demand', 'Formal demand starting the insolvency test', 'GBP 750'], ['Receiver', 'Person appointed to realise specific assets', 'LPA receiver']],
  take: ['English security is flexible: one debenture covers everything.', 'Register within 21 days or lose the security against creditors.', 'QFCH lenders control administration through the appointment right.', 'Plans can cram down secured classes; schemes cannot.', 'Withholding is 20%; offshore lenders need treaty relief or an exemption before payment.'],
  quiz: [
    { q: 'What can a restructuring plan do that a scheme cannot?', o: ['Cross-class cram-down', 'Bind secured creditors', 'Be used by foreign companies', 'Avoid a court hearing'], a: 0, w: 'Part 26A lets the court sanction over a dissenting class if Conditions A and B are met.' },
    { q: 'Who can appoint an administrator out of court in England?', o: ['A qualifying floating charge holder, or the company or directors', 'Any unsecured creditor', 'HMRC only', 'Shareholders'], a: 0, w: 'Paragraph 14 of Schedule B1 lets a QFCH appoint; the company and directors can also appoint.' },
    { q: 'What withholding applies to yearly interest paid by a UK borrower to an offshore lender with no treaty relief?', o: ['20%', '0%', '30%', '10%'], a: 0, w: 'Section 874 ITA 2007 requires 20% withholding on yearly interest.' },
    { q: 'What does the Gibbs rule protect?', o: ['English-law debt from discharge in foreign proceedings', 'Foreign creditors in English schemes', 'HMRC claims', 'Floating charges'], a: 0, w: 'A debt governed by English law can only be discharged under English law.' }
  ]
}),
VIS.J({
  id: 'usny', t: 'The United States and New York', short: 'the US', ic: 'building', img: 'dd-usny.webp', col: 1,
  tag: 'Article 9 security, the automatic stay and Chapter 11: the largest restructuring market in the world.',
  why: 'Most leveraged loans and high-yield bonds are governed by New York law, and Chapter 11 is the global reference for debtor-led rescue. Lenders need both halves: state law security under UCC Article 9 and federal bankruptcy law that can freeze it.',
  ch: [39, 40, 41, 42, 43, 44],
  stats: [
    ['Chapter 11 class vote', '⅔ value + ½ number', 'Section 1126(c)'],
    ['Exclusivity', '120 days', 'Extendable to 18 months (section 1121(d))'],
    ['Preference look-back', '90 days', 'One year for insiders (section 547)'],
    ['Withholding on interest', '30%', 'Portfolio interest exemption and treaties to 0%'],
    ['UCC disposition notice', '10 days', 'Non-consumer transactions'],
    ['NYC mortgage recording tax', '~2.8%', 'Commercial loans; drives structuring']
  ],
  ex: { t: 'State law security, federal bankruptcy', sc: [
    { k: 'eq', t: 'UCC Article 9 in four steps', parts: [['Security agreement', 'Describes the collateral; authenticated by the debtor'], ['+ value + rights', 'Attachment (section 9-203)'], ['+ UCC-1 or control', 'Perfection: file in the state of organisation; control for deposit accounts'], ['= priority', 'First to file or perfect (section 9-322)']] },
    { k: 'vs', t: 'Chapter 11 versus English administration', a: { t: 'Chapter 11', items: ['Debtor in possession', 'Worldwide automatic stay on filing', 'DIP loans can prime with adequate protection', 'Absolute priority rule for dissenting classes'] }, b: { t: 'English administration', items: ['Administrator replaces the board', 'Statutory moratorium', 'No priming of fixed-charge holders without consent', 'Flexible priority in plans'] }, cap: 'The US protects the going concern.', cap2: 'England protects the secured creditor\'s choice.' },
    { k: 'list', t: 'Lender protections inside Chapter 11', items: [['shield', 'Adequate protection for diminution in collateral value'], ['scale', 'Best interests test: at least liquidation value'], ['lock', 'Cram-down of secured needs lien retention and present value, or indubitable equivalent'], ['swap', 'Safe harbours for swaps, repos and settlement payments']] }
  ] },
  basics: [
    { h: 'Two layers of law', ic: 'layers', b: ['State law: contracts, UCC Article 9 security, real property, fraudulent transfer.', 'Federal law: Bankruptcy Code (Title 11).', 'New York General Obligations Law 5-1401 upholds New York choice of law for deals of USD 250,000 or more.'] },
    { h: 'Entering bankruptcy', ic: 'key', b: ['No insolvency test for a voluntary petition.', 'Involuntary petition: three creditors with USD 21,050 of claims.', 'Any company with property in the US can be eligible.'] },
    { h: 'Inside Chapter 11', ic: 'gear', b: ['Automatic stay (section 362); executory contracts assumed or rejected (section 365).', 'DIP financing (section 364); 363 sales free and clear.', 'Plan confirmation (section 1129); Purdue Pharma (2024) bars non-consensual third-party releases.'] },
    { h: 'New York outside bankruptcy', ic: 'building', b: ['UCC Article 9 sale or strict foreclosure.', 'Judicial mortgage foreclosure takes one to three years.', 'Assignments for the benefit of creditors and receiverships.'] }
  ],
  sec: [
    ['layers', 'All-asset security agreement', ['Pledge and security agreement covering all personal property.', 'UCC-1 filed in the state of organisation (Delaware for most).', 'Continuation within six months before five-year lapse.']],
    ['building', 'Real estate', ['Mortgage or deed of trust recorded in the county.', 'NY mortgage recording tax pushes lenders to limit secured amounts or use other states.']],
    ['pie', 'Equity interests', ['Pledge of certificated stock delivered with stock powers (control).', 'LLC interests opted into Article 8 to allow control perfection.']],
    ['bank', 'Deposit accounts', ['DACA among borrower, bank and agent; springing or full control.', 'Perfected only by control.']],
    ['key', 'IP', ['Short-form security agreements recorded at the USPTO and Copyright Office.']]
  ],
  wht: [['Domestic rate', 30], ['Portfolio interest exemption', 0], ['UK, German, Dutch treaty', 0], ['China treaty', 10], ['Korea treaty', 12], ['India treaty', 15]],
  taxch: [44],
  tax: ['Onshore: US banks and branches taxed on net income; no withholding.', 'Offshore: 30% gross-basis tax; FATCA 30% on non-compliant lenders.', 'Portfolio interest exemption for registered debt (not for ordinary-course bank loans or 10% shareholders).', 'Treaties at 0% for UK, Germany, France, Netherlands, Ireland, Luxembourg, Switzerland and Japan.', 'Credit funds avoid a US trade or business through season-and-sell or treaty vehicles.'],
  drivers: [
    ['Perfected, first-priority lien', 'up', 'Secured claim up to collateral value; strong-arm power defeats unperfected liens.'],
    ['Automatic stay', 'down', 'Enforcement stops on filing, worldwide.'],
    ['DIP priming', 'down', 'New money can rank ahead if existing lenders are adequately protected.'],
    ['Liability management transactions', 'down', 'Drop-downs, uptiers and non-pro-rata exchanges (Serta, Mitel, J.Crew).'],
    ['Safe harbours', 'up', 'Swaps and repos close out despite the stay.']
  ],
  charts: [
    { id: 'us-time', type: 'bar', ic: 'clock', t: 'Chapter 11 duration by type', why: 'Prepacks are fast; free-falls take one to two years.', x: ['Prepackaged', 'Prenegotiated', 'Free-fall'], suf: ' mo', s: [{ n: 'Months (midpoint)', v: [1, 4, 18] }], src: 'From the primer, timeline table (Chapter IIA.9)', ch: [43] }
  ],
  flows: [
    { id: 'us-cram', t: 'Cramming down a secured class', why: 'Section 1129(b)(2)(A).', ch: [40], s: [
      { k: 'start', t: 'Secured class rejects the plan', d: 'Debtor seeks confirmation anyway.' },
      { k: 'dec', t: 'Is there an impaired accepting class (excluding insiders)?', d: 'Section 1129(a)(10).', y: 'Continue', n: 'Cannot confirm' },
      { k: 'dec', t: 'Fair and equitable to the secured class?', d: 'Keeps its lien and receives payments with present value equal to the claim, or the indubitable equivalent.', y: 'Plan can be confirmed', n: 'Cannot confirm' },
      { t: 'Interest rate set by the court', d: 'Till (2004) formula approach, prime plus risk, in many courts.' }] }
  ],
  cmp: [
    { t: 'US enforcement routes', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Route', 'Speed', 'Court involvement', 'Lender control'], rows: [['UCC Article 9 sale', 3, 0, 3], ['Strict foreclosure', 3, 0, 2], ['NY mortgage foreclosure', 0, 3, 1], ['Chapter 11 363 sale (credit bid)', 2, 3, 2], ['Chapter 11 plan', 1, 3, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [40, 42] }
  ],
  desk: [{ h: 'Liability management defence', ic: 'shield', b: ['Sacred rights for pro rata sharing and lien subordination.', 'J.Crew, Serta, Chewy and Pluralsight blockers.', 'Read the open-market purchase definition.'] }],
  jar: [['Automatic stay', 'Stay on all creditor action on filing', 'Section 362'], ['DIP', 'Debtor in possession', 'Runs the company'], ['DIP financing', 'Post-petition loan with priority', 'Section 364'], ['363 sale', 'Sale free and clear of liens', 'Credit bidding allowed'], ['Adequate protection', 'Protection against loss of collateral value', 'Section 361'], ['Cram-down', 'Confirmation over a dissenting class', 'Section 1129(b)'], ['UCC-1', 'Financing statement', 'Filed in state of organisation'], ['DACA', 'Deposit account control agreement', 'Control perfection'], ['Chapter 15', 'Recognition of foreign proceedings', 'Model Law'], ['Portfolio interest', 'Withholding exemption for registered debt', 'Section 871(h)'], ['LME', 'Liability management exercise', 'Uptiers and drop-downs'], ['ABC', 'Assignment for the benefit of creditors', 'State law liquidation']],
  take: ['UCC Article 9: one agreement, one filing, control for accounts.', 'Chapter 11 is debtor-led, with a worldwide stay on filing.', 'Classes need two-thirds by value and half by number.', 'Secured cram-down keeps the lien and pays present value.', 'Withholding is 30%; portfolio interest and treaties take it to 0%.'],
  quiz: [
    { q: 'Where is a UCC-1 filed against a Delaware corporation?', o: ['Delaware', 'Where its assets are', 'New York', 'With the SEC'], a: 0, w: 'Section 9-307: a registered organisation is located in its state of organisation.' },
    { q: 'What does a Chapter 11 class need to accept a plan?', o: ['Two-thirds by value and more than half by number of those voting', '75% by value', 'Unanimity', '50% by value'], a: 0, w: 'Section 1126(c).' },
    { q: 'Does the portfolio interest exemption cover an ordinary bank loan?', o: ['No, bank loans in the ordinary course are excluded', 'Yes, always', 'Only for US borrowers', 'Only under treaties'], a: 0, w: 'Section 881(c)(3)(A) excludes interest received by a bank on an extension of credit in its ordinary course of business.' },
    { q: 'What can override the Chapter 11 automatic stay for derivatives?', o: ['Safe harbours for swaps and repos', 'Nothing', 'A DIP loan', 'The absolute priority rule'], a: 0, w: 'Sections 362(b)(17), 560 and 561 let counterparties close out and net.' }
  ]
}),
VIS.J({
  id: 'france', t: 'France', short: 'France', ic: 'flag', img: 'dd-france.webp', col: 2,
  tag: 'Banking monopoly, Dailly assignments and a debtor-protective court system reformed in 2021.',
  why: 'France has historically protected the business and employees over the secured lender. Since 2021 it has classes and cross-class cram-down, but the stay on secured creditors and the employee super-priority still shape every recovery.',
  ch: [47, 48, 53, 54],
  stats: [
    ['Filing duty after cessation', '45 days', 'Cessation des paiements'],
    ['Conciliation length', '4 months', 'Extendable to five; confidential'],
    ['Class majority', '⅔ of votes cast', 'Safeguard, accelerated safeguard, reorganisation'],
    ['Suspect period', 'Up to 18 months', 'Before opening judgment'],
    ['Withholding on interest', '0%', '75% to non-cooperative states'],
    ['Thin cap', '1.5:1', 'And higher of EUR 3m or 30% of EBITDA']
  ],
  ex: { t: 'The French ladder of procedures', sc: [
    { k: 'list', t: 'From quiet to formal', items: [['eye', 'Mandat ad hoc: confidential, informal'], ['hand', 'Conciliation: confidential, up to five months; new-money privilege'], ['shield', 'Safeguard: before cessation; stay; classes'], ['gear', 'Accelerated safeguard: from conciliation; classes always formed'], ['warn', 'Reorganisation or liquidation: after cessation']] },
    { k: 'vs', t: 'Lender risks', a: { t: 'Helps the lender', items: ['Classes and cross-class cram-down since 2021', 'Conciliation new-money privilege', 'Fiducie-sûreté outside the stay', 'Agent des sûretés holds security for the syndicate'] }, b: { t: 'Hurts the lender', items: ['Stay on secured creditors in safeguard', 'Superprivilège des salaires ranks first', 'Suspect period up to 18 months', 'Banking monopoly limits non-bank lenders'] }, cap: 'Fiducie is the strongest French security.', cap2: 'Pledges are stayed; title transfers often are not.' },
    { k: 'eq', t: 'Dailly assignment', parts: [['Bordereau', 'A slip listing receivables assigned to a bank'], ['+ date on the slip', 'Effective against third parties from that date'], ['+ notice', 'Optional; stops the debtor paying the assignor'], ['= receivables security', 'Only for credit institutions']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Banking monopoly: lending in France requires a licence.', 'Exceptions for funds (ELTIF, OFS, some AIFs) and intragroup.', 'Usury rates apply to some lending; not to most corporate loans.'] },
    { h: 'Security', ic: 'lock', b: ['Nantissement (pledge) over shares, accounts, business (fonds de commerce).', 'Hypothèque over land, notarial deed.', 'Fiducie-sûreté: transfer of title to a trustee, ring-fenced.'] },
    { h: 'Courts and procedures', ic: 'scale', b: ['Economic activity courts since 2025; specialised courts for large cases.', 'Classes mandatory above size thresholds.', 'Absolute priority rule with derogations.'] },
    { h: 'Priorities', ic: 'layers', b: ['Superprivilège des salaires first.', 'Procedure costs and post-opening creditors.', 'Conciliation new money ranks ahead of pre-opening claims.'] }
  ],
  sec: [
    ['pie', 'Shares', ['Nantissement de compte-titres over securities accounts.', 'Enforce by attribution (pacte commissoire) or sale; stayed in safeguard.']],
    ['bank', 'Bank accounts', ['Nantissement de compte bancaire.', 'Credit balance at the opening date.']],
    ['coin', 'Receivables', ['Dailly assignment for banks; nantissement de créances otherwise.', 'Notice to debtors for full effect.']],
    ['building', 'Real estate', ['Hypothèque by notarial deed, registered; mortgage tax about 0.77%.', 'Privilège de prêteur de deniers for purchase money.']],
    ['lock', 'Fiducie-sûreté', ['Title transfer to a fiduciary; outside the estate.', 'Stayed only if the debtor keeps use of the asset.']]
  ],
  wht: [['Domestic rate', 0], ['Treaty lender', 0], ['Non-cooperative state', 75]],
  taxch: [54],
  tax: ['Onshore: French banks taxed at 25% on net profits.', 'Offshore: no withholding on ordinary interest, so no treaty is needed.', 'Punitive 75% only on payments to non-cooperative states.', 'Borrower deduction limited by related-party rate cap, thin cap 1.5:1 and the 30% EBITDA rule.', 'Non-bank offshore lenders must fit within the banking monopoly exceptions.'],
  drivers: [
    ['Fiducie-sûreté', 'up', 'Title is outside the estate; enforcement often survives safeguard.'],
    ['Stay on secured creditors', 'down', 'Pledges cannot be enforced in safeguard and reorganisation.'],
    ['Cross-class cram-down', 'both', 'Lets lenders impose a plan, or be crammed down.'],
    ['Employee super-priority', 'down', 'Ahead of all secured creditors.'],
    ['Lender liability for abusive support', 'down', 'Article L650-1: fraud, interference or disproportionate security.']
  ],
  flows: [
    { id: 'fr-path', t: 'Choosing a French procedure', why: 'Timing decides the tool.', ch: [47, 48], s: [
      { k: 'start', t: 'Company in difficulty', d: 'Covenant breach or liquidity stress.' },
      { k: 'dec', t: 'Has cessation des paiements occurred?', d: 'Cannot meet due liabilities with available assets.', y: 'Conciliation possible within 45 days, else reorganisation', n: 'Mandat ad hoc, conciliation or safeguard' },
      { k: 'dec', t: 'Is a deal agreed with most creditors?', d: 'Accelerated safeguard needs a plan likely to win support.', y: 'Accelerated safeguard (two to four months)', n: 'Safeguard with observation period' }] }
  ],
  cmp: [
    { t: 'French security by stay risk', ic: 'lock', why: 'More dots = more of that feature.', cols: ['Instrument', 'Asset', 'Survives safeguard', 'Speed of enforcement'], rows: [['Fiducie-sûreté', 'Shares, receivables', 2, 3], ['Dailly assignment', 'Receivables', 3, 3], ['Nantissement', 'Shares, accounts', 0, 1], ['Hypothèque', 'Land', 0, 0]], key: 'Dots: 0 = none, 3 = high.', ch: [47] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Orpea (2023): accelerated safeguard, cross-class cram-down of shareholders.', 'Casino (2024): debt-for-equity under the new classes regime.', 'Atos (2024): accelerated safeguard for a listed group.'] }],
  jar: [['Cessation des paiements', 'French cash-flow insolvency', '45-day filing duty'], ['Mandat ad hoc', 'Confidential mediation', 'No stay'], ['Conciliation', 'Confidential negotiation with privilege', 'Up to five months'], ['Sauvegarde', 'Safeguard', 'Before insolvency'], ['Sauvegarde accélérée', 'Accelerated safeguard', 'From conciliation'], ['Redressement judiciaire', 'Judicial reorganisation', 'After cessation'], ['Liquidation judiciaire', 'Judicial liquidation', 'Terminal'], ['Nantissement', 'Pledge of intangibles', 'Shares, accounts'], ['Fiducie-sûreté', 'Security trust by title transfer', 'Outside the estate'], ['Bordereau Dailly', 'Receivables assignment slip', 'Banks only'], ['Superprivilège', 'Employee super-priority', 'Ahead of secured'], ['Agent des sûretés', 'Security agent', '2017 statute']],
  take: ['France has a banking monopoly: check who can lend.', 'Fiducie and Dailly are the strongest security; pledges are stayed.', 'Classes vote by two-thirds; cram-down exists since 2021.', 'Employees rank ahead of secured creditors.', 'No withholding on ordinary interest.'],
  quiz: [
    { q: 'What withholding tax applies to ordinary interest paid by a French borrower to a foreign bank?', o: ['0%', '15%', '25%', '75%'], a: 0, w: 'France has no withholding on ordinary interest; 75% applies only to non-cooperative states.' },
    { q: 'Which French security usually avoids the safeguard stay?', o: ['Fiducie-sûreté', 'Nantissement of shares', 'Hypothèque', 'Pledge of the business'], a: 0, w: 'Title is in the fiduciary, outside the debtor\'s estate, unless the debtor keeps use of the asset.' },
    { q: 'Within how many days of cessation des paiements must a French company file?', o: ['45 days', '21 days', '3 weeks', '6 months'], a: 0, w: 'The debtor must file within 45 days unless it has applied for conciliation.' },
    { q: 'What majority binds a French class?', o: ['Two-thirds of votes cast', '75% by value', 'Simple majority', 'Unanimity'], a: 0, w: 'Since the 2021 reform, two-thirds of the votes cast in each class.' }
  ]
}),
VIS.J({
  id: 'germany', t: 'Germany', short: 'Germany', ic: 'flag', img: 'dd-germany.webp', col: 3,
  tag: 'Accessory and non-accessory security, strict filing duties and the StaRUG.',
  why: 'German law separates accessory security (which follows the debt) from non-accessory security (Grundschuld, security transfers). Directors face criminal liability for late filing, and the StaRUG gives a cram-down tool without opening insolvency.',
  ch: [49, 50, 53, 54],
  stats: [
    ['Filing duty', '3 weeks', 'Illiquidity; six weeks for over-indebtedness'],
    ['Illiquidity gap', '10%', 'Gap over three weeks'],
    ['StaRUG group majority', '75%', 'Of voting rights in each group'],
    ['Stabilisation order', 'Up to 8 months', 'StaRUG'],
    ['Costs contribution', '9%', 'On collateral realised by the administrator'],
    ['Interest barrier', '30% EBITDA', 'EUR 3m safe harbour']
  ],
  ex: { t: 'Accessory versus non-accessory', sc: [
    { k: 'vs', t: 'Two families of German security', a: { t: 'Accessory', items: ['Pledge (Pfandrecht), Hypothek', 'Exists only with the secured claim', 'Transfers automatically with the loan', 'Needs parallel debt for a security agent'] }, b: { t: 'Non-accessory', items: ['Grundschuld, security transfer, security assignment', 'Independent of the claim', 'Security agent holds on trust (Treuhand)', 'Linked to the debt by a security purpose agreement'] }, cap: 'Accessory: follows the debt.', cap2: 'Non-accessory: held by the agent, linked by contract.' },
    { k: 'list', t: 'Getting into German insolvency', items: [['warn', 'Illiquidity: a gap of 10% or more lasting over three weeks'], ['layers', 'Over-indebtedness: negative going-concern forecast over 12 months'], ['clock', 'Imminent illiquidity: 24-month forecast; voluntary filing or StaRUG'], ['scale', 'Late filing: criminal liability and section 15b payment liability']] },
    { k: 'eq', t: 'Collateral realised by the administrator', parts: [['Proceeds of receivables', '100'], ['− assessment costs', '4%'], ['− realisation costs', '5% (or actual)'], ['= to secured lender', 'About 91']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Commercial lending needs a BaFin licence.', 'Cross-border lending without a German presence is generally permitted.', 'Funds can lend under KAGB rules.'] },
    { h: 'Security', ic: 'lock', b: ['Grundschuld over land, notarised and registered.', 'Security transfer of movables (Sicherungsübereignung).', 'Global assignment of receivables (Globalzession).', 'Share pledge over GmbH shares by notarial deed.'] },
    { h: 'Procedures', ic: 'gear', b: ['Regular insolvency with an administrator.', 'Self-administration and protective shield.', 'Insolvency plan; StaRUG pre-insolvency plan.'] },
    { h: 'Capital maintenance', ic: 'shield', b: ['Upstream security limited by sections 30 and 31 GmbHG.', 'Limitation language protects managing directors.'] }
  ],
  sec: [
    ['building', 'Real estate', ['Grundschuld, notarial deed and land register entry.', 'Non-accessory; enforce by forced sale or receivership.']],
    ['pie', 'GmbH shares', ['Notarised share pledge.', 'Public auction on enforcement; Selecta-style sales need care.']],
    ['coin', 'Receivables', ['Global assignment, undisclosed until enforcement.', 'Extended retention of title by suppliers can compete.']],
    ['gear', 'Movables and inventory', ['Security transfer with possession left to the borrower.', 'Room transfer for warehouses.']],
    ['bank', 'Accounts', ['Account pledge with notice to the account bank, waiving its AGB pledge.']]
  ],
  wht: [['Domestic rate (ordinary loan)', 0], ['Profit-participating loan', 26.375], ['Real estate secured, assessed', 15.825]],
  taxch: [54],
  tax: ['Onshore: German banks pay about 30% (corporate plus trade tax) on net income.', 'Offshore: no withholding on ordinary interest.', 'Profit-participating loans and convertibles bear 26.375% withholding.', 'Loans secured on German real estate: non-resident lender assessed at 15.825% on interest.', 'Trade tax add-back of 25% of interest for the borrower; 30% EBITDA barrier.'],
  drivers: [
    ['Non-accessory security with Treuhand', 'up', 'Survives transfers and holds for the syndicate.'],
    ['Administrator realises movables', 'down', '9% costs contribution and delay.'],
    ['Criminal filing duty', 'up', 'Forces early action; less value lost to delay.'],
    ['StaRUG cram-down', 'both', 'Can bind dissenting lenders, or help a majority impose a plan.'],
    ['Capital maintenance limits', 'down', 'Upstream guarantees capped to protect share capital.']
  ],
  flows: [
    { id: 'de-starug', t: 'StaRUG plan in outline', why: 'Pre-insolvency cram-down.', ch: [50], s: [
      { k: 'start', t: 'Imminent illiquidity', d: 'Not yet illiquid or over-indebted.' },
      { t: 'Debtor proposes a plan with groups', d: 'Secured, unsecured, shareholders.' },
      { k: 'dec', t: '75% of voting rights in each group?', d: 'Of all voting rights in the group.', y: 'Court confirms', n: 'Cross-class cram-down test' },
      { k: 'dec', t: 'Not worse off and majority of groups agree?', d: 'Including one non-equity, non-subordinated group.', y: 'Confirmation', n: 'Plan fails' }] }
  ],
  cmp: [
    { t: 'German procedures', ic: 'gear', why: 'More dots = more of that feature.', cols: ['Procedure', 'Debtor control', 'Binds secured', 'Confidentiality'], rows: [['StaRUG', 3, 3, 2], ['Protective shield', 3, 2, 0], ['Self-administration', 3, 2, 0], ['Regular insolvency', 0, 2, 0]], key: 'Dots: 0 = none, 3 = high.', ch: [49, 50] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Leoni (2023): StaRUG removed shareholders.', 'Varta (2024): StaRUG with shareholder cram-down.', 'Frankfurt Higher Regional Court (2026): recognition of an English plan under section 343 InsO.'] }],
  jar: [['Grundschuld', 'Non-accessory land charge', 'Most common land security'], ['Hypothek', 'Accessory mortgage', 'Rare in finance'], ['Sicherungsübereignung', 'Security transfer of movables', 'Possession stays with borrower'], ['Globalzession', 'Global assignment of receivables', 'Undisclosed'], ['Treuhand', 'Trust-like holding', 'For non-accessory security'], ['Zahlungsunfähigkeit', 'Illiquidity', '10% over three weeks'], ['Überschuldung', 'Over-indebtedness', '12-month forecast'], ['StaRUG', 'Stabilisation and Restructuring Act', '2021'], ['Schutzschirmverfahren', 'Protective shield', 'Up to three months'], ['Eigenverwaltung', 'Self-administration', 'Debtor in possession'], ['Kapitalerhaltung', 'Capital maintenance', 'Limits upstream security'], ['Sicherungszweckvereinbarung', 'Security purpose agreement', 'Links non-accessory security']],
  take: ['Accessory security follows the debt; non-accessory is held by the agent.', 'Filing within three weeks of illiquidity; criminal sanctions.', 'StaRUG: 75% of each group, with cram-down.', 'Administrator realises movables and takes 9% costs.', 'No withholding on ordinary interest; real estate-secured loans are taxed.'],
  quiz: [
    { q: 'Which German land security is non-accessory?', o: ['Grundschuld', 'Hypothek', 'Pfandrecht', 'Nantissement'], a: 0, w: 'The Grundschuld exists independently of the debt and is linked by the security purpose agreement.' },
    { q: 'Within how long must a German director file after illiquidity?', o: ['Three weeks', '45 days', 'Six months', 'No duty'], a: 0, w: 'Section 15a InsO: three weeks for illiquidity, six for over-indebtedness.' },
    { q: 'What majority does StaRUG need in each group?', o: ['75% of voting rights in the group', 'Two-thirds of votes cast', 'Simple majority', 'Unanimity'], a: 0, w: 'Measured against all voting rights in the group, not just those voting.' },
    { q: 'What cost does the administrator deduct from movable collateral it realises?', o: ['About 9%', '0%', '20%', '50%'], a: 0, w: 'Assessment 4% plus realisation 5%, or actual costs.' }
  ]
}),
VIS.J({
  id: 'dutch', t: 'The Netherlands', short: 'the Netherlands', ic: 'flag', img: 'dd-dutch.webp', col: 4,
  tag: 'Undisclosed pledges, secured creditors outside bankruptcy and the WHOA.',
  why: 'Dutch law treats secured creditors as separatists who can enforce as if there were no bankruptcy. The WHOA, since 2021, added a fast cram-down plan with no appeal, used by foreign groups. Selecta showed how fast a Dutch share pledge can be enforced.',
  ch: [51, 52, 53, 54],
  stats: [
    ['WHOA class majority', '⅔ of value voting', 'Classes by comparable rights'],
    ['WHOA stay', 'Up to 8 months', 'Court-ordered'],
    ['Cooling-off in bankruptcy', 'Up to 4 months', 'Stays secured enforcement'],
    ['Appeal against WHOA confirmation', 'None', 'Fast certainty'],
    ['Conditional withholding', '25.8%', 'Affiliates in low-tax or blacklisted states'],
    ['Interest cap', '24.5% EBITDA', 'Or EUR 1m']
  ],
  ex: { t: 'Why Dutch security is strong', sc: [
    { k: 'list', t: 'Separatist rights', items: [['lock', 'Pledgees and mortgagees enforce as if no bankruptcy (article 57 Fw)'], ['clock', 'Trustee can set a deadline and impose cooling-off up to four months'], ['coin', 'Undisclosed pledge over receivables registered with the tax authority'], ['pie', 'Share pledge sale by private auction with court approval']] },
    { k: 'vs', t: 'Disclosed versus undisclosed receivables pledge', a: { t: 'Undisclosed', items: ['Notarial deed or registration with the tax authority', 'Debtors not notified', 'Borrower collects', 'Notify on default'] }, b: { t: 'Disclosed', items: ['Notice to debtors', 'Pledgee collects directly', 'Stronger against set-off', 'Used on enforcement'] }, cap: 'Register, then notify on default.', cap2: 'Registration date fixes priority.' },
    { k: 'eq', t: 'WHOA in outline', parts: [['Debtor or expert proposes plan', 'Public or closed'], ['+ classes vote', 'Two-thirds of value voting'], ['+ court confirms', 'Best interests and absolute priority with deviations'], ['= binding plan', 'No appeal']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['No banking monopoly for corporate loans.', 'Consumer lending regulated.', 'Parallel debt used for security agents.'] },
    { h: 'Security', ic: 'lock', b: ['Right of pledge over movables, receivables and shares.', 'Right of mortgage over land, by notarial deed.', 'No floating charge, but all-asset pledges with future assets.'] },
    { h: 'Procedures', ic: 'gear', b: ['Faillissement (bankruptcy) with a curator.', 'Surseance (suspension of payments) with an administrator.', 'WHOA: debtor-led plan.'] },
    { h: 'Avoidance', ic: 'cycle', b: ['Actio pauliana for voluntary acts with knowledge of prejudice.', 'Presumptions within one year.', 'WHOA protects new financing from avoidance.'] }
  ],
  sec: [
    ['pie', 'Shares', ['Notarial share pledge; voting rights can pass to the pledgee.', 'Private sale with court approval (Selecta).']],
    ['coin', 'Receivables', ['Undisclosed pledge registered with the tax authority.', 'Quarterly top-up pledges for future receivables.']],
    ['gear', 'Movables', ['Non-possessory pledge by registered deed.']],
    ['building', 'Real estate', ['Mortgage by notarial deed, registered in the Kadaster.', 'Private sale with court approval.']],
    ['bank', 'Accounts', ['Pledge of claims against the account bank, with notice.']]
  ],
  wht: [['Domestic rate (unrelated lender)', 0], ['Affiliate in low-tax state', 25.8]],
  taxch: [54],
  tax: ['Onshore: Dutch lenders taxed at up to 25.8% on net profits.', 'Offshore unrelated lender: no withholding.', 'Conditional 25.8% withholding on interest to affiliates in low-tax (below 9%) or blacklisted states, including the UAE.', 'Earnings stripping: higher of EUR 1m and 24.5% of EBITDA.', 'Netherlands is a treaty-rich holding and lending hub.'],
  drivers: [
    ['Separatist status', 'up', 'Secured creditors enforce outside bankruptcy.'],
    ['Cooling-off period', 'down', 'Up to four months delay.'],
    ['WHOA cram-down', 'both', 'Fast plans, binding dissenting secured classes.'],
    ['No appeal', 'up', 'Certainty once confirmed.'],
    ['Undisclosed pledge registration', 'up', 'Cheap, quick and effective.']
  ],
  flows: [
    { id: 'nl-selecta', t: 'Enforcing a Dutch share pledge', why: 'The Selecta technique.', ch: [52], s: [
      { k: 'start', t: 'Event of Default', d: 'Under the facility agreement.' },
      { t: 'Pledgee applies for private sale approval', d: 'Article 3:251 BW.' },
      { k: 'dec', t: 'Court approves the sale price?', d: 'Fairness of the process and price.', y: 'Sell the HoldCo shares to the new owner', n: 'Public auction' },
      { t: 'Debt left in operating companies', d: 'Released or reinstated through the intercreditor.' }] }
  ],
  cmp: [
    { t: 'Dutch procedures', ic: 'gear', why: 'More dots = more of that feature.', cols: ['Procedure', 'Debtor control', 'Binds secured', 'Speed'], rows: [['WHOA', 3, 3, 3], ['Surseance', 2, 0, 1], ['Faillissement', 0, 0, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [51, 52] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Selecta (2020): share pledge enforcement.', 'Steinhoff (2023): WHOA for an international group.', 'Vroon (2022): WHOA with Model Law recognition.'] }],
  jar: [['Faillissement', 'Bankruptcy', 'Curator in charge'], ['Surseance van betaling', 'Suspension of payments', 'Unsecured only'], ['WHOA', 'Court confirmation of extrajudicial plans', '2021'], ['Separatist', 'Secured creditor outside bankruptcy', 'Article 57 Fw'], ['Afkoelingsperiode', 'Cooling-off', 'Up to four months'], ['Pandrecht', 'Right of pledge', 'Movables, receivables'], ['Hypotheekrecht', 'Right of mortgage', 'Land'], ['Stil pandrecht', 'Undisclosed pledge', 'Registered'], ['Actio pauliana', 'Avoidance action', 'Prejudice'], ['Curator', 'Bankruptcy trustee', 'Court appointed'], ['Kadaster', 'Land registry', 'Mortgages'], ['Parallel debt', 'Agent\'s own claim', 'Used in Dutch security']],
  take: ['Secured creditors are separatists: enforce outside bankruptcy.', 'Undisclosed receivables pledges are registered, then notified.', 'WHOA: two-thirds of value voting, no appeal.', 'Selecta shows fast share pledge enforcement.', 'No withholding except 25.8% to low-tax affiliates.'],
  quiz: [
    { q: 'How are Dutch secured creditors treated in bankruptcy?', o: ['As separatists who can enforce', 'As unsecured creditors', 'Stayed for the whole procedure', 'Paid after employees'], a: 0, w: 'Article 57 Fw, subject to a cooling-off of up to four months.' },
    { q: 'What majority does a WHOA class need?', o: ['Two-thirds of the value of those voting', '75% by value', 'Simple majority', 'Unanimity'], a: 0, w: 'Classes by comparable rights.' },
    { q: 'When does the Dutch 25.8% withholding apply?', o: ['Interest to affiliates in low-tax or blacklisted states', 'All interest', 'Interest to banks', 'Never'], a: 0, w: 'The conditional withholding tax since 2021.' },
    { q: 'Can a WHOA confirmation be appealed?', o: ['No', 'Yes, within eight days', 'Yes, to the Supreme Court', 'Only by shareholders'], a: 0, w: 'No appeal, giving certainty.' }
  ]
})
);
VIS.dd.push(
VIS.J({
  id: 'hkchina', t: 'Hong Kong and Mainland China', short: 'Hong Kong', ic: 'flag', img: 'dd-hkchina.webp', col: 5,
  tag: 'Common-law Hong Kong with no withholding; civil-law China with SAFE controls and the Zhongdeng registry.',
  why: 'Hong Kong is the offshore booking and holding layer for Chinese groups. Lenders take English-style security over Hong Kong and Cayman holding companies, while onshore Chinese assets sit behind SAFE rules and the Enterprise Bankruptcy Law. The developer collapses (Evergrande, Country Garden) showed how far apart the two layers are.',
  ch: [55, 56, 57, 68],
  stats: [
    ['Hong Kong charge registration', '1 month', 'Companies Registry'],
    ['Hong Kong statutory demand', 'HK$10,000', 'Winding-up threshold'],
    ['Hong Kong withholding on interest', '0%', 'Borrower deduction under section 16(2)'],
    ['China withholding (with VAT)', '~16.7%', '10% income tax plus 6% VAT and surcharges'],
    ['China treaty rate, HK lender', '7%', 'Beneficial owner'],
    ['Mainland related-party thin cap', '2:1', '5:1 for financial enterprises']
  ],
  ex: { t: 'Two layers, two laws', sc: [
    { k: 'vs', t: 'Offshore versus onshore', a: { t: 'Hong Kong and Cayman holding layer', items: ['English-style share charges and debentures', 'Schemes of arrangement', 'Common-law recognition', 'No withholding on interest'] }, b: { t: 'Mainland operating layer', items: ['Mortgages and pledges under the Civil Code', 'Zhongdeng registry for movables and receivables', 'SAFE registration for foreign debt', 'Reorganisation under the Enterprise Bankruptcy Law'] }, cap: 'Offshore lenders usually hold structurally subordinated claims.', cap2: 'Keepwell deeds are not guarantees.' },
    { k: 'list', t: 'Credit support from a Mainland parent', items: [['lock', 'Onshore guarantee for offshore debt: registered with SAFE (NDRL)'], ['hand', 'Keepwell deed: a promise to keep the issuer solvent, not a guarantee'], ['swap', 'Equity interest purchase undertaking'], ['bank', 'Standby letter of credit from a Chinese bank']] },
    { k: 'eq', t: 'China interest withholding', parts: [['Income tax', '10%'], ['+ VAT', '6%'], ['+ surcharges', 'About 0.7%'], ['= about 16.7%', 'Treaty cuts only the income tax to 7% for HK']] }
  ] },
  basics: [
    { h: 'Hong Kong', ic: 'scale', b: ['Common law; Companies (Winding Up and Miscellaneous Provisions) Ordinance.', 'No statutory corporate rescue; schemes and provisional liquidation.', 'Courts limit soft-touch provisional liquidation (Lamtex, Global Brands).'] },
    { h: 'Mainland lending rules', ic: 'bank', b: ['Foreign debt registered with SAFE; macro-prudential cap.', 'NDRC registration for medium and long-term foreign debt.', 'Cross-border security (NDRL and Neibao Waidai) registered.'] },
    { h: 'Mainland security', ic: 'lock', b: ['Civil Code 2021; floating mortgage over movables.', 'Zhongdeng (PBOC Credit Reference Center) unified registry since 2021.', 'Land use rights mortgages at the real estate registry.'] },
    { h: 'Mainland insolvency', ic: 'gear', b: ['Enterprise Bankruptcy Law 2006: reorganisation, settlement, liquidation.', 'Secured enforcement suspended in reorganisation.', 'Recognition of foreign proceedings by treaty or reciprocity; 2021 Mainland–HK mechanism.'] }
  ],
  sec: [
    ['pie', 'Offshore holding shares', ['Hong Kong or Cayman share charge; the main collateral for offshore lenders.', 'Hong Kong stamp duty 0.2% on enforcement transfers.']],
    ['layers', 'Hong Kong debenture', ['Fixed and floating charges; register within one month.']],
    ['building', 'Mainland land use rights', ['Mortgage registered at the real estate registration authority.', 'Foreign lenders usually reach these indirectly.']],
    ['coin', 'Mainland receivables', ['Pledge registered on Zhongdeng.']],
    ['hand', 'Cross-border guarantee', ['NDRL guarantee registered with SAFE within 15 working days.']]
  ],
  wht: [['Hong Kong', 0], ['China, domestic (with VAT)', 16.7], ['China, HK beneficial owner', 13.7], ['China, Singapore bank', 13.7]],
  whtsrc: 'From the primer, Asia-Pacific tax tables. China figures add 6% VAT plus surcharges to the income tax rate (10% domestic, 7% treaty)',
  taxch: [56, 57, 68],
  tax: ['Hong Kong onshore: lender taxed at 16.5% on net interest if the loan is booked in Hong Kong.', 'Hong Kong offshore: no withholding; an offshore lender with no HK involvement is not taxed.', 'China offshore: 10% income tax plus 6% VAT and surcharges; treaty cuts income tax to 7% for Hong Kong and Singapore banks, VAT stays.', 'China onshore: 25% corporate tax on net income.', 'Bond market interest for overseas institutions exempt until end-2027.'],
  drivers: [
    ['Offshore share charge', 'up', 'Fast enforcement at holding level.'],
    ['Structural subordination', 'down', 'Onshore creditors are paid first from operating assets.'],
    ['Keepwell deeds', 'down', 'Not guarantees; weak in enforcement.'],
    ['Mainland–HK recognition mechanism', 'up', 'Allows HK liquidators to seek recognition in pilot cities.'],
    ['Soft-touch provisional liquidation limits', 'down', 'HK courts will not allow PLs purely to restructure.']
  ],
  flows: [
    { id: 'hk-dev', t: 'A Chinese developer default', why: 'The offshore creditor path.', ch: [56], s: [
      { k: 'start', t: 'Offshore bonds and loans default', d: 'Issued by a Cayman company listed in Hong Kong.' },
      { t: 'Winding-up petition in Hong Kong', d: 'Statutory demand of HK$10,000.' },
      { k: 'dec', t: 'Scheme agreed with creditors?', d: 'Hong Kong scheme, often with a parallel scheme elsewhere.', y: 'Restructuring', n: 'Winding-up order (Evergrande, 2024)' },
      { t: 'Liquidators seek recognition onshore', d: 'Under the 2021 mechanism, with limited onshore reach.' }] }
  ],
  cmp: [
    { t: 'Hong Kong versus Mainland China', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Topic', 'Hong Kong', 'Mainland'], rows: [['Creditor friendliness', 'Common law', 3, 1], ['Floating security', 'Floating charge / floating mortgage', 3, 2], ['Foreign recognition', 'Common law / reciprocity', 2, 1], ['Withholding on interest', '0% / ~16.7%', 0, 3]], key: 'Dots: 0 = none, 3 = high.', ch: [55, 57] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Evergrande (2024): winding-up order in Hong Kong.', 'Country Garden (2025): offshore scheme.', 'Lamtex (2021) and Global Brands: limits on provisional liquidation.'] }],
  jar: [['Keepwell deed', 'Promise to keep issuer solvent', 'Not a guarantee'], ['NDRL', 'Neibao Waidai: onshore guarantee for offshore debt', 'SAFE registration'], ['SAFE', 'State Administration of Foreign Exchange', 'Foreign debt registration'], ['Zhongdeng', 'PBOC movables registry', 'Unified since 2021'], ['Provisional liquidator', 'Interim officeholder', 'HK'], ['Structural subordination', 'Creditors of a parent rank behind creditors of subsidiaries', 'Offshore debt'], ['VIE', 'Variable interest entity', 'Contractual control'], ['Section 16(2)', 'HK interest deduction rule', 'Borrower side'], ['EBL', 'Enterprise Bankruptcy Law', '2006'], ['Mainland–HK mechanism', 'Recognition pilot since 2021', 'Shanghai, Xiamen, Shenzhen'], ['Statutory demand', 'Winding-up trigger', 'HK$10,000'], ['Parallel scheme', 'Schemes in two jurisdictions', 'HK and Cayman']],
  take: ['Hong Kong: common law, no withholding, schemes and winding-up.', 'Offshore lenders are structurally subordinated to onshore creditors.', 'China: SAFE registration and Zhongdeng for movables.', 'China interest costs about 16.7%; treaty cuts only income tax.', 'Keepwell deeds are not guarantees.'],
  quiz: [
    { q: 'What is the withholding tax on interest paid by a Hong Kong borrower?', o: ['0%', '10%', '16.5%', '7%'], a: 0, w: 'Hong Kong does not withhold on interest.' },
    { q: 'What does a keepwell deed provide?', o: ['A promise to keep the issuer solvent, not a guarantee', 'A guarantee', 'A share pledge', 'A letter of credit'], a: 0, w: 'Courts have treated keepwells as contractual comfort with uncertain enforcement onshore.' },
    { q: 'Where is Mainland movable and receivables security registered?', o: ['Zhongdeng (PBOC CRC)', 'SAFE', 'The land registry', 'The Hong Kong Companies Registry'], a: 0, w: 'The unified movables registry since 2021.' },
    { q: 'Why is the treaty route less valuable in China?', o: ['VAT of 6% is not reduced by treaties', 'Treaties are void', 'The treaty rate is 25%', 'China has no treaties'], a: 0, w: 'The treaty cuts income tax to 7%, but VAT and surcharges remain.' }
  ]
}),
VIS.J({
  id: 'singapore', t: 'Singapore', short: 'Singapore', ic: 'flag', img: 'dd-singapore.webp', col: 6,
  tag: 'Asia\'s restructuring hub: super priority, cram-down and the Model Law.',
  why: 'The 2017 and IRDA 2018 reforms made Singapore the regional centre for schemes, with an automatic 30-day moratorium, rescue finance super priority and cross-class cram-down. Lenders get English-style security and a court that will bind dissenters.',
  ch: [60, 61, 68],
  stats: [
    ['Charge registration', '30 days', 'ACRA'],
    ['Automatic moratorium', '30 days', 'On application under section 64 IRDA'],
    ['Scheme majority', '75% value + majority number', 'Of each class'],
    ['Withholding on interest', '15%', 'Section 45, final tax'],
    ['Statutory demand', 'S$15,000', 'Insolvency threshold'],
    ['Preference look-back', '1 year', 'Two years connected; five years undervalue']
  ],
  ex: { t: 'The Singapore scheme toolkit', sc: [
    { k: 'list', t: 'What the IRDA added', items: [['shield', 'Automatic 30-day moratorium on application, extendable, with worldwide reach over the company'], ['coin', 'Rescue finance super priority, even priming existing security with adequate protection'], ['scale', 'Cross-class cram-down (section 70) with an aggregate majority'], ['gear', 'Pre-packaged schemes (section 71)'], ['globe', 'Model Law since 2017']] },
    { k: 'vs', t: 'Scheme versus judicial management', a: { t: 'Scheme', items: ['Debtor in control', 'Classes and court sanction', 'Moratorium on application', 'Used by foreign groups'] }, b: { t: 'Judicial management', items: ['Judicial manager replaces board', 'Statutory moratorium', 'Rescue or better realisation', 'Floating charge holder can veto in some cases'] }, cap: 'Schemes for financial restructuring.', cap2: 'JM when management must go.' },
    { k: 'eq', t: 'Withholding on a S$10m loan at 6%', parts: [['Interest', 'S$600,000'], ['× 15%', 'S$90,000 withheld'], ['Treaty bank (10%)', 'S$60,000'], ['Singapore bank', 'Nil']] }
  ] },
  basics: [
    { h: 'Architecture', ic: 'layers', b: ['Insolvency, Restructuring and Dissolution Act 2018 (in force 2020).', 'Companies Act for charges; SICC for international cases.', 'Common law with English roots.'] },
    { h: 'Lending regulation', ic: 'bank', b: ['Banking Act licence for deposit-taking; corporate lending by offshore lenders generally permitted.', 'Moneylenders Act applies to some non-bank lending, with exemptions for corporates.', 'No exchange control.'] },
    { h: 'Security', ic: 'lock', b: ['Debentures with fixed and floating charges.', 'Register within 30 days with ACRA.', 'Mortgages registered at the Singapore Land Authority.'] },
    { h: 'Cross-border', ic: 'globe', b: ['Model Law (Third Schedule IRDA).', 'Recognition limited in time by Article 23(9) (Blackstone v Standard Chartered).', 'Court-to-court cooperation, including with Indonesia (2026 MOU).'] }
  ],
  sec: [
    ['layers', 'Debenture', ['Fixed and floating charges over all assets.', 'Register with ACRA within 30 days.']],
    ['building', 'Real estate', ['Mortgage registered with the Singapore Land Authority.', 'Stamp duty capped at S$500.']],
    ['pie', 'Shares', ['Share charge with blank transfer forms; 0.2% stamp duty on enforcement.']],
    ['bank', 'Accounts', ['Account charge with notice and blocking.']],
    ['ship', 'Ships and aircraft', ['Registered ship mortgages; Cape Town Convention for aircraft.']]
  ],
  wht: [['Domestic rate', 15], ['Treaty (Japan, Korea, Malaysia)', 10], ['UK bank', 5], ['Singapore bank', 0], ['Qualifying debt securities', 0]],
  taxch: [61, 68],
  tax: ['Onshore: interest to Singapore banks and branches is not subject to withholding; taxed at 17% on net.', 'Offshore: 15% final withholding (section 45); section 12(6) deems interest Singapore-source.', 'Treaty: 10% most treaties, 5% UK banks; no treaty with the US or Hong Kong.', 'Qualifying debt securities exempt until 2028.', 'No thin cap, but transfer pricing on related loans.'],
  drivers: [
    ['Rescue finance super priority', 'down', 'New money can prime existing security with court approval.'],
    ['Cross-class cram-down', 'both', 'Can bind secured classes if not worse off.'],
    ['Strong common-law security', 'up', 'Fixed and floating charges as in England.'],
    ['Model Law recognition', 'up', 'Foreign proceedings recognised.'],
    ['One-year preference look-back', 'down', 'Longer than England\'s six months.']
  ],
  flows: [
    { id: 'sg-mor', t: 'Using the Singapore moratorium', why: 'Section 64 IRDA.', ch: [61], s: [
      { k: 'start', t: 'Company proposes a scheme', d: 'Or intends to.' },
      { t: 'Apply for a moratorium', d: 'Automatic 30 days on filing.' },
      { k: 'dec', t: 'Court extends?', d: 'Evidence of creditor support and a plan.', y: 'Moratorium continues; can have worldwide effect', n: 'Creditors free to enforce' },
      { t: 'Scheme vote and sanction', d: 'Cram-down available under section 70.' }] }
  ],
  cmp: [
    { t: 'Singapore versus Hong Kong schemes', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Feature', 'Singapore', 'Hong Kong'], rows: [['Moratorium', 'Automatic on application / none', 3, 0], ['Cram-down', 'Section 70 / none', 3, 0], ['Super priority finance', 'Yes / no', 3, 0], ['Model Law', 'Yes / no', 3, 0]], key: 'Dots: 0 = none, 3 = high.', ch: [61, 68] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Re Pacific Andes (2016): schemes for foreign groups.', 'Hyflux (2019): moratorium and super priority.', 'Blackstone v Standard Chartered: Model Law relief limits.'] }],
  jar: [['IRDA', 'Insolvency, Restructuring and Dissolution Act 2018', 'In force 2020'], ['ACRA', 'Accounting and Corporate Regulatory Authority', 'Charges registry'], ['Judicial management', 'Rescue procedure with an officeholder', 'Like administration'], ['Section 64', 'Moratorium on application', 'Automatic 30 days'], ['Section 70', 'Cross-class cram-down', 'Schemes'], ['Section 71', 'Pre-packaged scheme', 'No meeting'], ['Rescue finance', 'New money with priority', 'Section 67'], ['SICC', 'Singapore International Commercial Court', 'Cross-border'], ['Section 12(6)', 'Deemed source rule for interest', 'Tax'], ['QDS', 'Qualifying debt securities', 'Exemption to 2028'], ['Statutory demand', 'Insolvency trigger', 'S$15,000'], ['Moneylenders Act', 'Licensing for some lending', 'Exemptions']],
  take: ['Register charges within 30 days with ACRA.', 'Automatic 30-day moratorium on applying for a scheme.', 'Rescue finance can prime; cram-down under section 70.', 'Withholding 15%; Singapore banks receive gross; UK banks 5%.', 'Model Law since 2017.'],
  quiz: [
    { q: 'How long is the automatic moratorium on applying under section 64 IRDA?', o: ['30 days', '20 business days', '8 months', 'None'], a: 0, w: 'It runs automatically for 30 days, then the court can extend it.' },
    { q: 'What is the domestic withholding on interest to an offshore lender?', o: ['15%', '10%', '20%', '0%'], a: 0, w: 'Section 45, final tax; treaties reduce it.' },
    { q: 'Can rescue finance prime existing security in Singapore?', o: ['Yes, with court approval and adequate protection', 'Never', 'Only for banks', 'Only in liquidation'], a: 0, w: 'Section 67 IRDA.' },
    { q: 'Within how many days must a Singapore charge be registered?', o: ['30 days', '21 days', '60 days', 'One year'], a: 0, w: 'With ACRA.' }
  ]
}),
VIS.J({
  id: 'malindo', t: 'Malaysia and Indonesia', short: 'Malaysia', ic: 'flag', img: 'dd-malindo.webp', col: 7,
  tag: 'Common-law Malaysia with new Model Law; civil-law Indonesia with fidusia and PKPU.',
  why: 'Two neighbours, two systems. Malaysia follows English law and adopted the Model Law in 2026. Indonesia uses fidusia security by notarial deed and the PKPU suspension of payments, which creditors can start with just two creditors and one due debt.',
  ch: [62, 63, 68],
  stats: [
    ['Malaysia charge registration', '30 days', 'Companies Commission'],
    ['Malaysia statutory demand', 'RM50,000', 'Winding-up threshold'],
    ['Malaysia CVA moratorium', '28 days', 'Extendable'],
    ['Indonesia PKPU trigger', '2 creditors + 1 due debt', 'Low threshold'],
    ['Indonesia temporary PKPU', '45 days', 'Up to 270 days in total'],
    ['Indonesia withholding', '20%', '10% under the Singapore treaty']
  ],
  ex: { t: 'Indonesia PKPU', sc: [
    { k: 'eq', t: 'The PKPU timeline', parts: [['Temporary PKPU', '45 days on petition'], ['+ permanent PKPU', 'Up to 270 days total'], ['+ plan vote', 'Half in number, two-thirds unsecured value; separate secured vote'], ['Failure', 'Automatic bankruptcy']] },
    { k: 'vs', t: 'Malaysia versus Indonesia', a: { t: 'Malaysia', items: ['Common law; English-style debentures', 'Schemes with restraining orders; CVA; JM', 'Model Law in 2026', '15% withholding'] }, b: { t: 'Indonesia', items: ['Civil law; fidusia, hak tanggungan, pledges', 'PKPU and bankruptcy at the Commercial Court', 'No recognition of foreign judgments', '20% withholding'] }, cap: 'Malaysia: familiar security and schemes.', cap2: 'Indonesia: plan for local proceedings.' },
    { k: 'list', t: 'Indonesian security', items: [['building', 'Hak tanggungan: land mortgage, registered at the land office'], ['gear', 'Fidusia: fiduciary transfer of movables and receivables by notarial deed, registered online'], ['pie', 'Share pledge (gadai saham) recorded in the register'], ['bank', 'Account pledge']] }
  ] },
  basics: [
    { h: 'Malaysia', ic: 'scale', b: ['Companies Act 2016: schemes, CVA, judicial management.', 'Cross-Border Insolvency Act 2026: 63rd Model Law state.', 'Labuan offers an offshore lending centre.'] },
    { h: 'Indonesia lending rules', ic: 'bank', b: ['Offshore loans reported to Bank Indonesia; prudential hedging rules.', 'Indonesian language requirement for contracts (Law 24/2009).', 'Foreign judgments not enforced; arbitration preferred.'] },
    { h: 'Indonesian insolvency', ic: 'gear', b: ['Bankruptcy and PKPU Law 37/2004.', 'Low entry threshold: two creditors and one due debt.', 'Secured stayed up to 90 days.'] },
    { h: 'Cross-border', ic: 'globe', b: ['Malaysia: Model Law from 2026.', 'Indonesia: no Model Law; 2026 court MOU with Singapore.'] }
  ],
  sec: [
    ['layers', 'Malaysia debenture', ['Fixed and floating charges; register within 30 days.']],
    ['building', 'Malaysia land', ['Registered charge under the National Land Code; 0.5% stamp duty on principal instrument with remissions.']],
    ['building', 'Indonesia land', ['Hak tanggungan by deed before a land deed official.']],
    ['gear', 'Indonesia movables and receivables', ['Fidusia by notarial deed, registered online.', 'Executorial title allows enforcement without a court judgment.']],
    ['pie', 'Indonesia shares', ['Share pledge with power of attorney to sell.']]
  ],
  wht: [['Malaysia domestic', 15], ['Malaysia treaty', 10], ['Indonesia domestic', 20], ['Indonesia via Singapore', 10]],
  taxch: [62, 63, 68],
  tax: ['Malaysia onshore: 24% on net income.', 'Malaysia offshore: 15% final withholding (section 109); 10% under most treaties; no US treaty relief.', 'Indonesia onshore: interest to Indonesian banks not withheld.', 'Indonesia offshore: 20% (Article 26); 10% under the Singapore treaty with a valid DGT form.', 'Indonesia thin cap 4:1; Malaysia earnings stripping 20% of tax EBITDA.'],
  drivers: [
    ['Malaysian Model Law', 'up', 'Recognition of foreign proceedings from 2026.'],
    ['Indonesian PKPU low threshold', 'down', 'Any two creditors can start it, including hostile ones.'],
    ['Fidusia executorial title', 'up', 'Enforcement without a judgment.'],
    ['No foreign judgment recognition in Indonesia', 'down', 'Litigate or arbitrate locally.'],
    ['Language requirement', 'down', 'Bahasa versions needed for Indonesian contracts.']
  ],
  flows: [
    { id: 'id-pkpu', t: 'PKPU from the lender\'s side', why: 'Indonesian suspension of payments.', ch: [63], s: [
      { k: 'start', t: 'Petition by debtor or creditors', d: 'Two creditors, one due debt.' },
      { t: 'Temporary PKPU within days', d: '45 days; administrators appointed.' },
      { t: 'Verify claims and negotiate', d: 'Secured creditors stayed up to 90 days.' },
      { k: 'dec', t: 'Plan approved?', d: 'Unsecured and secured votes.', y: 'Homologation, binding', n: 'Bankruptcy follows' }] }
  ],
  cmp: [
    { t: 'Malaysia versus Indonesia', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Topic', 'Malaysia', 'Indonesia'], rows: [['Security flexibility', 'Debenture / fidusia', 3, 2], ['Rescue predictability', 'Schemes / PKPU', 2, 1], ['Foreign recognition', 'Model Law / none', 3, 0], ['Withholding', '15% / 20%', 2, 3]], key: 'Dots: 0 = none, 3 = high.', ch: [62, 63] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Sritex (2024–2025): PKPU and bankruptcy of a textile group.', 'Garuda (2022): PKPU plan with foreign lessors.'] }],
  jar: [['PKPU', 'Suspension of debt payment obligations', 'Indonesia'], ['Fidusia', 'Fiduciary transfer of ownership', 'Notarial deed'], ['Hak tanggungan', 'Indonesian land mortgage', 'Land office'], ['Gadai saham', 'Share pledge', 'Indonesia'], ['Homologasi', 'Court ratification of a PKPU plan', 'Binding'], ['DGT form', 'Certificate of domicile for treaty relief', 'Indonesia'], ['CVA', 'Corporate voluntary arrangement', 'Malaysia'], ['Restraining order', 'Court stay for schemes', 'Malaysia'], ['Labuan', 'Malaysian offshore centre', 'Tax regime'], ['National Land Code', 'Malaysian land law', 'Charges'], ['Article 26', 'Indonesian withholding article', '20%'], ['Section 109', 'Malaysian withholding section', '15%']],
  take: ['Malaysia: English-style security, schemes, Model Law since 2026.', 'Indonesia: fidusia by notarial deed and hak tanggungan over land.', 'PKPU starts with two creditors and one due debt.', 'Indonesia does not enforce foreign judgments.', 'Withholding: Malaysia 15%, Indonesia 20%, both 10% via Singapore.'],
  quiz: [
    { q: 'What is the minimum to start an Indonesian PKPU?', o: ['Two creditors and one due debt', 'A statutory demand of Rp 1 billion', 'Court finding of insolvency', 'Majority creditor consent'], a: 0, w: 'The low threshold makes hostile petitions possible.' },
    { q: 'How is Indonesian fidusia created?', o: ['Notarial deed and online registration', 'Possession', 'Board resolution only', 'Filing with OJK'], a: 0, w: 'The certificate carries executorial title.' },
    { q: 'When did Malaysia adopt the Model Law?', o: ['2026', '2017', '2008', 'Not yet'], a: 0, w: 'Cross-Border Insolvency Act 2026.' },
    { q: 'What withholding applies under the Indonesia–Singapore treaty?', o: ['10%', '20%', '0%', '15%'], a: 0, w: 'With a valid DGT form.' }
  ]
}),
VIS.J({
  id: 'australia', t: 'Australia', short: 'Australia', ic: 'flag', img: 'dd-australia.webp', col: 0,
  tag: 'The PPSA, voluntary administration and the 13-day decision window.',
  why: 'Australia combines a US-style functional security regime (the PPSA) with English-style insolvency. A secured lender over substantially all assets has 13 business days to enforce once voluntary administration starts, and the section 128F exemption makes syndicated loans withholding-free.',
  ch: [64, 65, 68],
  stats: [
    ['Decision period, all-asset secured', '13 business days', 'After VA appointment'],
    ['PPSR registration', 'Within 20 business days', 'For some transactions, to avoid vesting'],
    ['Withholding on interest', '10%', 'Section 128B, final tax'],
    ['Section 128F', '0%', 'Public offer test for bonds and syndicated loans'],
    ['Unfair preference look-back', '6 months', 'Four years related'],
    ['Interest limit', '30% tax EBITDA', 'Fixed ratio test']
  ],
  ex: { t: 'The PPSA in brief', sc: [
    { k: 'eq', t: 'Functional approach', parts: [['Substance over form', 'Leases, retention of title and consignments are security interests'], ['+ attachment', 'Value, rights, security agreement'], ['+ PPSR registration', 'Perfects most collateral'], ['= priority', 'First to register; PMSI super-priority']] },
    { k: 'vs', t: 'Voluntary administration versus receivership', a: { t: 'Voluntary administration', items: ['Administrator appointed by directors or secured creditor', 'Automatic moratorium', 'Second creditors meeting votes on DOCA', 'All-asset secured creditor has 13 business days'] }, b: { t: 'Receivership', items: ['Appointed by the secured creditor', 'Realises secured assets', 'Can run with VA if appointed within the decision period', 'Duty to get market value'] }, cap: 'Decide within 13 business days.', cap2: 'Appoint a receiver or be bound by the moratorium.' },
    { k: 'list', t: 'The vesting trap', items: [['warn', 'Unperfected security vests in the grantor on insolvency (section 267)'], ['clock', 'Late registration can also vest (section 588FL)'], ['lock', 'Register before or within 20 business days of the agreement'], ['target', 'Search the PPSR before lending']] }
  ] },
  basics: [
    { h: 'Architecture', ic: 'layers', b: ['Corporations Act 2001 Chapter 5; Personal Property Securities Act 2009.', 'Federal Court and state Supreme Courts.', 'ASIC regulates insolvency practitioners.'] },
    { h: 'Lending regulation', ic: 'bank', b: ['Banking licence for deposit-taking; non-bank corporate lending broadly open.', 'APRA prudential rules for banks.', 'FIRB for some security over land.'] },
    { h: 'Insolvency', ic: 'gear', b: ['Voluntary administration and DOCA; liquidation; receivership.', 'Schemes of arrangement; small business restructuring.', 'Safe harbour for directors pursuing a better outcome.'] },
    { h: 'Cross-border', ic: 'globe', b: ['Model Law since 2008.', 'Ipso facto stay since 2018.'] }
  ],
  sec: [
    ['layers', 'General security deed', ['All present and after-acquired property.', 'Registered on the PPSR.']],
    ['building', 'Real estate', ['Registered mortgage under state Torrens systems.', 'No mortgage duty in any state; landholder duty on enforcement.']],
    ['pie', 'Shares', ['Specific security deed; control for investment instruments.']],
    ['bank', 'Accounts', ['Control by the account bank gives priority.']],
    ['gear', 'Inventory and equipment', ['PMSI for suppliers; register in time.']]
  ],
  wht: [['Domestic rate', 10], ['Section 128F', 0], ['Treaty, unrelated financial institution', 0], ['Singapore treaty', 10]],
  taxch: [65, 68],
  tax: ['Onshore: Australian banks and PEs taxed at 30% on net; no withholding.', 'Offshore: 10% final withholding (section 128B).', 'Section 128F public offer test exempts bonds and syndicated loans; not for associates.', 'Modern treaties (US, UK, Japan, France, Germany) give 0% to unrelated financial institutions.', 'Fixed ratio test caps net debt deductions at 30% of tax EBITDA.'],
  drivers: [
    ['13-business-day decision window', 'up', 'All-asset secured lender can enforce despite the VA.'],
    ['PPSA vesting rule', 'down', 'Unregistered security vests in the grantor.'],
    ['Ipso facto stay', 'down', 'Since 2018 counterparties cannot terminate for the VA.'],
    ['Section 128F', 'up', 'Syndicated loans free of withholding.'],
    ['Director safe harbour', 'both', 'Encourages early restructuring rather than VA.']
  ],
  flows: [
    { id: 'au-va', t: 'Voluntary administration timeline', why: 'From appointment to DOCA.', ch: [65], s: [
      { k: 'start', t: 'Administrator appointed', d: 'Moratorium starts.' },
      { k: 'dec', t: 'All-asset secured creditor enforces within 13 business days?', d: 'Decision period.', y: 'Receiver appointed; enforcement continues', n: 'Bound by the moratorium' },
      { t: 'First meeting within 8 business days', d: 'Committee of inspection.' },
      { t: 'Second meeting', d: 'Usually within 25 business days; DOCA, liquidation or return to directors.' }] }
  ],
  cmp: [
    { t: 'PPSA versus Article 9', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Feature', 'Australia', 'US'], rows: [['Functional approach', 'PPSA / UCC', 3, 3], ['Single national register', 'PPSR / state filings', 3, 1], ['Vesting on insolvency', 'Section 267 / strong-arm', 3, 2], ['Covers land', 'No / no', 0, 0]], key: 'Dots: 0 = none, 3 = high.', ch: [64] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Virgin Australia (2020): VA and sale.', 'Re Ten Network (2017): VA and receivership.', 'Arrium (2016).'] }],
  jar: [['PPSA', 'Personal Property Securities Act 2009', 'Functional approach'], ['PPSR', 'Personal Property Securities Register', 'National'], ['GSD', 'General security deed', 'All-asset'], ['VA', 'Voluntary administration', 'Part 5.3A'], ['DOCA', 'Deed of company arrangement', 'VA outcome'], ['Decision period', '13 business days', 'All-asset secured'], ['Vesting', 'Unperfected security passes to grantor', 'Section 267'], ['PMSI', 'Purchase-money security interest', 'Super-priority'], ['Section 128F', 'Public offer test', 'WHT exemption'], ['Safe harbour', 'Director protection for restructuring', 'Section 588GA'], ['Ipso facto stay', 'Ban on termination for insolvency', '2018'], ['Torrens', 'Title-by-registration system', 'Land']],
  take: ['PPSA: substance over form; register on the PPSR.', 'Unperfected security vests in the grantor.', 'All-asset secured lender has 13 business days in a VA.', 'Withholding 10%; section 128F and treaties take it to 0%.', 'No mortgage duty in any state.'],
  quiz: [
    { q: 'How long does a secured creditor over substantially all assets have to enforce after a VA starts?', o: ['13 business days', '30 days', '20 business days', '8 weeks'], a: 0, w: 'The decision period.' },
    { q: 'What happens to an unperfected PPSA security interest on insolvency?', o: ['It vests in the grantor', 'It becomes preferential', 'It survives', 'It converts to a floating charge'], a: 0, w: 'Section 267.' },
    { q: 'Which exemption removes withholding on Australian syndicated loans?', o: ['Section 128F', 'Section 128B', 'Portfolio interest', 'Section 12(6)'], a: 0, w: 'The public offer test.' },
    { q: 'What is the Australian domestic withholding on interest?', o: ['10%', '15%', '20%', '30%'], a: 0, w: 'Section 128B, final tax.' }
  ]
}),
VIS.J({
  id: 'india', t: 'India', short: 'India', ic: 'flag', img: 'dd-india.webp', col: 1,
  tag: 'ECB rules, SARFAESI and the IBC: creditor-in-control insolvency.',
  why: 'India\'s 2016 Insolvency and Bankruptcy Code moved control to a committee of financial creditors. Offshore lenders face External Commercial Borrowing rules, CHG-1 filings and CERSAI, and a 20% withholding that treaties cut to as little as 5%.',
  ch: [66, 67, 68],
  stats: [
    ['IBC default threshold', 'Rs 1 crore', 'Section 4'],
    ['CoC approval', '66%', 'Of voting share'],
    ['CIRP outer limit', '330 days', 'Including litigation'],
    ['Charge filing', '30 days', 'CHG-1; plus 60 days with fees'],
    ['Withholding on ECB interest', '20%', 'Plus surcharge and cess'],
    ['UAE bank treaty rate', '5%', 'Mauritius 7.5%']
  ],
  ex: { t: 'The IBC in four steps', sc: [
    { k: 'eq', t: 'CIRP', parts: [['Admission', 'Default of Rs 1 crore; NCLT admits'], ['+ moratorium', 'Section 14 stays all enforcement'], ['+ resolution professional', 'Replaces the board; CoC of financial creditors'], ['= plan or liquidation', '66% of CoC; dissenters get at least liquidation value']] },
    { k: 'vs', t: 'SARFAESI versus IBC', a: { t: 'SARFAESI', items: ['Out-of-court enforcement for banks and ARCs', '60-day notice then possession', 'Individual remedy', 'Not available to most offshore lenders directly'] }, b: { t: 'IBC', items: ['Collective', 'Any financial creditor can file', 'Moratorium stops SARFAESI', 'CoC decides'] }, cap: 'SARFAESI for one secured lender.', cap2: 'IBC for the whole capital structure.' },
    { k: 'list', t: 'ECB basics', items: [['bank', 'Automatic route within limits; approval route above'], ['percent', 'All-in cost ceiling over benchmark'], ['warn', 'End-use restrictions (no real estate, capital markets)'], ['book', 'Loan registration number from the RBI before drawdown']] }
  ] },
  basics: [
    { h: 'Architecture', ic: 'layers', b: ['Insolvency and Bankruptcy Code 2016; NCLT and NCLAT.', 'SARFAESI Act 2002 for secured enforcement.', 'FEMA and the RBI ECB framework.'] },
    { h: 'Security', ic: 'lock', b: ['Hypothecation of movables; pledge; mortgage.', 'CHG-1 with the Registrar of Companies within 30 days.', 'CERSAI registration; stamp duty by state.'] },
    { h: 'Inside the IBC', ic: 'gear', b: ['Committee of creditors of financial creditors.', 'Section 29A bars promoters from bidding.', 'Swiss Challenge Auctions and 2026 amendments.'] },
    { h: 'Cross-border', ic: 'globe', b: ['No Model Law yet; sections 234 and 235.', 'Jet Airways used ad hoc cross-border protocols.'] }
  ],
  sec: [
    ['building', 'Real estate', ['Mortgage by deposit of title deeds or registered mortgage.', 'Offshore lenders need RBI permission for land security; use an Indian security trustee.']],
    ['gear', 'Movables', ['Hypothecation deed; CHG-1 and CERSAI.']],
    ['pie', 'Shares', ['Pledge in demat form through the depository.']],
    ['bank', 'Accounts', ['Escrow and lien on accounts with notice.']],
    ['umbrella', 'Security trustee', ['Indian security trustee holds for offshore lenders.']]
  ],
  wht: [['Domestic rate', 20], ['Singapore, US, UK bank', 10], ['Mauritius', 7.5], ['UAE bank', 5]],
  taxch: [67, 68],
  tax: ['Onshore: resident lenders taxed on net income under the Income-tax Act 2025.', 'Offshore: 20% plus surcharge and cess on ECB interest (section 393(2)).', 'Treaty routes: UAE banks 5%, Mauritius 7.5%, Singapore, US and UK banks 10%.', 'The concessional 5% (former section 194LC) lapsed in 2023 except some IFSC bonds.', 'Interest to associated non-residents capped at 30% of EBITDA above Rs 1 crore.'],
  drivers: [
    ['Creditor-in-control CIRP', 'up', 'Financial creditors decide the plan.'],
    ['Liquidation-value floor for dissenters', 'up', 'Section 30(2) protects dissenting financial creditors.'],
    ['Delays beyond 330 days', 'down', 'Litigation still stretches timelines.'],
    ['ECB end-use and cost limits', 'down', 'Restrict what offshore lenders can finance.'],
    ['Section 29A', 'both', 'Bars promoters, narrowing the buyer pool.']
  ],
  flows: [
    { id: 'in-cirp', t: 'A financial creditor files under the IBC', why: 'Section 7.', ch: [67], s: [
      { k: 'start', t: 'Default of Rs 1 crore or more', d: 'Financial debt.' },
      { k: 'dec', t: 'NCLT admits?', d: 'Default proved (Innoventive, 2017).', y: 'Moratorium and resolution professional', n: 'Rejected' },
      { t: 'CoC invites resolution plans', d: 'Eligibility under section 29A.' },
      { k: 'dec', t: '66% of CoC approves?', d: 'Commercial wisdom is respected (Essar Steel, 2019).', y: 'NCLT approval', n: 'Liquidation' }] }
  ],
  cmp: [
    { t: 'Indian enforcement routes', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Route', 'Speed', 'Lender control', 'Available to offshore lender'], rows: [['IBC CIRP', 1, 3, 3], ['SARFAESI', 2, 3, 1], ['Debt Recovery Tribunal', 1, 1, 1], ['Civil suit', 0, 1, 3]], key: 'Dots: 0 = none, 3 = high.', ch: [66, 67] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Essar Steel (2019): CoC commercial wisdom.', 'Swiss Ribbons (2019): IBC constitutional.', 'Jet Airways: cross-border protocol.'] }],
  jar: [['IBC', 'Insolvency and Bankruptcy Code 2016', 'Collective'], ['CIRP', 'Corporate insolvency resolution process', '330 days'], ['CoC', 'Committee of creditors', '66%'], ['NCLT', 'National Company Law Tribunal', 'Adjudicates'], ['RP', 'Resolution professional', 'Runs the company'], ['Section 29A', 'Ineligible bidders', 'Promoters'], ['SARFAESI', 'Out-of-court secured enforcement', '2002'], ['ECB', 'External commercial borrowing', 'RBI rules'], ['CHG-1', 'Charge filing form', '30 days'], ['CERSAI', 'Central registry of security interests', 'Online'], ['Hypothecation', 'Charge on movables without possession', 'Common'], ['ARC', 'Asset reconstruction company', 'Buys bad loans']],
  take: ['IBC: Rs 1 crore default, moratorium, CoC at 66%.', 'Dissenters get at least liquidation value.', 'CHG-1 within 30 days, plus CERSAI.', 'ECB rules limit end use and cost.', 'Withholding 20%; UAE banks 5%, Mauritius 7.5%, Singapore 10%.'],
  quiz: [
    { q: 'What majority of the CoC approves an Indian resolution plan?', o: ['66%', '75%', '51%', '90%'], a: 0, w: 'Section 30(4).' },
    { q: 'What is the IBC default threshold?', o: ['Rs 1 crore', 'Rs 1 lakh', 'Rs 10 crore', 'Any default'], a: 0, w: 'Raised from Rs 1 lakh in 2020.' },
    { q: 'Which treaty route gives the lowest withholding to a bank lender into India?', o: ['UAE, 5%', 'Singapore, 10%', 'US, 15%', 'Mauritius, 7.5%'], a: 0, w: 'The UAE treaty gives 5% for banks.' },
    { q: 'Where is a charge over an Indian company filed?', o: ['Registrar of Companies by CHG-1, plus CERSAI', 'RBI only', 'SEBI', 'NCLT'], a: 0, w: 'Within 30 days, extendable by 60 with fees.' }
  ]
})
);
VIS.dd.push(
VIS.J({
  id: 'japkor', t: 'Japan and Korea', short: 'Japan', ic: 'flag', img: 'dd-japkor.webp', col: 2,
  tag: 'Four Japanese procedures, Korean rehabilitation and creditor-led workouts.',
  why: 'Japan and Korea are civil-law systems with strong courts and bank-led workouts. Secured creditors in Japan sit outside civil rehabilitation but inside corporate reorganisation. Korea combines court rehabilitation with the creditor-led CRPA workout.',
  ch: [58, 59, 68],
  stats: [
    ['Japan withholding', '20.42%', '0% under US and UK treaties'],
    ['Korea withholding (loans)', '22%', '10–12% under most treaties'],
    ['Japan security registration tax', '0.4%', 'Of the secured or maximum amount'],
    ['Korea CRPA workout', '75%', 'Of financial creditors\' claims'],
    ['Japan thin cap', '3:1', 'Earnings stripping 20%'],
    ['Korea thin cap', '2:1', '6:1 for financial institutions']
  ],
  ex: { t: 'Japan\'s procedures', sc: [
    { k: 'list', t: 'Four court procedures and one new tool', items: [['gear', 'Civil rehabilitation: debtor in possession; secured creditors outside'], ['shield', 'Corporate reorganisation: trustee; secured creditors bound'], ['flag', 'Bankruptcy and special liquidation'], ['hand', 'Turnaround ADR: out-of-court, bank-led'], ['star', 'Early Business Recovery Act: three-quarters of financial creditors']] },
    { k: 'vs', t: 'Japan versus Korea', a: { t: 'Japan', items: ['Separate rights for secured in civil rehabilitation', 'Court can stop enforcement for a time', 'Model Law 2000 (modified)', '0% treaty route for US and UK lenders'] }, b: { t: 'Korea', items: ['Rehabilitation binds secured', 'CRPA workouts for financial creditors', 'Model Law 2006 (modified)', '22% withholding; 10–12% treaties'] }, cap: 'Japan: choose the procedure to choose the lender\'s fate.', cap2: 'Korea: banks lead workouts.' },
    { k: 'eq', t: 'Japan interest withholding', parts: [['Domestic', '20.42%'], ['US or UK treaty', '0%'], ['Most other treaties', '10%'], ['JGB and Euro-yen', 'Exempt']] }
  ] },
  basics: [
    { h: 'Japanese security', ic: 'lock', b: ['Mortgage and revolving mortgage (ne-teitoken) over land.', 'Security assignment of receivables, perfected by registration or notice.', 'Share pledge; security transfer of movables.'] },
    { h: 'Korean security', ic: 'lock', b: ['Mortgage and maximum-amount mortgage (geun-jeodang).', 'Pledges and security transfers.', 'Registration and education tax about 0.24%.'] },
    { h: 'Korean procedures', ic: 'gear', b: ['Rehabilitation under the Debtor Rehabilitation and Bankruptcy Act.', 'Management as custodian.', 'CRPA workout bound by 75% of financial creditors.'] },
    { h: 'Cross-border', ic: 'globe', b: ['Japan: Model Law 2000 (modified).', 'Korea: Model Law 2006 (modified).'] }
  ],
  sec: [
    ['building', 'Real estate', ['Japan: revolving mortgage; 0.4% registration and licence tax.', 'Korea: maximum-amount mortgage; about 0.24%.']],
    ['coin', 'Receivables', ['Security assignment registered under the special act (Japan).']],
    ['pie', 'Shares', ['Share pledge or security assignment.']],
    ['gear', 'Movables', ['Security transfer; movables registration in Japan.']],
    ['bank', 'Deposits', ['Pledge with consent of the bank.']]
  ],
  wht: [['Japan domestic', 20.42], ['Japan, US or UK treaty', 0], ['Japan, other treaties', 10], ['Korea domestic', 22], ['Korea treaties', 11]],
  whtsrc: 'From the primer, Asia-Pacific tax tables. Korea treaty shown as midpoint of 10–12%',
  taxch: [58, 59, 68],
  tax: ['Japan onshore: branch taxed about 30–31% on net; no withholding.', 'Japan offshore: 20.42%; 0% under US and UK treaties and for financial institutions under several European treaties.', 'Korea onshore: branch taxed up to 24% plus local tax.', 'Korea offshore: 22% on loans; 10–12% under most treaties.', 'Thin cap Japan 3:1; Korea 2:1 (6:1 financial), excess as deemed dividends.'],
  drivers: [
    ['Secured outside Japanese civil rehabilitation', 'up', 'Separate rights to enforce.'],
    ['Corporate reorganisation binds secured', 'down', 'Stayed and voted.'],
    ['Bank-led workouts', 'both', 'Main banks carry influence.'],
    ['0% treaty route into Japan', 'up', 'US and UK lenders lend gross.'],
    ['Korean rehabilitation cram-down', 'down', 'Article 244.']
  ],
  flows: [
    { id: 'jp-choice', t: 'Which Japanese procedure?', why: 'The lender\'s fate depends on it.', ch: [58], s: [
      { k: 'start', t: 'Debtor in distress', d: 'Large company with secured debt.' },
      { k: 'dec', t: 'Must secured creditors be bound?', d: 'Asset-heavy business.', y: 'Corporate reorganisation', n: 'Civil rehabilitation' },
      { k: 'dec', t: 'Financial creditors only?', d: 'Trade creditors untouched.', y: 'Turnaround ADR or Early Business Recovery Act', n: 'Court procedure' }] }
  ],
  cmp: [
    { t: 'Japanese procedures', ic: 'gear', why: 'More dots = more of that feature.', cols: ['Procedure', 'Debtor control', 'Binds secured', 'Speed'], rows: [['Civil rehabilitation', 3, 0, 2], ['Corporate reorganisation', 1, 3, 1], ['Turnaround ADR', 3, 0, 3], ['Bankruptcy', 0, 0, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [58] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Japan Airlines (2010): corporate reorganisation.', 'Takata (2017): civil rehabilitation with US Chapter 11.', 'Korea Ssangyong Motor (2021): rehabilitation sale.'] }],
  jar: [['Civil rehabilitation', 'Minji saisei', 'DIP'], ['Corporate reorganisation', 'Kaisha kosei', 'Trustee'], ['Turnaround ADR', 'Out-of-court workout', 'Japan'], ['Ne-teitoken', 'Revolving mortgage', 'Japan'], ['Separate right', 'Betsujoken', 'Secured outside procedure'], ['Geun-jeodang', 'Maximum-amount mortgage', 'Korea'], ['DRBA', 'Debtor Rehabilitation and Bankruptcy Act', 'Korea'], ['CRPA', 'Corporate Restructuring Promotion Act', 'Korean workout'], ['Custodian', 'Management in Korean rehabilitation', 'DIP'], ['Early Business Recovery Act', 'Japan financial-creditor tool', 'Three-quarters by value'], ['Registration and licence tax', 'Japanese security cost', '0.4%'], ['Earnings stripping', 'Interest limit', '20% Japan']],
  take: ['Japan: secured creditors outside civil rehabilitation, inside reorganisation.', 'Korea: rehabilitation binds secured; CRPA at 75% of financial creditors.', 'Japan withholding 20.42%, 0% for US and UK lenders.', 'Korea withholding 22%, treaties 10–12%.', 'Both are Model Law states with modifications.'],
  quiz: [
    { q: 'Are Japanese secured creditors bound in civil rehabilitation?', o: ['No, they hold separate rights', 'Yes, always', 'Only banks', 'Only in Tokyo'], a: 0, w: 'Betsujoken lets them enforce outside, subject to temporary stop orders.' },
    { q: 'What is Japan\'s treaty withholding for US lenders?', o: ['0%', '10%', '20.42%', '15%'], a: 0, w: 'The US–Japan treaty exempts interest.' },
    { q: 'What binds a Korean CRPA workout?', o: ['75% of financial creditors\' claims', '66% of all creditors', 'Unanimity', 'Court order alone'], a: 0, w: 'Creditor-led workout.' },
    { q: 'Korean domestic withholding on loan interest?', o: ['22%', '15.4%', '10%', '30%'], a: 0, w: 'Bonds 15.4%.' }
  ]
}),
VIS.J({
  id: 'thailand', t: 'Thailand', short: 'Thailand', ic: 'flag', img: 'dd-thailand.webp', col: 3,
  tag: 'Business security, named-lender mortgages and court-led rehabilitation.',
  why: 'Thailand has no floating charge for most lenders; the Business Security Act 2015 allows all-asset security only to financial institutions. Land mortgages must name each lender, so security agents are awkward. Rehabilitation binds secured creditors with a bankruptcy floor.',
  ch: [69, 70, 79],
  stats: [
    ['Interest cap, non-financial lender', '15%', 'Civil and Commercial Code'],
    ['Withholding on interest', '15%', 'Usually 10% for treaty banks'],
    ['Specific business tax', '3.3%', 'On gross interest for onshore lenders'],
    ['Preference look-back', '3 months', 'One year for insiders'],
    ['Mortgage registration fee cap', 'THB 200,000', 'Stamp duty capped at THB 10,000'],
    ['Rehabilitation majority', '⅔ in all classes', 'Or one class plus half overall']
  ],
  ex: { t: 'Thai security', sc: [
    { k: 'list', t: 'What lenders take', items: [['building', 'Land mortgage at the Land Office, naming each lender'], ['layers', 'Business security under the 2015 Act (financial institutions only)'], ['pie', 'Share pledge with delivery of share certificates'], ['coin', 'Assignment of receivables with notice'], ['ship', 'Machinery registered under the Machinery Registration Act']] },
    { k: 'vs', t: 'Bankruptcy versus rehabilitation', a: { t: 'Bankruptcy (1940 Act)', items: ['Official receiver', 'Secured creditors outside (section 95)', 'Preferential tax claims', '3-month preference look-back'] }, b: { t: 'Business rehabilitation', items: ['Planner after order', 'Stay on secured creditors', 'Two-thirds in all classes or one class plus half', 'Cram-down with bankruptcy floor'] }, cap: 'Secured creditors are outside bankruptcy.', cap2: 'But inside rehabilitation.' },
    { k: 'eq', t: 'Onshore versus offshore lender cost on THB 100 of interest', parts: [['Onshore bank', '3.3 SBT on gross, then 20% CIT on net'], ['Offshore, no treaty', '15 withheld'], ['Offshore treaty bank', 'Usually 10 withheld'], ['Gross-up', 'Borrower bears the difference']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Offshore lending without a licence permitted.', 'BOT reporting; rules on non-resident baht accounts.', '15% cap for non-financial-institution lenders.'] },
    { h: 'Security', ic: 'lock', b: ['Mortgage, pledge and business security.', 'Security agent not recorded on the land register.', 'Parallel debt not tested; lenders named individually.'] },
    { h: 'Insolvency', ic: 'gear', b: ['Bankruptcy Act 1940, Chapter 3/1 rehabilitation.', 'Central Bankruptcy Court.', '2026 amendment to rehabilitation rules.'] },
    { h: 'Cross-border', ic: 'globe', b: ['No Model Law.', 'Foreign judgments not directly enforced; re-litigate or arbitrate.'] }
  ],
  sec: [
    ['building', 'Land and buildings', ['Mortgage at the Land Office naming each lender; 1% fee capped at THB 200,000.']],
    ['layers', 'Business security', ['For financial institutions; registered at the DBD; business security enforcer.']],
    ['pie', 'Shares', ['Pledge with delivery of certificates.']],
    ['coin', 'Receivables', ['Assignment with notice; or business security.']],
    ['gear', 'Machinery', ['Registered machinery mortgage.']]
  ],
  wht: [['Domestic rate', 15], ['Treaty bank', 10]],
  taxch: [70, 79],
  tax: ['Onshore: 3.3% specific business tax on gross interest plus 20% corporate tax on net.', 'Offshore: 15% withholding; usually 10% for treaty banks.', 'Stamp duty on loans capped at THB 10,000.', 'Mortgage registration fee 1%, capped at THB 200,000.', 'Interest cap of 15% for non-financial lenders.'],
  drivers: [
    ['Secured outside bankruptcy', 'up', 'Section 95 lets secured creditors enforce.'],
    ['Rehabilitation stay', 'down', 'Secured creditors stayed until the plan outcome.'],
    ['Named-lender mortgages', 'down', 'Loan transfers need re-registration.'],
    ['Business security limited to FIs', 'down', 'Funds cannot take all-asset security.'],
    ['Short look-back', 'up', 'Three months for preferences.']
  ],
  flows: [
    { id: 'th-rehab', t: 'Thai rehabilitation', why: 'Chapter 3/1 Bankruptcy Act.', ch: [70], s: [
      { k: 'start', t: 'Petition for rehabilitation', d: 'Debts of THB 10m or more.' },
      { t: 'Automatic stay on acceptance', d: 'Including secured creditors.' },
      { t: 'Planner appointed', d: 'Prepares the plan.' },
      { k: 'dec', t: 'Plan approved?', d: 'Two-thirds in all classes or one class plus half overall.', y: 'Court approves if not worse than bankruptcy', n: 'Bankruptcy may follow' }] }
  ],
  cmp: [
    { t: 'Thai security options', ic: 'lock', why: 'More dots = more of that feature.', cols: ['Instrument', 'Ease', 'Transferability', 'Enforcement speed'], rows: [['Land mortgage', 2, 0, 1], ['Business security', 2, 2, 2], ['Share pledge', 3, 2, 2], ['Receivables assignment', 2, 2, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [69] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Thai Airways (2020–2025): rehabilitation plan.', 'Thai Petrochemical Industry (2000s): rehabilitation landmark.'] }],
  jar: [['Business security', 'All-asset security for FIs', '2015 Act'], ['Section 95', 'Secured creditor outside bankruptcy', 'Bankruptcy Act'], ['Planner', 'Plan preparer in rehabilitation', 'Thailand'], ['Official receiver', 'Bankruptcy officeholder', 'Thailand'], ['SBT', 'Specific business tax', '3.3%'], ['Land Office', 'Land registry', 'Mortgages'], ['DBD', 'Department of Business Development', 'Business security registry'], ['Central Bankruptcy Court', 'Specialist court', 'Bangkok'], ['Chapter 3/1', 'Rehabilitation chapter', 'Bankruptcy Act'], ['Business security enforcer', 'Licensed enforcer', 'Out of court'], ['BOT', 'Bank of Thailand', 'Reporting'], ['15% cap', 'Interest limit for non-FIs', 'Civil Code']],
  take: ['Business security only for financial institutions.', 'Land mortgages name each lender.', 'Secured outside bankruptcy, inside rehabilitation.', 'Withholding 15%; treaty banks 10%.', 'Onshore lenders pay 3.3% SBT on gross.'],
  quiz: [
    { q: 'Who can take Thai business security?', o: ['Financial institutions', 'Any lender', 'Only Thai companies', 'Only funds'], a: 0, w: 'The 2015 Act limits it to financial institutions.' },
    { q: 'Thai withholding on interest to an offshore treaty bank?', o: ['Usually 10%', '15%', '0%', '20%'], a: 0, w: 'Domestic 15%.' },
    { q: 'Are secured creditors stayed in Thai rehabilitation?', o: ['Yes', 'No', 'Only for 30 days', 'Only banks'], a: 0, w: 'Unlike bankruptcy.' },
    { q: 'What tax does an onshore Thai lender pay on gross interest?', o: ['3.3% SBT', '7% VAT', '15% WHT', 'None'], a: 0, w: 'Plus corporate tax on net.' }
  ]
}),
VIS.J({
  id: 'brazil', t: 'Brazil', short: 'Brazil', ic: 'flag', img: 'dd-brazil.webp', col: 4,
  tag: 'Alienação fiduciária outside judicial reorganisation, and the 4131 loan.',
  why: 'In Brazil the security type decides everything. Fiduciary transfer (alienação fiduciária) and fiduciary assignment of receivables stay outside recuperação judicial; mortgages and pledges are inside. Labour claims rank first up to 150 minimum wages.',
  ch: [71, 72, 79],
  stats: [
    ['RJ stay', '180 days', 'Extendable once'],
    ['Labour priority cap', '150 minimum wages', 'Per worker, in bankruptcy'],
    ['Withholding on interest', '15%', '25% to tax havens'],
    ['IOF on foreign loans', '0%', 'If average life over 364 days'],
    ['Termo legal', 'Up to 90 days', 'Preference look-back'],
    ['4131 loan registration', 'US$1m+', 'SCE-Crédito with the Central Bank']
  ],
  ex: { t: 'Inside or outside RJ?', sc: [
    { k: 'vs', t: 'The two classes of security', a: { t: 'Outside RJ (fiduciary)', items: ['Alienação fiduciária of real estate, shares, equipment', 'Cessão fiduciária of receivables', 'Not subject to the plan', 'But essential assets can be held during the stay'] }, b: { t: 'Inside RJ', items: ['Mortgage (hipoteca)', 'Pledge (penhor)', 'Secured class vote', 'Article 58 cram-down'] }, cap: 'Fiduciary title is the lender\'s best friend.', cap2: 'Register each asset separately.' },
    { k: 'list', t: 'The 2020 reform (Law 14,112)', items: [['coin', 'DIP finance with priority'], ['users', 'Creditors can propose a plan'], ['globe', 'Model Law chapter for cross-border cases'], ['calc', 'Tax settlements'], ['scale', 'Extrajudicial reorganisation strengthened']] },
    { k: 'eq', t: 'Cost of a 4131 loan', parts: [['Interest', '100'], ['WHT 15%', 'Grossed up: about 17.6'], ['IOF', '0% if average life over 364 days'], ['Total borrower cost', 'About 117.6 per 100 of net interest']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Offshore loans (4131) permitted in any currency.', 'Registration in SCE-Crédito with the Central Bank.', 'Collateral agent recognised since 2023 (Law 14,711).'] },
    { h: 'Security', ic: 'lock', b: ['No floating charge; security asset by asset.', 'Registries of deeds and documents.', 'Out-of-court enforcement of fiduciary real estate and, since 2023, mortgages.'] },
    { h: 'Procedures', ic: 'gear', b: ['Recuperação judicial (debtor in possession).', 'Recuperação extrajudicial.', 'Falência (bankruptcy).'] },
    { h: 'Priorities', ic: 'layers', b: ['Labour up to 150 minimum wages.', 'Secured to the value of collateral.', 'Tax claims after secured.'] }
  ],
  sec: [
    ['building', 'Real estate', ['Alienação fiduciária registered at the real estate registry; out-of-court consolidation.']],
    ['pie', 'Shares', ['Alienação fiduciária of quotas or shares.']],
    ['coin', 'Receivables', ['Cessão fiduciária; registered at the deeds registry.']],
    ['gear', 'Equipment', ['Alienação fiduciária of movables.']],
    ['bank', 'Accounts', ['Fiduciary assignment of account credits.']]
  ],
  wht: [['Domestic rate', 15], ['Tax haven lender', 25]],
  taxch: [72, 79],
  tax: ['Onshore: about 45% (IRPJ, surcharge and CSLL) plus PIS and COFINS about 4.65% on revenue.', 'Offshore: 15% withholding, 25% to tax havens.', 'Modest treaty relief; no treaty with the US.', 'IOF 0% if average life is over 364 days; otherwise 3.5%.', 'Thin cap 2:1 on related-party debt.'],
  drivers: [
    ['Fiduciary security outside RJ', 'up', 'Not subject to the plan.'],
    ['Essential asset doctrine', 'down', 'Courts can stop removal during the stay.'],
    ['Labour priority', 'down', 'Up to 150 minimum wages ahead of secured in bankruptcy.'],
    ['Weak cram-down safeguards', 'down', 'Article 58 without a liquidation floor.'],
    ['2020 reform', 'up', 'DIP priority and creditor plans.']
  ],
  flows: [
    { id: 'br-rj', t: 'A recuperação judicial', why: 'From filing to plan.', ch: [72], s: [
      { k: 'start', t: 'Debtor files RJ', d: 'Debtor in possession.' },
      { t: '180-day stay', d: 'Fiduciary creditors outside, except essential assets.' },
      { t: 'Plan within 60 days', d: 'Classes: labour, secured, unsecured, small business.' },
      { k: 'dec', t: 'Approved in each class?', d: 'By head and value.', y: 'Confirmation', n: 'Article 58 cram-down or bankruptcy' }] }
  ],
  cmp: [
    { t: 'Brazilian security in RJ', ic: 'lock', why: 'More dots = more of that feature.', cols: ['Instrument', 'Outside RJ', 'Enforcement speed'], rows: [['Alienação fiduciária (real estate)', 3, 3], ['Cessão fiduciária (receivables)', 3, 2], ['Hipoteca', 0, 1], ['Penhor', 0, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [71] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['Oi (2016, 2023): largest RJs.', 'Americanas (2023).', 'Odebrecht (2019).'] }],
  jar: [['RJ', 'Recuperação judicial', 'DIP rescue'], ['RE', 'Recuperação extrajudicial', 'Out-of-court'], ['Falência', 'Bankruptcy', 'Liquidation'], ['Alienação fiduciária', 'Fiduciary transfer of title', 'Outside RJ'], ['Cessão fiduciária', 'Fiduciary assignment of receivables', 'Outside RJ'], ['Hipoteca', 'Mortgage', 'Inside RJ'], ['Penhor', 'Pledge', 'Inside RJ'], ['4131 loan', 'Direct foreign loan', 'Central Bank'], ['SCE-Crédito', 'Foreign credit registration', 'US$1m+'], ['IOF', 'Financial transactions tax', '0% over 364 days'], ['Termo legal', 'Preference period', 'Up to 90 days'], ['Essential asset', 'Asset needed for operations', 'Stay']],
  take: ['Fiduciary security sits outside RJ.', 'Register asset by asset.', 'RJ stay of 180 days, extendable once.', 'Withholding 15%; IOF 0% over 364 days.', 'Labour first, up to 150 minimum wages.'],
  quiz: [
    { q: 'Which Brazilian security stays outside RJ?', o: ['Alienação fiduciária', 'Hipoteca', 'Penhor', 'All of them'], a: 0, w: 'Fiduciary title is excluded from the plan.' },
    { q: 'Brazil IOF on a foreign loan with average life over 364 days?', o: ['0%', '3.5%', '6%', '15%'], a: 0, w: 'Shorter loans bear 3.5%.' },
    { q: 'How long is the RJ stay?', o: ['180 days, extendable once', '30 days', '1 year', 'No stay'], a: 0, w: 'Law 11,101 as reformed.' },
    { q: 'Withholding to a lender in a tax haven?', o: ['25%', '15%', '0%', '30%'], a: 0, w: 'Domestic 15%.' }
  ]
}),
VIS.J({
  id: 'uae', t: 'The United Arab Emirates', short: 'the UAE', ic: 'flag', img: 'dd-uae.webp', col: 5,
  tag: 'Onshore civil law, common-law DIFC and ADGM, and zero withholding.',
  why: 'The UAE runs two systems: onshore federal civil law with the 2023 Bankruptcy Law and the Emirates Movable Collateral Registry, and common-law financial free zones (DIFC, ADGM) with English-style security and insolvency. No withholding on interest makes the UAE a favoured lending hub.',
  ch: [73, 74, 79],
  stats: [
    ['Withholding on interest', '0%', 'No treaty needed'],
    ['Corporate tax', '9%', 'Above AED 375,000; 15% top-up for large groups'],
    ['Preference look-back', '6 months', 'Two years insiders'],
    ['Restructuring class majority', '⅔ of a 50% quorum', 'Onshore'],
    ['Interest cap for tax', '30% EBITDA', 'Or AED 12m'],
    ['Dubai mortgage fee', '0.25%', 'Land Department']
  ],
  ex: { t: 'Onshore versus free zone', sc: [
    { k: 'vs', t: 'Two legal systems', a: { t: 'Onshore', items: ['Civil Transactions Law; Commercial Transactions Law', 'Movables security law and Emirates Movable Collateral Registry', '2023 Bankruptcy Law: preventive settlement, restructuring, bankruptcy', 'No floating charge'] }, b: { t: 'DIFC and ADGM', items: ['English common law (ADGM applies English law directly)', 'Floating charges in ADGM', 'Insolvency regulations modelled on England', 'Common-law courts in English'] }, cap: 'Assets onshore need onshore security.', cap2: 'Holding companies in DIFC or ADGM can use English-style security.' },
    { k: 'list', t: 'Security typically taken onshore', items: [['building', 'Real estate mortgage at the emirate land department; licensed mortgagee'], ['gear', 'Movables, receivables and accounts via the EMCR'], ['pie', 'Share pledge registered with the economic department'], ['bank', 'Account pledge with the account bank']] },
    { k: 'eq', t: 'Why the UAE is a lending hub', parts: [['0% WHT', 'On interest paid abroad'], ['+ wide treaty network', 'Including India at 5% for banks'], ['+ 9% corporate tax', 'With free zone benefits'], ['− Dutch rule', '25.8% if a UAE affiliate lends to a Dutch borrower']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Offshore lending on reverse solicitation.', 'Commercial interest enforceable; limits on compounding.', 'Central Bank licensing for onshore activity.'] },
    { h: 'Security', ic: 'lock', b: ['Federal Law 4 of 2020 on movables security.', 'Emirates Movable Collateral Registry.', 'Security agent permitted under the movables law.'] },
    { h: 'Insolvency', ic: 'gear', b: ['Federal Decree-Law 51 of 2023.', 'Specialised bankruptcy courts.', 'Secured first after sale costs.'] },
    { h: 'Free zones', ic: 'building', b: ['DIFC Insolvency Law 2019.', 'ADGM Insolvency Regulations 2022.', 'Recognition of judgments onshore via conduit rules.'] }
  ],
  sec: [
    ['building', 'Real estate', ['Mortgage registered with the land department; 0.25% fee in Dubai.']],
    ['gear', 'Movables and receivables', ['Security over movables registered on the EMCR.']],
    ['pie', 'Shares', ['Pledge registered with the economic department or free zone registry.']],
    ['bank', 'Accounts', ['Account pledge with notice.']],
    ['layers', 'ADGM holding company', ['English-style debenture with floating charge.']]
  ],
  wht: [['Domestic rate', 0]],
  taxch: [74, 79],
  tax: ['Onshore: 9% corporate tax above AED 375,000; 15% top-up for large groups.', 'Offshore: 0% withholding on interest.', 'UAE treaties make it a lending hub: 5% for banks into India.', 'Interest deductions capped at 30% of EBITDA or AED 12m.', 'Dutch conditional withholding of 25.8% catches UAE affiliates lending to Dutch borrowers.'],
  drivers: [
    ['Zero withholding', 'up', 'No gross-up cost.'],
    ['Movables registry', 'up', 'Clear priority since 2020.'],
    ['No onshore floating charge', 'down', 'Asset-by-asset security.'],
    ['Stay on secured in restructuring', 'down', 'Enforcement needs leave.'],
    ['DIFC and ADGM courts', 'up', 'Common-law certainty for holding structures.']
  ],
  flows: [
    { id: 'ae-enf', t: 'Enforcing onshore movables security', why: 'Under the 2020 law.', ch: [73], s: [
      { k: 'start', t: 'Default', d: 'Under a registered security over movables.' },
      { t: 'Notice to debtor', d: 'Short court checkpoints.' },
      { k: 'dec', t: 'Insolvency proceedings opened?', d: 'Restructuring or bankruptcy.', y: 'Enforcement needs leave', n: 'Sell or take possession' }] }
  ],
  cmp: [
    { t: 'Onshore versus free zone', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Feature', 'Onshore', 'ADGM'], rows: [['Floating charge', 'No / yes', 0, 3], ['Trust recognised', 'No / yes', 0, 3], ['English-language courts', 'No / yes', 0, 3], ['Withholding', '0% / 0%', 0, 0]], key: 'Dots: 0 = none, 3 = high.', ch: [73, 74] }
  ],
  desk: [{ h: 'Leading cases', ic: 'book', b: ['NMC Health (2020): ADGM administration with English recognition.', 'Arabtec (2020): onshore liquidation.', 'Dubai World (2009): special decree.'] }],
  jar: [['EMCR', 'Emirates Movable Collateral Registry', 'Movables'], ['DIFC', 'Dubai International Financial Centre', 'Common law'], ['ADGM', 'Abu Dhabi Global Market', 'English law applies'], ['Preventive settlement', 'Pre-insolvency procedure', 'Onshore'], ['Restructuring', 'Court-supervised plan', 'Onshore'], ['Federal Decree-Law 51/2023', 'Bankruptcy Law', 'Onshore'], ['Reverse solicitation', 'Lending at the borrower\'s request', 'No licence'], ['Licensed mortgagee', 'Bank permitted to hold mortgages', 'Land'], ['Conduit jurisdiction', 'Free zone court route to enforce onshore', 'DIFC'], ['Corporate tax', '9%', 'Since 2023'], ['Top-up tax', '15% minimum for large groups', 'Pillar Two'], ['Compounding limit', 'Restriction on interest on interest', 'Onshore']],
  take: ['Two systems: onshore civil law and common-law DIFC and ADGM.', 'Movables security registered on the EMCR.', 'No onshore floating charge; ADGM has one.', 'Zero withholding; 9% corporate tax.', 'UAE affiliates hit by the Dutch 25.8% rule.'],
  quiz: [
    { q: 'What withholding applies to interest paid by a UAE borrower to an offshore lender?', o: ['0%', '5%', '9%', '15%'], a: 0, w: 'The UAE does not withhold on interest.' },
    { q: 'Where is onshore movables security registered?', o: ['Emirates Movable Collateral Registry', 'DIFC registry', 'Land department', 'Central Bank'], a: 0, w: 'Under Federal Law 4 of 2020.' },
    { q: 'Which UAE jurisdiction applies English law directly?', o: ['ADGM', 'Dubai onshore', 'DIFC only', 'Sharjah'], a: 0, w: 'ADGM applies English common law; DIFC has its own statutes on common-law principles.' },
    { q: 'Which foreign rule can tax a UAE affiliate lender?', o: ['The Dutch 25.8% conditional withholding', 'US portfolio interest', 'UK DTTP', 'Australia 128F'], a: 0, w: 'The UAE is on the Dutch low-tax list.' }
  ]
}),
VIS.J({
  id: 'turkey', t: 'Turkey', short: 'Turkey', ic: 'flag', img: 'dd-turkey.webp', col: 6,
  tag: 'No lira loans from offshore, TARES for movables and the concordat.',
  why: 'Turkish borrowers can borrow foreign currency from abroad if eligible under Decree No. 32, but not lira. Foreign banks lend free of withholding; non-banks pay 10% plus VAT and stamp tax. Concordat stops sales of collateral and can last up to 23 months.',
  ch: [75, 76, 79],
  stats: [
    ['WHT to foreign banks', '0%', '10% for non-banks'],
    ['Non-bank VAT (reverse charge)', '20%', 'Plus 0.948% stamp tax'],
    ['Concordat respite', '3 + 2 months', 'Then 1 year + 6 months'],
    ['Preference look-back', '1 year', 'Insolvency avoidance'],
    ['Fraud look-back', '5 years', 'Enforcement and Bankruptcy Law'],
    ['Thin cap', '3:1', 'Related party']
  ],
  ex: { t: 'Lending into Turkey', sc: [
    { k: 'vs', t: 'Bank versus non-bank lender', a: { t: 'Foreign bank', items: ['0% withholding', 'No BSMV', 'KKDF depends on maturity', 'Treaty not needed'] }, b: { t: 'Foreign non-bank', items: ['10% withholding (treaties 10–15%)', '20% reverse-charge VAT', '0.948% stamp tax', 'Higher all-in cost'] }, cap: 'Banks lend cheaper into Turkey.', cap2: 'Funds often front through banks.' },
    { k: 'list', t: 'Security typically taken', items: [['building', 'Tapu mortgage with an upper limit at the land registry'], ['gear', 'Movables pledge registered on TARES'], ['pie', 'Share pledge (endorsed share certificates)'], ['coin', 'Receivables assignment'], ['bank', 'Account pledge']] },
    { k: 'eq', t: 'Concordat timeline', parts: [['Temporary respite', '3 months + 2'], ['Definitive respite', '1 year + 6 months'], ['Vote', 'Half by number and value, or quarter and two-thirds'], ['Secured', 'No sale of collateral during respite']] }
  ] },
  basics: [
    { h: 'Lending regulation', ic: 'bank', b: ['Decree No. 32 governs foreign currency borrowing.', 'Lira loans from offshore prohibited.', 'Interest free; compounding only at three-month-plus periods.'] },
    { h: 'Security', ic: 'lock', b: ['Mortgage (ipotek) at the land registry with an upper limit.', 'Movables pledge on TARES (Law 6750).', 'Parallel debt and representative under Law 6750.'] },
    { h: 'Insolvency', ic: 'gear', b: ['Enforcement and Bankruptcy Law 2004.', 'Concordat; restructuring by consensus.', 'Bankruptcy postponement abolished in 2016.'] },
    { h: 'Cross-border', ic: 'globe', b: ['No Model Law.', 'Recognition of foreign judgments by reciprocity.'] }
  ],
  sec: [
    ['building', 'Real estate', ['Tapu mortgage with an upper limit; fees and charges.']],
    ['gear', 'Movables', ['TARES registration under Law 6750.']],
    ['pie', 'Shares', ['Share pledge by endorsement and delivery.']],
    ['coin', 'Receivables', ['Assignment in writing.']],
    ['bank', 'Accounts', ['Account pledge with notice.']]
  ],
  wht: [['Foreign bank', 0], ['Non-bank, domestic', 10], ['Non-bank, treaty', 10]],
  taxch: [76, 79],
  tax: ['Onshore: Turkish banks pay 30% corporate tax plus BSMV on interest.', 'Offshore bank: 0% withholding.', 'Offshore non-bank: 10% withholding, 20% reverse-charge VAT and 0.948% stamp tax.', 'KKDF levy by maturity on foreign currency loans.', 'Thin cap 3:1.'],
  drivers: [
    ['Bank lenders exempt from WHT', 'up', 'Lower borrower cost.'],
    ['No lira from offshore', 'down', 'Currency mismatch for borrowers.'],
    ['TARES', 'up', 'Registered movables security since 2019.'],
    ['Concordat stops collateral sales', 'down', 'Up to 23 months.'],
    ['Limited out-of-court enforcement', 'down', 'Enforcement offices needed.']
  ],
  flows: [
    { id: 'tr-conc', t: 'Turkish concordat', why: 'Enforcement and Bankruptcy Law.', ch: [76], s: [
      { k: 'start', t: 'Debtor files for concordat', d: 'With a preliminary plan.' },
      { t: 'Temporary respite', d: 'Three months, extendable by two.' },
      { t: 'Definitive respite', d: 'One year, extendable by six months.' },
      { k: 'dec', t: 'Creditors approve?', d: 'Half by number and value, or quarter by number and two-thirds by value.', y: 'Court ratifies', n: 'Bankruptcy can follow' }] }
  ],
  cmp: [
    { t: 'Turkish lending cost by lender type', ic: 'percent', why: 'More dots = more cost.', cols: ['Lender', 'WHT', 'VAT and stamp'], rows: [['Foreign bank', 0, 0], ['Foreign non-bank', 2, 3], ['Turkish bank', 0, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [76] }
  ],
  desk: [{ h: 'Restructuring practice', ic: 'book', b: ['Restructuring by consensus with banks.', 'Financial restructuring framework agreements (2018–2023).', 'Concordat used by many SMEs after 2018.'] }],
  jar: [['Concordat', 'Konkordato', 'Court-supervised composition'], ['Tapu', 'Land registry', 'Mortgages'], ['Ipotek', 'Mortgage', 'Upper limit'], ['TARES', 'Movables pledge registry', 'Law 6750'], ['Law 6750', 'Movables pledge law', '2016'], ['Decree No. 32', 'FX borrowing decree', 'Eligibility'], ['KKDF', 'Resource utilisation support fund levy', 'By maturity'], ['BSMV', 'Banking and insurance transactions tax', 'Banks'], ['Respite', 'Mühlet', 'Stay'], ['Enforcement office', 'Icra dairesi', 'Enforcement'], ['Restructuring by consensus', 'Uzlaşma yoluyla yeniden yapılandırma', 'Out-of-court'], ['Reverse-charge VAT', 'VAT paid by the borrower', '20%']],
  take: ['No lira loans from offshore; FX loans under Decree No. 32.', 'Foreign banks: 0% WHT; non-banks: 10% plus VAT and stamp.', 'Movables on TARES; land by tapu mortgage.', 'Concordat can last up to 23 months.', 'Preference look-back one year; fraud five years.'],
  quiz: [
    { q: 'Can an offshore lender make a lira loan to a Turkish company?', o: ['No', 'Yes', 'Only banks', 'Only with approval'], a: 0, w: 'Lira loans from offshore are prohibited.' },
    { q: 'WHT on interest to a foreign bank?', o: ['0%', '10%', '15%', '20%'], a: 0, w: 'Non-banks pay 10%.' },
    { q: 'Where is Turkish movables security registered?', o: ['TARES', 'Tapu', 'Central Bank', 'Trade registry'], a: 0, w: 'Under Law 6750.' },
    { q: 'Maximum concordat respite?', o: ['About 23 months', '6 months', '1 year', '3 months'], a: 0, w: '3 + 2 months temporary, then 1 year + 6 months.' }
  ]
}),
VIS.J({
  id: 'saudi', t: 'Saudi Arabia', short: 'Saudi Arabia', ic: 'flag', img: 'dd-saudi.webp', col: 7,
  tag: 'Sharia, Islamic finance structures and the 2018 Bankruptcy Law.',
  why: 'Saudi courts do not enforce interest, so lenders use murabaha, ijara and other Islamic structures. The 2018 Bankruptcy Law created financial reorganisation with cram-down, and the Unified Registry for Commercial Pledges gives a modern movables register.',
  ch: [77, 78, 79],
  stats: [
    ['Withholding on interest', '5%', 'Treaties rarely lower'],
    ['Reorganisation stay', '180 + 180 days', 'Financial reorganisation'],
    ['Preference look-back', '12 months', '24 months for related parties'],
    ['Commercial Pledge Law', '2018', 'Unified registry from 2019'],
    ['Zakat rate', '2.5%', 'Saudi and GCC share'],
    ['Corporate tax', '20%', 'Non-Saudi share']
  ],
  ex: { t: 'Lending without interest', sc: [
    { k: 'list', t: 'Islamic structures used', items: [['swap', 'Murabaha: bank buys and resells at cost plus profit, deferred'], ['building', 'Ijara: lease with purchase undertaking'], ['users', 'Musharaka: partnership with diminishing share'], ['coin', 'Tawarruq: commodity sale to raise cash'], ['star', 'Sukuk for capital markets']] },
    { k: 'vs', t: 'Financial reorganisation versus liquidation', a: { t: 'Financial reorganisation', items: ['Debtor under trustee', 'Stay up to 360 days', 'Two-thirds by value plus half of unrelated in class', 'Cram-down if one class approves'] }, b: { t: 'Liquidation', items: ['Trustee realises assets', 'Secured after costs from collateral', 'Tax claims last', 'Preference look-back 12 months'] }, cap: 'Reorganisation can bind secured.', cap2: '2026 draft adds a liquidation floor.' },
    { k: 'eq', t: 'Murabaha economics', parts: [['Bank buys asset', 'SAR 100'], ['Sells to customer', 'SAR 108 payable in 12 months'], ['Profit', 'SAR 8, fixed at the start'], ['= economic interest', 'Without an interest rate']] }
  ] },
  basics: [
    { h: 'Sharia and codification', ic: 'book', b: ['Sharia is the source of law.', 'Civil Transactions Law 2023 codifies obligations.', 'Interest (riba) not enforced; late-payment charges limited.'] },
    { h: 'Lending regulation', ic: 'bank', b: ['Offshore lending on reverse solicitation.', 'SAMA licenses banks and finance companies.', 'Loan charge caps for some consumer lending.'] },
    { h: 'Security', ic: 'lock', b: ['Commercial pledge over business (Commercial Pledge Law 2018).', 'Real estate mortgage (2012 law).', 'Security agent permitted under the pledge law.'] },
    { h: 'Insolvency', ic: 'gear', b: ['Bankruptcy Law 2018: protective settlement, financial reorganisation, liquidation.', 'Commercial Courts.', '2026 draft amendments.'] }
  ],
  sec: [
    ['layers', 'Commercial pledge over business', ['Registered on the Unified Registry for Commercial Pledges.']],
    ['building', 'Real estate', ['Registered mortgage under the 2012 law.']],
    ['pie', 'Shares', ['Share pledge registered.']],
    ['coin', 'Receivables', ['Assignment and pledge.']],
    ['bank', 'Accounts', ['Account pledge.']]
  ],
  wht: [['Domestic rate', 5], ['Treaty rate', 5]],
  taxch: [78, 79],
  tax: ['Onshore: 20% corporate tax on the non-Saudi share, or 2.5% zakat on the Saudi share.', 'Offshore: 5% withholding on interest and financing returns.', 'Treaties rarely reduce below 5%.', 'Registration fees, no stamp duty.', 'Islamic structures to avoid interest enforcement issues.'],
  drivers: [
    ['Interest not enforced', 'down', 'Use Islamic structures.'],
    ['Unified pledge registry', 'up', 'Modern movables security since 2019.'],
    ['Reorganisation cram-down', 'down', 'Secured classes can be bound.'],
    ['Tax claims last', 'up', 'Unusual: tax ranks behind other creditors.'],
    ['5% withholding', 'up', 'Low compared with peers.']
  ],
  flows: [
    { id: 'sa-reorg', t: 'Saudi financial reorganisation', why: 'Bankruptcy Law 2018.', ch: [78], s: [
      { k: 'start', t: 'Debtor applies', d: 'Or creditor.' },
      { t: 'Stay of 180 days, extendable by 180', d: 'Includes secured.' },
      { t: 'Trustee supervises the plan', d: 'Classes formed.' },
      { k: 'dec', t: 'Approved?', d: 'Two-thirds by value plus half of unrelated in the class.', y: 'Court ratifies', n: 'Cram-down if one class and 50% of total voting value' }] }
  ],
  cmp: [
    { t: 'Islamic finance structures', ic: 'swap', why: 'More dots = more of that feature.', cols: ['Structure', 'Use', 'Security fit', 'Market use'], rows: [['Murabaha', 'Working capital', 2, 3], ['Ijara', 'Asset finance', 3, 3], ['Tawarruq', 'Cash liquidity', 2, 3], ['Musharaka', 'Project finance', 1, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [77] }
  ],
  desk: [{ h: 'Structuring practice', ic: 'book', b: ['Saad and Al Gosaibi (from 2009): the long restructurings that drove the 2018 law.', 'Document the profit rate inside the sale or lease price, not as interest.', 'Pair the Islamic facility with a conventional English-law intercreditor where needed.'] }],
  jar: [['Riba', 'Interest, prohibited', 'Sharia'], ['Murabaha', 'Cost-plus sale', 'Deferred payment'], ['Ijara', 'Lease', 'Purchase undertaking'], ['Tawarruq', 'Commodity monetisation', 'Liquidity'], ['Musharaka', 'Partnership', 'Diminishing'], ['Sukuk', 'Islamic certificates', 'Bonds'], ['Zakat', 'Religious levy', '2.5%'], ['SAMA', 'Saudi Central Bank', 'Regulator'], ['Protective settlement', 'Pre-insolvency procedure', 'Saudi'], ['Financial reorganisation', 'Rescue procedure', 'Trustee'], ['Unified Registry', 'Commercial pledge registry', '2019'], ['CTL', 'Civil Transactions Law', '2023']],
  take: ['Interest is not enforced: use Islamic structures.', 'Movables on the Unified Registry for Commercial Pledges.', 'Reorganisation stay up to 360 days.', 'Withholding 5%; zakat or 20% corporate tax onshore.', 'Tax claims rank last.'],
  quiz: [
    { q: 'Why do lenders use murabaha in Saudi Arabia?', o: ['Courts do not enforce interest', 'Lower tax', 'Required by SAMA', 'For speed'], a: 0, w: 'Profit is fixed in the sale price.' },
    { q: 'Saudi withholding on financing returns?', o: ['5%', '0%', '15%', '20%'], a: 0, w: 'Treaties rarely lower.' },
    { q: 'Maximum financial reorganisation stay?', o: ['360 days', '180 days', '90 days', '2 years'], a: 0, w: '180 plus 180.' },
    { q: 'Where is a Saudi commercial pledge registered?', o: ['Unified Registry for Commercial Pledges', 'SAMA', 'Land registry', 'EMCR'], a: 0, w: 'Since 2019.' }
  ]
})
);
VIS.dd.push(
{
  id: 'crossborder', t: 'Cross-border insolvency and the EU', short: 'Cross-border', ic: 'globe', img: 'dd-crossborder.webp', col: 0,
  tag: 'COMI, the EU Insolvency Regulation, the Model Law and the Gibbs rule.',
  why: 'A group with assets in ten countries can face ten proceedings. Cross-border rules decide where the main case opens, whether other countries recognise it, and which law governs ranking and claw-back.',
  ch: [26, 38, 41, 45, 46, 53, 68],
  stats: [
    ['EU Insolvency Regulation', '2015/848', 'Recast; applies from 2017'],
    ['Model Law states', '63', 'Malaysia became the 63rd in 2026'],
    ['Restructuring Directive', '2019/1023', 'Preventive frameworks'],
    ['Harmonisation Directive', '2026/799', 'Filing within three months, once transposed'],
    ['US Chapter 15 recognition', '4–8 weeks', 'Provisional relief on filing'],
    ['COMI presumption', 'Registered office', 'Rebuttable']
  ],
  ex: { t: 'Main and secondary proceedings', sc: [
    { k: 'eq', t: 'The EU model', parts: [['Main proceedings', 'Opened where the COMI is'], ['+ automatic recognition', 'In every Member State except Denmark'], ['+ secondary proceedings', 'Where there is an establishment'], ['− rights in rem carve-out', 'Article 8: security over assets in another state is not affected']] },
    { k: 'vs', t: 'EU Regulation versus Model Law', a: { t: 'EU Insolvency Regulation', items: ['Binding in Member States', 'Automatic recognition', 'Choice of law rules for ranking and avoidance', 'Annex A procedures only'] }, b: { t: 'UNCITRAL Model Law', items: ['Adopted state by state', 'Recognition on application', 'Relief at the court\'s discretion', 'Foreign main or non-main'] }, cap: 'EU: automatic.', cap2: 'Model Law: apply and prove.' },
    { k: 'list', t: 'Key cross-border cases', items: [['book', 'Gibbs (1890): English-law debt discharged only under English law'], ['globe', 'Rubin v Eurofinance (2012): limits on enforcing foreign judgments'], ['flag', 'Re OJSC Bank of Azerbaijan (2018): Gibbs survives the Model Law'], ['scale', 'Blackstone v Standard Chartered: Singapore Model Law relief limited in time']] }
  ] },
  basics: [
    { h: 'COMI', ic: 'target', b: ['Where the debtor administers its interests on a regular basis and ascertainable by third parties.', 'Presumed to be the registered office.', 'COMI shifts are scrutinised (three-month look-back in the EU).'] },
    { h: 'EU Restructuring Directive', ic: 'gear', b: ['Preventive frameworks with classes and cram-down.', 'France, Germany, Netherlands implemented it.', 'Absolute or relative priority options.'] },
    { h: 'Brexit', ic: 'flag', b: ['UK left the EU Regulation in 2021.', 'English schemes recognised in the EU under private international law or Chapter 15 style routes.', 'Frankfurt Higher Regional Court recognised an English plan in 2026 under section 343 InsO.'] },
    { h: 'Financial-sector carve-outs', ic: 'bank', b: ['Banks and insurers excluded from the EU Regulation.', 'Bank Recovery and Resolution Directive; Settlement Finality Directive.'] }
  ],
  chain: { t: 'A group restructuring across borders', why: 'Select a step.', n: [
    { ic: 'target', t: 'Locate COMI', b: ['Head office functions, management and creditors\' view.'] },
    { ic: 'gear', t: 'Choose the tool', b: ['English plan, US Chapter 11, Dutch WHOA or StaRUG.'] },
    { ic: 'globe', t: 'Seek recognition', b: ['Chapter 15, Model Law states, EU states, common-law assistance.'] },
    { ic: 'lock', t: 'Deal with local security', b: ['Rights in rem in other states protected under the EU Regulation.'] },
    { ic: 'scale', t: 'Coordinate courts', b: ['Protocols and court-to-court communication.'] }] },
  drivers: [
    ['Article 8 EIR rights in rem', 'up', 'Security over assets in another Member State is not affected by the main proceedings.'],
    ['Gibbs rule', 'up', 'English-law debt protected from foreign discharge.'],
    ['Forum shopping by the debtor', 'down', 'COMI shifts and plans in friendly forums.'],
    ['Model Law recognition', 'both', 'Stays and relief for foreign proceedings.'],
    ['No recognition regime', 'down', 'Indonesia, Thailand, China: re-litigate locally.']
  ],
  charts: [
    { id: 'cb-ml', type: 'bar', ic: 'globe', t: 'Model Law adoption among primer jurisdictions', why: 'How many systems recognise foreign proceedings under the Model Law.', x: ['Adopted', 'Not adopted'], s: [{ n: 'Jurisdictions', v: [9, 10] }], src: 'From the primer, cross-border tables. Adopted: England, US, Japan, Korea, Singapore, Australia, Malaysia, Brazil, UAE (DIFC/ADGM counted). Not adopted: Hong Kong, China, India, Indonesia, Thailand, Turkey, Saudi, and EU states using the Regulation', ch: [68, 79] }
  ],
  flows: [
    { id: 'cb-rec', t: 'Recognising a foreign proceeding under the Model Law', why: 'Chapter 15 as the example.', ch: [41], s: [
      { k: 'start', t: 'Foreign representative applies', d: 'With evidence of the proceeding.' },
      { k: 'dec', t: 'Is the COMI in the foreign state?', d: 'Main or non-main.', y: 'Foreign main: automatic stay', n: 'Non-main if establishment; relief discretionary' },
      { t: 'Additional relief', d: 'Entrust assets, examine witnesses, give effect to plans.' }] }
  ],
  cmp: [
    { t: 'Recognition regimes', ic: 'globe', why: 'More dots = more of that feature.', cols: ['Regime', 'Automatic', 'Covers schemes', 'Breadth'], rows: [['EU Insolvency Regulation', 3, 1, 2], ['Model Law', 1, 2, 3], ['Common-law assistance', 0, 2, 1], ['Bilateral or reciprocity', 0, 0, 1]], key: 'Dots: 0 = none, 3 = high.', ch: [45, 68] }
  ],
  desk: [{ h: 'Practice points', ic: 'target', b: ['Map COMI and establishments early.', 'Check Gibbs exposure for English-law debt.', 'Plan recognition in every asset jurisdiction.'] }],
  jar: [['COMI', 'Centre of main interests', 'Main proceedings'], ['Establishment', 'Place of operations with people and assets', 'Secondary proceedings'], ['EIR', 'EU Insolvency Regulation', '2015/848'], ['Model Law', 'UNCITRAL Model Law on Cross-Border Insolvency', '1997'], ['Chapter 15', 'US Model Law', '2005'], ['Foreign main', 'Proceeding at the COMI', 'Automatic stay'], ['Foreign non-main', 'Proceeding at an establishment', 'Discretionary relief'], ['Gibbs rule', 'English-law debt discharge rule', '1890'], ['Rights in rem', 'Article 8 protection', 'EIR'], ['Lex concursus', 'Law of the proceedings', 'Ranking'], ['Protocol', 'Court-to-court cooperation agreement', 'Groups'], ['Synthetic secondary', 'Undertaking to treat local creditors as in secondary proceedings', 'EIR Article 36']],
  take: ['Main proceedings open at the COMI.', 'EU recognition is automatic; Model Law needs an application.', 'Article 8 EIR protects security over assets in other Member States.', 'Gibbs protects English-law debt.', 'Map recognition for every asset jurisdiction.'],
  quiz: [
    { q: 'Where does EU main proceedings open?', o: ['The debtor\'s COMI', 'Where most assets are', 'Where the lender is', 'Anywhere'], a: 0, w: 'Article 3 EIR.' },
    { q: 'What does Article 8 EIR protect?', o: ['Rights in rem over assets in another Member State', 'Unsecured creditors', 'Employees', 'Shareholders'], a: 0, w: 'Main proceedings do not affect those rights.' },
    { q: 'Which country became the 63rd Model Law state in 2026?', o: ['Malaysia', 'India', 'Hong Kong', 'Thailand'], a: 0, w: 'Cross-Border Insolvency Act 2026.' },
    { q: 'What does Chapter 15 recognition of a foreign main proceeding give automatically?', o: ['A stay over US assets', 'Discharge of debts', 'A new plan', 'Nothing'], a: 0, w: 'Section 1520.' }
  ]
},
{
  id: 'tax', t: 'Lender tax and treaty routes', short: 'Tax', ic: 'percent', img: 'dd-tax.webp', col: 1,
  tag: 'Withholding, gross-up, Qualifying Lenders and the hubs that cut the rate.',
  why: 'A 20% withholding tax on interest can wipe out a lender\'s margin. The tax clause decides who bears it, and the lender\'s booking location decides whether a treaty cuts it. Onshore lenders are taxed on net margin; offshore lenders face gross-basis withholding.',
  ch: [44, 54, 68, 79, 95, 109, 137],
  stats: [
    ['US withholding', '30%', 'Portfolio interest and treaties to 0%'],
    ['UK withholding', '20%', 'On yearly interest'],
    ['Japan withholding', '20.42%', '0% for US and UK lenders'],
    ['India withholding', '20%+', 'UAE banks 5%, Mauritius 7.5%'],
    ['Zero-withholding systems', '5', 'France, Germany, Netherlands, Hong Kong, UAE (ordinary interest)'],
    ['China all-in', '~16.7%', 'Treaty cuts only the income tax']
  ],
  ex: { t: 'How a gross-up works', sc: [
    { k: 'eq', t: 'Gross-up arithmetic', parts: [['Net interest the lender expects', '100'], ['WHT rate', '20%'], ['Gross payment needed', '100 ÷ (1 − 0.20) = 125'], ['Borrower\'s extra cost', '25 (25% of the net)']] },
    { k: 'vs', t: 'Onshore versus offshore lender', a: { t: 'Onshore lender', items: ['Receives interest gross', 'Taxed on net margin after funding cost', 'May pay local bank levies', 'No gross-up needed'] }, b: { t: 'Offshore lender', items: ['Withholding on gross interest', 'Treaty relief needs residence and beneficial ownership', 'Credit in home country may be limited', 'Gross-up shifts the cost to the borrower'] }, cap: 'Withholding is on gross; lenders earn net.', cap2: 'A 20% WHT on a 6% loan with 5% funding is 120% of margin.' },
    { k: 'list', t: 'The LMA tax clause in brief', items: [['users', 'Qualifying Lender: receives interest gross under domestic law or a treaty'], ['calc', 'Gross-up only for Qualifying Lenders (and Treaty Lenders that complete formalities)'], ['warn', 'Change in law after a transfer: gross-up protected; otherwise not'], ['book', 'Tax credit clause: lender pays back credits it obtains']] }
  ] },
  basics: [
    { h: 'Why WHT matters', ic: 'percent', b: ['Taxed on gross interest, not margin.', 'Lender may not get a full home-country credit.', 'Borrower bears it through gross-up.'] },
    { h: 'Treaty relief', ic: 'globe', b: ['Residence certificate and beneficial ownership.', 'Principal purpose test under the MLI.', 'Some treaties exempt banks or financial institutions.'] },
    { h: 'Domestic exemptions', ic: 'key', b: ['Quoted Eurobond (UK), portfolio interest (US), 128F (Australia), QDS (Singapore).', 'Payments to local banks.', 'Short interest.'] },
    { h: 'Other borrower-side rules', ic: 'calc', b: ['Thin cap and 30% EBITDA interest barriers.', 'Stamp and registration duties on security.', 'VAT on interest in China and Turkey (non-banks).'] }
  ],
  chain: { t: 'Choosing a lending route', why: 'Select a hub.', n: [
    { ic: 'flag', t: 'Ireland and Luxembourg', b: ['0% into the UK and the US with substance and beneficial ownership.'] },
    { ic: 'bank', t: 'US, UK and Japanese banks', b: ['0% into Japan (US, UK) and Australia (unrelated financial institutions).'] },
    { ic: 'building', t: 'Hong Kong', b: ['No outbound withholding; 7% into Mainland China.'] },
    { ic: 'globe', t: 'Singapore', b: ['7% into China for banks; 10% into Indonesia, Malaysia, India (banks).'] },
    { ic: 'coin', t: 'Mauritius and the UAE', b: ['7.5% and 5% (banks) into India.'] }] },
  drivers: [
    ['Qualifying Lender status', 'up', 'Gross-up protects the lender.'],
    ['Treaty with bank exemption', 'up', 'Cuts WHT to 0% (US–UK, US–Japan).'],
    ['Beneficial ownership tests', 'down', 'Conduits denied relief.'],
    ['VAT on interest', 'down', 'China 6% not reduced by treaties.'],
    ['Domestic exemptions', 'up', 'Eurobond, portfolio interest, 128F.']
  ],
  charts: [
    { id: 'tax-dom', type: 'bar', ic: 'percent', t: 'Domestic withholding on interest to an offshore lender', why: 'Before any treaty or exemption.', x: ['US', 'Korea', 'Japan', 'UK', 'India', 'Indonesia', 'China (with VAT)', 'Singapore', 'Malaysia', 'Brazil', 'Thailand', 'Australia', 'Turkey (non-bank)', 'Saudi Arabia', 'France', 'Germany', 'Netherlands', 'Hong Kong', 'UAE'], suf: '%', s: [{ n: 'Domestic rate', v: [30, 22, 20.42, 20, 20, 20, 16.7, 15, 15, 15, 15, 10, 10, 5, 0, 0, 0, 0, 0] }], src: 'From the primer, lender tax matrix (lender_tax_glance)', ch: [79] },
    { id: 'tax-gu', type: 'bar', ic: 'calc', t: 'Gross-up cost per 100 of net interest', why: 'Cost to the borrower rises faster than the rate.', x: ['5%', '10%', '15%', '20%', '30%'], s: [{ n: 'Extra cost', v: [5.3, 11.1, 17.6, 25, 42.9] }], src: 'Worked: rate ÷ (1 − rate) × 100', ch: [95] }
  ],
  flows: [
    { id: 'tax-ql', t: 'Is the lender a Qualifying Lender?', why: 'The LMA UK tax clause.', ch: [95], s: [
      { k: 'start', t: 'Lender joins by transfer', d: 'Confirms its status in the transfer certificate.' },
      { k: 'dec', t: 'UK bank or UK corporation tax payer?', d: 'Within the UK charge on the interest.', y: 'Qualifying Lender: paid gross', n: 'Check treaty' },
      { k: 'dec', t: 'Treaty Lender?', d: 'Resident in a treaty state with 0%, not via a PE.', y: 'Complete DTTP or direction; then gross', n: 'Not Qualifying: no gross-up' }] }
  ],
  cmp: [
    { t: 'Best routes into high-withholding countries', ic: 'globe', why: 'More dots = bigger saving.', cols: ['Into', 'Best route', 'Saving'], rows: [['US', 'UK, German or Japanese bank: 0%', 3], ['Japan', 'US or UK lender: 0%', 3], ['India', 'UAE bank: 5%', 2], ['China', 'Hong Kong: 7% (plus VAT)', 1], ['Indonesia', 'Singapore: 10%', 2]], key: 'Dots: 0 = none, 3 = high.', ch: [79] }
  ],
  desk: [{ h: 'On the desk', ic: 'calc', b: ['Run the gross-up before pricing.', 'Book loans in the right entity.', 'Collect residence certificates at closing.'] }],
  jar: [['WHT', 'Withholding tax', 'Gross basis'], ['Gross-up', 'Increasing payment to cover WHT', 'Borrower cost'], ['Qualifying Lender', 'Lender entitled to gross payments', 'LMA'], ['Treaty Lender', 'Lender relying on a treaty', 'Formalities'], ['DTTP', 'UK treaty passport', 'HMRC'], ['Beneficial ownership', 'Real owner of income', 'Treaty test'], ['PPT', 'Principal purpose test', 'MLI'], ['Tax credit', 'Credit for foreign tax', 'Home country'], ['Thin cap', 'Debt-to-equity limit', 'Borrower'], ['Interest barrier', '30% EBITDA cap', 'ATAD'], ['Portfolio interest', 'US exemption', 'Registered debt'], ['Quoted Eurobond', 'UK exemption', 'Listed bonds']],
  take: ['WHT is on gross interest; lenders earn margin.', 'Gross-up of 20% WHT costs the borrower 25% extra.', 'Qualifying Lender status decides gross-up protection.', 'Hubs: Ireland, Luxembourg, Hong Kong, Singapore, Mauritius, UAE.', 'France, Germany, Netherlands, Hong Kong and UAE charge 0% on ordinary interest.'],
  quiz: [
    { q: 'Gross-up for 20% WHT on 100 of net interest?', o: ['125', '120', '100', '80'], a: 0, w: '100 ÷ 0.8.' },
    { q: 'Best treaty route into India for a bank?', o: ['UAE, 5%', 'US, 15%', 'Singapore, 10%', 'UK, 15%'], a: 0, w: 'UAE banks.' },
    { q: 'Who gets gross-up under the LMA?', o: ['Qualifying Lenders', 'All lenders', 'Only agents', 'None'], a: 0, w: 'Others bear the WHT.' },
    { q: 'Why does a treaty not fully help in China?', o: ['VAT and surcharges stay', 'Treaties are void', 'Rates rise', 'Banks excluded'], a: 0, w: 'Treaty cuts only income tax.' }
  ]
},
{
  id: 'docs', t: 'Loan documentation: LMA, LSTA and APLMA', short: 'Documents', ic: 'book', img: 'dd-docs.webp', col: 2,
  tag: 'The control loop: representations, undertakings and Events of Default.',
  why: 'A facility agreement is a control system. Representations give a picture of the borrower, undertakings keep it that way, financial covenants measure it and Events of Default let lenders act. The three market forms share this logic but differ in detail.',
  ch: [80, 81, 84, 86, 87, 89, 90, 93, 94, 98, 101, 103, 104],
  stats: [
    ['Majority Lenders (LMA)', '66⅔%', 'Of commitments'],
    ['Required Lenders (LSTA)', '>50%', 'Of loans and commitments'],
    ['Typical leverage covenant', '3.0–5.0×', 'Net debt to EBITDA'],
    ['Interest cover covenant', '3.0–4.0×', 'EBITDA to interest'],
    ['Grace period, non-payment', '3–5 business days', 'Technical or administrative'],
    ['Cross-default threshold', 'Negotiated', 'Often a fixed amount or % of EBITDA']
  ],
  ex: { t: 'The control loop', sc: [
    { k: 'eq', t: 'How the clauses fit', parts: [['Representations', 'Picture at signing, repeated'], ['+ undertakings', 'Keep it that way'], ['+ financial covenants', 'Measure it each quarter'], ['= Events of Default', 'Act when it breaks: accelerate, enforce']] },
    { k: 'vs', t: 'LMA versus LSTA', a: { t: 'LMA (English law)', items: ['Majority Lenders 66⅔%', 'Material adverse change Event of Default common', 'Transfer by novation (transfer certificate)', 'Security trustee'] }, b: { t: 'LSTA (New York law)', items: ['Required Lenders >50%', 'MAC usually only as a condition to drawdown', 'Assignment and assumption', 'Collateral agent'] }, cap: 'LMA: more lender-friendly in investment grade.', cap2: 'LSTA: cov-lite leveraged loans with incurrence tests.' },
    { k: 'list', t: 'The covenant toolkit', items: [['target', 'Leverage: net debt ÷ EBITDA'], ['percent', 'Interest cover: EBITDA ÷ interest'], ['coin', 'Cashflow cover: cashflow ÷ debt service'], ['gear', 'Capex limits'], ['layers', 'Negative pledge, disposals, change of business']] }
  ] },
  basics: [
    { h: 'The document suite', ic: 'layers', b: ['Facility agreement, fee letters, security documents.', 'Intercreditor agreement.', 'Hedging under ISDA.'] },
    { h: 'Conditions precedent', ic: 'key', b: ['Constitutional documents, opinions, KYC.', 'Security and perfection steps.', 'Financial statements and base case.'] },
    { h: 'Covenants', ic: 'target', b: ['Maintenance: tested every quarter.', 'Incurrence: tested only when taking an action.', 'EBITDA add-backs change the result.'] },
    { h: 'Transfers', ic: 'swap', b: ['Novation, assignment, sub-participation.', 'Borrower consent rights and white lists.', 'Disqualified lender lists.'] }
  ],
  chain: { t: 'Life of a facility', why: 'Select a stage.', n: [
    { ic: 'book', t: 'Term sheet', b: ['Commercial terms; usually non-binding.'] },
    { ic: 'key', t: 'Signing and CPs', b: ['Conditions satisfied before first drawing.'] },
    { ic: 'coin', t: 'Utilisation', b: ['Notices, interest periods, benchmarks (SOFR, SONIA, €STR).'] },
    { ic: 'eye', t: 'Monitoring', b: ['Compliance certificates and information undertakings.'] },
    { ic: 'warn', t: 'Default', b: ['Waiver, amendment or acceleration.'] }] },
  drivers: [
    ['Maintenance covenants', 'up', 'Early warning and a seat at the table.'],
    ['EBITDA add-backs', 'down', 'Inflate EBITDA and headroom.'],
    ['Cov-lite', 'down', 'No maintenance test for term loans.'],
    ['Sacred rights', 'up', 'Unanimous consent for core terms.'],
    ['Transfer restrictions', 'down', 'Borrower consent limits liquidity.']
  ],
  charts: [
    { id: 'docs-hr', type: 'bar', ic: 'chart', t: 'Covenant headroom example', why: 'Leverage of 3.5× against a 4.5× covenant gives 22% EBITDA headroom.', x: ['Actual leverage', 'Covenant level'], suf: '×', s: [{ n: 'Net debt ÷ EBITDA', v: [3.5, 4.5] }], src: 'Worked example (Chapter IIIA.8): headroom = 1 − 3.5 ÷ 4.5 = 22%', ch: [87] }
  ],
  flows: [
    { id: 'docs-eod', t: 'From breach to acceleration', why: 'The LMA Events of Default mechanics.', ch: [89], s: [
      { k: 'start', t: 'Covenant breached', d: 'Shown in the compliance certificate.' },
      { k: 'dec', t: 'Equity cure available?', d: 'Sponsor injects cash to fix the ratio.', y: 'Cure and continue', n: 'Event of Default' },
      { k: 'dec', t: 'Majority Lenders instruct?', d: '66⅔% of commitments.', y: 'Accelerate, cancel, enforce', n: 'Waiver or amendment' }] }
  ],
  cmp: [
    { t: 'The three market forms', ic: 'book', why: 'More dots = more of that feature.', cols: ['Form', 'Lender protection', 'Borrower flexibility', 'Use'], rows: [['LMA investment grade', 3, 1, 3], ['LMA leveraged', 2, 2, 3], ['LSTA (US leveraged)', 1, 3, 3], ['APLMA', 3, 1, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [93, 104] }
  ],
  desk: [{ h: 'Negotiation playbook', ic: 'hand', b: ['Lender: tighten add-backs, keep maintenance tests, limit baskets.', 'Borrower: wider baskets, equity cures, MFN sunsets.', 'Both: definitions decide the outcome.'] }],
  jar: [['Facility agreement', 'Main loan contract', 'LMA'], ['Credit agreement', 'US equivalent', 'LSTA'], ['CP', 'Condition precedent', 'Before drawing'], ['Representation', 'Statement of fact', 'Repeated'], ['Undertaking', 'Promise', 'Covenant'], ['Event of Default', 'Trigger for remedies', 'Acceleration'], ['Majority Lenders', '66⅔%', 'LMA'], ['Required Lenders', '>50%', 'LSTA'], ['Equity cure', 'Sponsor fixes ratio', 'Leveraged'], ['Cov-lite', 'No maintenance covenants', 'Term loans'], ['Incurrence test', 'Tested on action', 'Debt, payments'], ['Sacred rights', 'Unanimous-consent terms', 'Pricing, maturity']],
  take: ['Reps, undertakings and covenants feed Events of Default.', 'LMA Majority Lenders 66⅔%; LSTA Required Lenders >50%.', 'Maintenance covenants test quarterly; incurrence only on action.', 'EBITDA definitions decide headroom.', 'Transfers by novation (LMA) or assignment (LSTA).'],
  quiz: [
    { q: 'Majority Lenders threshold in the LMA?', o: ['66⅔%', '50%', '75%', '100%'], a: 0, w: 'Of total commitments.' },
    { q: 'What is cov-lite?', o: ['No maintenance financial covenants', 'No security', 'No Events of Default', 'No representations'], a: 0, w: 'Incurrence tests only.' },
    { q: 'Headroom at 3.5× actual against 4.5× covenant?', o: ['About 22%', '10%', '29%', '1×'], a: 0, w: '1 − 3.5/4.5.' },
    { q: 'How does the LMA transfer a loan?', o: ['Novation by transfer certificate', 'Sub-participation only', 'Deed of gift', 'Court order'], a: 0, w: 'Assignment is also available.' }
  ]
},
{
  id: 'hyic', t: 'High yield and intercreditor', short: 'High yield', ic: 'chart', img: 'dd-hyic.webp', col: 3,
  tag: 'Incurrence covenants, the waterfall between creditor groups and liability management.',
  why: 'Leveraged capital structures combine super senior RCFs, term loans and high-yield bonds. The intercreditor agreement decides who enforces and who is paid first. High-yield covenants restrict actions rather than test ratios, which leaves room for liability management.',
  ch: [99, 102, 113, 114, 115, 116],
  stats: [
    ['Ratio debt test', '2.0×', 'Fixed charge coverage, typical'],
    ['Change of control put', '101%', 'Of principal'],
    ['Super senior RCF priority', 'First', 'On enforcement proceeds'],
    ['Standstill for juniors', '90–179 days', 'Typical intercreditor'],
    ['TIA section 316(b)', 'Unanimity', 'For payment terms of US public bonds'],
    ['Builder basket', '50% of CNI', 'Restricted payments capacity']
  ],
  ex: { t: 'The capital structure', sc: [
    { k: 'list', t: 'Who ranks where', items: [['lock', 'Super senior RCF: first on enforcement proceeds'], ['layers', 'Term loan B and senior secured notes: pari passu'], ['link', 'Second lien: shares security, paid after first lien'], ['users', 'Senior unsecured and HoldCo PIK: structurally subordinated'], ['pie', 'Equity']] },
    { k: 'vs', t: 'Loans versus bonds', a: { t: 'Loans', items: ['Maintenance covenants (if not cov-lite)', 'Floating rate', 'Prepayable at par', 'Private; trades through agent'] }, b: { t: 'High-yield bonds', items: ['Incurrence covenants only', 'Fixed rate', 'Non-call period; make-whole', 'Public; trustee'] }, cap: 'Loans: monitor.', cap2: 'Bonds: restrict.' },
    { k: 'eq', t: 'An uptier transaction', parts: [['Majority lenders', 'Amend to allow new priming debt'], ['+ exchange', 'Majority exchange into new super senior'], ['− minority', 'Left subordinated'], ['= blockers', 'Serta and Mitel litigation; sacred rights']] }
  ] },
  basics: [
    { h: 'Intercreditor basics', ic: 'book', b: ['Ranking of debt and security.', 'Enforcement instructions and standstill.', 'Release of guarantees and security on distressed disposal.'] },
    { h: 'HY covenants', ic: 'target', b: ['Limitation on debt, restricted payments, liens.', 'Asset sales and change of control.', 'Affiliate transactions.'] },
    { h: 'European versus US HY', ic: 'globe', b: ['European HY uses English-law intercreditors with security.', 'US HY often unsecured.', 'Asian HY: keepwells and offshore structures.'] },
    { h: 'Liability management', ic: 'warn', b: ['Drop-down to unrestricted subsidiaries (J.Crew).', 'Uptier (Serta).', 'Double-dip structures.'] }
  ],
  chain: { t: 'Enforcement under the intercreditor', why: 'Select a step.', n: [
    { ic: 'warn', t: 'Default', b: ['Senior Event of Default.'] },
    { ic: 'users', t: 'Instructing group', b: ['Senior creditors instruct the security agent.'] },
    { ic: 'clock', t: 'Standstill', b: ['Juniors wait 90–179 days.'] },
    { ic: 'gear', t: 'Distressed disposal', b: ['Sale of shares; release of claims below.'] },
    { ic: 'coin', t: 'Waterfall', b: ['Super senior, senior, second lien, then others.'] }] },
  drivers: [
    ['Super senior status', 'up', 'First on proceeds.'],
    ['Release provisions', 'up', 'Clean sale on enforcement.'],
    ['Wide baskets', 'down', 'Value leakage.'],
    ['LME blockers', 'up', 'Protect against uptiers and drop-downs.'],
    ['Structural subordination', 'down', 'HoldCo debt behind OpCo creditors.']
  ],
  charts: [
    { id: 'hy-wf', type: 'bar', ic: 'layers', t: 'Recovery by layer on an enterprise value of 800', why: 'Example structure of 1,000 of debt.', x: ['Super senior RCF (100)', 'Senior secured (650)', 'Second lien (150)', 'Senior unsecured (100)'], suf: '%', s: [{ n: 'Recovery', v: [100, 100, 33, 0] }], src: 'Worked example: 800 covers RCF 100 and senior 650, leaving 50 for second lien 150', ch: [99] }
  ],
  flows: [
    { id: 'hy-dd', t: 'Checking for drop-down risk', why: 'J.Crew-style transfers.', ch: [102, 114], s: [
      { k: 'start', t: 'Read the investments covenant', d: 'Capacity to invest in unrestricted subsidiaries.' },
      { k: 'dec', t: 'Can material IP be transferred?', d: 'Look for a J.Crew blocker.', y: 'Risk: collateral can leave', n: 'Protected' },
      { t: 'Price the risk', d: 'Negotiate blockers or price wider.' }] }
  ],
  cmp: [
    { t: 'Covenant styles', ic: 'scale', why: 'More dots = more of that feature.', cols: ['Instrument', 'Maintenance', 'Incurrence', 'Flexibility'], rows: [['IG loan', 3, 1, 1], ['Leveraged loan', 1, 3, 2], ['Cov-lite TLB', 0, 3, 3], ['HY bond', 0, 3, 3]], key: 'Dots: 0 = none, 3 = high.', ch: [116] }
  ],
  desk: [{ h: 'Leading LME cases', ic: 'book', b: ['J.Crew (2016): IP drop-down.', 'Serta (2020, Fifth Circuit 2024): uptier not open-market purchase.', 'Mitel (2024, NY): uptier upheld under its documents.'] }],
  jar: [['Intercreditor', 'Agreement among creditor groups', 'Ranking'], ['Super senior', 'First on proceeds', 'RCF'], ['Standstill', 'Junior wait period', '90–179 days'], ['Distressed disposal', 'Enforcement sale', 'Releases'], ['Incurrence covenant', 'Restricts actions', 'HY'], ['Restricted payment', 'Dividend or similar', 'Builder basket'], ['Make-whole', 'Early redemption premium', 'Bonds'], ['Change of control', '101% put', 'HY'], ['Uptier', 'Priming exchange', 'Serta'], ['Drop-down', 'Transfer to unrestricted sub', 'J.Crew'], ['Unrestricted subsidiary', 'Outside the covenants', 'LME risk'], ['PIK', 'Payment in kind', 'HoldCo']],
  take: ['Super senior RCF first; senior secured pari passu below.', 'Juniors stand still while seniors enforce.', 'HY covenants restrict actions; loans may test.', 'LMEs exploit loose baskets; use blockers.', 'Change of control put at 101%.'],
  quiz: [
    { q: 'What is the change of control put in a HY bond?', o: ['101%', '100%', '105%', 'Make-whole'], a: 0, w: 'Standard.' },
    { q: 'Recovery of a 150 second lien on EV 800 behind 750 seniors?', o: ['33%', '0%', '50%', '100%'], a: 0, w: '50 ÷ 150.' },
    { q: 'What is a J.Crew blocker?', o: ['Bars transfer of material IP to unrestricted subsidiaries', 'Bars dividends', 'Bars uptiers', 'Bars new lenders'], a: 0, w: 'After the 2016 drop-down.' },
    { q: 'Junior standstill typical length?', o: ['90–179 days', '10 days', '2 years', 'None'], a: 0, w: 'Negotiated.' }
  ]
},
{
  id: 'fund', t: 'Fund finance', short: 'Fund finance', ic: 'pie', img: 'dd-fund.webp', col: 4,
  tag: 'Subscription lines, NAV facilities and security over uncalled capital.',
  why: 'Funds borrow against investors\' promises to pay (subscription lines) or against the portfolio (NAV facilities). The collateral is a contractual right in a partnership, so perfection and enforcement depend on the limited partnership agreement and the fund\'s jurisdiction.',
  ch: [124, 125, 126, 127, 128, 129, 131, 132, 133, 137, 138, 139],
  stats: [
    ['Subscription line advance rate', '90% / 65%', 'Included investors by rating'],
    ['NAV LTV, typical', '10–25%', 'Of portfolio value'],
    ['Subscription line tenor', '1–3 years', 'Revolving'],
    ['Concentration limit', 'Typical', 'Per investor caps in borrowing base'],
    ['Investor default rate', 'Very low', 'Historically'],
    ['Security', 'Calls and accounts', 'Assignment of call rights and collateral account']
  ],
  ex: { t: 'Sub line versus NAV', sc: [
    { k: 'vs', t: 'Two collateral pools', a: { t: 'Subscription line', items: ['Collateral: uncalled commitments', 'Security over call rights and account', 'Borrowing base by investor quality', 'Early life of the fund'] }, b: { t: 'NAV facility', items: ['Collateral: portfolio value', 'Share pledges over holding vehicles', 'LTV covenant', 'Later life of the fund'] }, cap: 'Sub line: lend against promises.', cap2: 'NAV: lend against assets.' },
    { k: 'eq', t: 'Borrowing base', parts: [['Included investor A (rated)', 'Uncalled 100 × 90% = 90'], ['+ designated investor B', 'Uncalled 50 × 65% = 32.5'], ['− excluded investors', '0'], ['= borrowing base', '122.5']] },
    { k: 'list', t: 'Perfecting over uncalled capital', items: [['key', 'Assignment of the GP\'s right to call capital'], ['bank', 'Security over the collateral account'], ['hand', 'Investor letters acknowledging the facility'], ['book', 'UCC filings (Delaware) or notice (Cayman, Luxembourg, England)']] }
  ] },
  basics: [
    { h: 'What a fund is', ic: 'users', b: ['Usually a limited partnership: GP manages, LPs commit capital.', 'Capital called over the investment period.', 'Delaware, Cayman, Luxembourg, England, Ireland, Singapore VCC.'] },
    { h: 'Products', ic: 'layers', b: ['Subscription lines, hybrids, NAV.', 'GP and management fee lines.', 'Rated feeders, CFOs, preferred equity.'] },
    { h: 'Enforcement', ic: 'warn', b: ['Lender steps in to call capital.', 'Investor default provisions in the LPA.', 'Case law on investor obligations.'] },
    { h: 'Regulation and tax', ic: 'bank', b: ['Basel capital treatment; AIFMD II leverage limits.', 'ILPA guidance on sub lines and NAV.', 'UBTI and withholding for fund lenders.'] }
  ],
  chain: { t: 'Security in a sub line', why: 'Select a piece.', n: [
    { ic: 'key', t: 'Call rights', b: ['Assignment of the right to issue capital calls.'] },
    { ic: 'bank', t: 'Collateral account', b: ['All capital contributions paid into a pledged account.'] },
    { ic: 'hand', t: 'Investor acknowledgement', b: ['Investor letters, often waived in practice.'] },
    { ic: 'book', t: 'Perfection', b: ['UCC-1 in Delaware; notice in Cayman.'] },
    { ic: 'warn', t: 'Enforcement', b: ['Lender issues calls in the GP\'s name.'] }] },
  drivers: [
    ['High-quality investors', 'up', 'Pension funds and sovereign funds rarely default.'],
    ['LPA lender-friendly terms', 'up', 'Investor waivers of defences and set-off.'],
    ['Sovereign immunity', 'down', 'Some investors claim immunity.'],
    ['Concentration', 'down', 'Large single investors.'],
    ['NAV valuation risk', 'down', 'Portfolio marks fall in downturns.']
  ],
  charts: [
    { id: 'fund-bb', type: 'bar', ic: 'calc', t: 'Borrowing base build', why: 'Advance rates by investor type.', x: ['Included (rated)', 'Designated', 'Excluded'], s: [{ n: 'Contribution', v: [90, 32.5, 0] }], src: 'Worked example (Chapter IIID.5)', ch: [128] }
  ],
  flows: [
    { id: 'fund-enf', t: 'Enforcing a sub line', why: 'When the fund defaults.', ch: [131], s: [
      { k: 'start', t: 'Event of Default', d: 'Fund fails to repay.' },
      { t: 'Lender issues capital calls', d: 'Under the power of attorney.' },
      { k: 'dec', t: 'Investors pay?', d: 'LPA obligations.', y: 'Proceeds into collateral account', n: 'Default remedies under the LPA' }] }
  ],
  cmp: [
    { t: 'Fund products', ic: 'pie', why: 'More dots = more of that feature.', cols: ['Product', 'Collateral quality', 'Valuation risk', 'Fund stage'], rows: [['Sub line', 3, 0, 1], ['Hybrid', 2, 2, 2], ['NAV', 2, 3, 3], ['GP line', 1, 2, 2]], key: 'Dots: 0 = none, 3 = high.', ch: [126] }
  ],
  desk: [{ h: 'Diligence', ic: 'eye', b: ['Read the LPA for borrowing powers and investor obligations.', 'Check side letters.', 'Map vehicles and perfection steps.'] }],
  jar: [['Sub line', 'Subscription facility', 'Uncalled capital'], ['NAV facility', 'Loan against portfolio', 'LTV'], ['LPA', 'Limited partnership agreement', 'Fund constitution'], ['GP', 'General partner', 'Manager'], ['LP', 'Limited partner', 'Investor'], ['Uncalled capital', 'Commitments not yet drawn', 'Collateral'], ['Borrowing base', 'Advance capacity', 'By investor'], ['Included investor', 'High-quality investor', '90%'], ['Designated investor', 'Lower quality', '65%'], ['Side letter', 'Investor-specific terms', 'Diligence'], ['ILPA', 'Institutional Limited Partners Association', 'Guidance'], ['UBTI', 'Unrelated business taxable income', 'US tax-exempt investors']],
  take: ['Sub lines lend against uncalled commitments.', 'NAV facilities lend against portfolio value.', 'Security: call rights plus collateral account.', 'Borrowing base by investor quality.', 'Read the LPA and side letters.'],
  quiz: [
    { q: 'Collateral for a subscription line?', o: ['Uncalled capital commitments', 'Portfolio companies', 'Management fees', 'Real estate'], a: 0, w: 'Call rights and the account.' },
    { q: 'Borrowing base with 100 included at 90% and 50 designated at 65%?', o: ['122.5', '150', '90', '135'], a: 0, w: '90 + 32.5.' },
    { q: 'Typical NAV facility LTV?', o: ['10–25%', '60–80%', '90%', '100%'], a: 0, w: 'Conservative.' },
    { q: 'How is a Delaware LP sub line perfected?', o: ['UCC-1 filing', 'Notarial deed', 'Land registry', 'None'], a: 0, w: 'Article 9.' }
  ]
}
);
(function () {
  function F(id, name, ic, hook, rule, thresh, ladder, tree, prices, spec, cards) {
    return { id: id, name: name, ic: ic, img: 'm-' + id + '.webp', hook: hook, rule: rule, thresh: thresh, threshsrc: 'From the primer, capstone and jurisdiction chapters', ladder: { t: 'Who is paid first in a ' + name + ' liquidation', cols: ['Claim', 'Source'], rows: ladder, src: 'From the primer, priority tables' }, tree: tree, treesrc: 'From the primer, procedure chapters', prices: prices, pricesrc: 'From the primer, comparison tables', spec: spec, specsrc: 'From the primer, statute tables', cards: cards };
  }
  function R(g, m0, m1, p, why, use) { return { g: g, m: [m0, m1], p: p, why: why, use: use }; }
  VIS.mem = { fam: [
    F('england', 'England and Wales', 'flag', 'Twenty-one days to file, six months to prefer, seventy-five per cent to bind.',
      ['Register every charge within 21 days or it is void against the officeholder.', 'Fixed charge beats expenses, preferential creditors and the prescribed part; floating does not.', 'A scheme needs every class; a plan can cram down a class that is no worse off.'],
      [['Charge registration', '21 days'], ['Preference look-back', '6 months (2 years connected)'], ['Undervalue look-back', '2 years'], ['Late floating charge', '12 months (2 years connected)'], ['Prescribed part cap', 'GBP 800,000'], ['Part A1 moratorium', '20 business days'], ['Scheme and plan majority', '75% by value'], ['Statutory demand', 'GBP 750']],
      [R('Fixed-charge holder', 'Fixed-charge assets', 'Schedule B1, IA 1986', 'premium', 'Paid from its own collateral before anyone else', 'Take fixed charges with real control'), R('Expenses', 'Administrator and liquidator costs', 'IA 1986 s176ZA', 'premium', 'Process costs come first from floating assets', 'Budget for them in recovery models'), R('Ordinary preferential', 'Employees (capped)', 'Schedule 6', 'premium', 'Wages and holiday pay', 'Deduct from floating recoveries'), R('Secondary preferential', 'HMRC (VAT, PAYE, NIC)', 'Since December 2020', 'premium', 'Taxes collected for the Crown', 'Size HMRC exposure in diligence'), R('Prescribed part', '50% first GBP 10k + 20% rest', 'Cap GBP 800,000', 'discount', 'Ring-fenced for unsecured creditors', 'Model as a deduction from floating'), R('Floating-charge holder', 'Net floating property', 'After the prescribed part', 'par', 'The secured lender\'s floating recovery', 'Push assets into fixed charges'), R('Unsecured creditors', 'Pari passu', 'After the floating charge', 'discount', 'Share pro rata', 'Avoid being here')],
      [{ s: 'Distress', d: 'Covenant breach', out: [['Waiver', 'Majority Lenders'], ['Standstill', 'Short breathing space']] }, { s: 'Moratorium', d: 'Part A1 or administration', out: [['Part A1', 'Directors stay'], ['Administration', 'Administrator runs it']] }, { s: 'Compromise', d: 'Scheme, plan or CVA', out: [['Scheme', '75% + number'], ['Plan', 'Cram-down']] }, { s: 'Exit', d: 'Sale or liquidation', out: [['Pre-pack', 'Day-one sale'], ['Liquidation', 'Waterfall']] }],
      [['Fixed charge', '>', 'Floating charge', 'Bypasses expenses, preferential and the prescribed part'], ['Plan', '>', 'Scheme', 'For debtors facing a hostile class: cram-down'], ['QFCH lender', '>', 'Unsecured creditor', 'Chooses the administrator'], ['Old security', '>', 'New security for old debt', 'Outside look-backs']],
      [['Administration', 'Schedule B1 IA 1986', '1 year term', 'Administrator', 'QFCH appoints'], ['Scheme', 'Part 26 CA 2006', '75% + majority in number', 'Directors', 'Every class must agree'], ['Restructuring plan', 'Part 26A CA 2006', '75% by value', 'Directors', 'Cram-down risk'], ['Preference', 's239 IA 1986', '6 months', 'Officeholder', 'Desire to prefer'], ['Registration', 's859A CA 2006', '21 days', 'Companies House', 'Void if late']],
      [['Charge registration deadline in England?', '21 days (s859A)'], ['Prescribed part formula?', '50% of first GBP 10,000 + 20% of the rest, cap GBP 800,000'], ['Preference look-back?', '6 months; 2 years for connected persons'], ['Scheme majority?', '75% by value and a majority in number in each class'], ['Plan cram-down conditions?', 'A: no worse off than relevant alternative; B: an in-the-money class approves'], ['Who can appoint an administrator out of court?', 'QFCH, the company or its directors'], ['WHT on yearly interest?', '20%'], ['HMRC preferential since?', 'December 2020 (secondary)']]),
    F('usny', 'United States and New York', 'building', 'Ninety days to prefer, two-thirds and half to accept, ten days to sell.',
      ['A perfected lien is a secured claim up to the value of the collateral.', 'The automatic stay stops everyone on filing, worldwide.', 'Cram-down of secured: keep the lien and get present value.'],
      [['Preference look-back', '90 days (1 year insiders)'], ['Fraudulent transfer', '2 years (state law up to 4–6)'], ['Class vote', '⅔ by amount + ½ by number'], ['Exclusivity', '120 days, to 18 months'], ['UCC disposition notice', '10 days'], ['Involuntary petition', '3 creditors, USD 21,050'], ['WHT', '30%'], ['NYC recording tax', '~2.8%']],
      [R('Secured creditor', 'To collateral value', 'Section 506', 'par', 'Secured claim to value; undersecured part unsecured', 'Perfect and value collateral'), R('DIP lender', 'Super-priority / priming lien', 'Section 364', 'premium', 'Can prime with adequate protection', 'Offer the DIP yourself'), R('Administrative expenses', 'Post-petition costs', 'Section 503(b)', 'premium', 'Needed to confirm a plan', 'Watch the budget'), R('Priority unsecured', 'Wages, taxes', 'Section 507', 'premium', 'Statutory priorities', 'Size in diligence'), R('General unsecured', 'Pro rata', 'Plan', 'discount', 'Absolute priority applies if dissenting', 'Avoid being here'), R('Equity', 'Last', 'Absolute priority', 'discount', 'Nothing unless creditors paid in full', 'N/A')],
      [{ s: 'Filing', d: 'Voluntary petition', out: [['Automatic stay', 'Section 362'], ['First-day orders', 'Cash, wages, DIP']] }, { s: 'Case', d: 'DIP runs it', out: [['363 sale', 'Free and clear'], ['Plan', 'Exclusivity 120 days']] }, { s: 'Vote', d: 'Classes', out: [['Accept', '⅔ + ½'], ['Cram-down', '1129(b)']] }, { s: 'Exit', d: 'Confirmation', out: [['Reorganised', 'New capital structure'], ['Chapter 7', 'Liquidation']] }],
      [['Perfected lien', '>', 'Unperfected lien', 'Strong-arm power defeats unperfected'], ['DIP lender', '>', 'Pre-petition lender', 'Priming with adequate protection'], ['Prepack', '>', 'Free-fall', 'Weeks, not years'], ['Swap counterparty', '>', 'Ordinary creditor', 'Safe harbours']],
      [['Automatic stay', '11 USC 362', 'On filing', 'Court', 'Relief for cause'], ['DIP finance', '11 USC 364', 'Priming', 'Court', 'Adequate protection'], ['Plan confirmation', '11 USC 1129', '⅔ + ½', 'Court', 'Cram-down'], ['Preference', '11 USC 547', '90 days', 'Trustee', 'No intent'], ['Perfection', 'UCC 9-310', 'File UCC-1', 'Secured party', 'State of organisation']],
      [['US preference look-back?', '90 days; 1 year for insiders'], ['Chapter 11 class acceptance?', '⅔ by amount and > ½ by number'], ['Where to file a UCC-1 for a Delaware LLC?', 'Delaware'], ['How to perfect over a deposit account?', 'Control (DACA)'], ['Exclusivity period?', '120 days, up to 18 months'], ['Purdue Pharma (2024)?', 'No non-consensual third-party releases'], ['US WHT on interest?', '30%; portfolio interest and treaties to 0%'], ['UCC disposition notice?', '10 days (non-consumer)']]),
    F('france', 'France', 'flag', 'Forty-five days to file, eighteen months suspect, two-thirds to bind.',
      ['Fiducie and Dailly beat pledges because title is outside the estate.', 'Employees\' superprivilège ranks ahead of everyone.', 'Classes and cross-class cram-down since 2021.'],
      [['Filing duty', '45 days'], ['Conciliation', '4 + 1 months'], ['Suspect period', 'Up to 18 months'], ['Class majority', '⅔ of votes cast'], ['Accelerated safeguard', '2 + 2 months'], ['Observation period', 'Up to 18 months'], ['WHT', '0% (75% non-cooperative)'], ['Thin cap', '1.5:1']],
      [R('Superprivilège des salaires', 'Last 60 days of wages', 'Labour Code', 'premium', 'Ahead of all', 'Deduct first'), R('Procedure costs', 'Court costs', 'Commercial Code', 'premium', 'Post-opening', 'Model them'), R('Conciliation new money', 'Privilege L611-11', 'Commercial Code', 'premium', 'Ahead of pre-opening claims', 'Lend new money in conciliation'), R('Fiducie beneficiary', 'Outside estate', 'Civil Code', 'premium', 'Title held by fiduciary', 'Use for shares'), R('Secured (hypothèque, nantissement)', 'Collateral', 'Civil Code', 'par', 'Stayed in safeguard', 'Expect delay'), R('Unsecured', 'Pro rata', 'Plan', 'discount', 'Plan terms', 'Avoid')],
      [{ s: 'Quiet', d: 'Confidential', out: [['Mandat ad hoc', 'Mediation'], ['Conciliation', 'Up to 5 months']] }, { s: 'Safeguard', d: 'Before cessation', out: [['Stay', 'Secured too'], ['Classes', 'Above thresholds']] }, { s: 'Accelerated', d: 'From conciliation', out: [['Classes always', '⅔'], ['2–4 months', 'Fast']] }, { s: 'Terminal', d: 'After cessation', out: [['Reorganisation', 'Administrator'], ['Liquidation', 'Liquidator']] }],
      [['Fiducie', '>', 'Nantissement', 'Outside the estate'], ['Conciliation new money', '>', 'Old money', 'Privilege'], ['Dailly', '>', 'Ordinary assignment', 'Effective from the bordereau date'], ['Employees', '>', 'Secured lenders', 'Superprivilège']],
      [['Conciliation', 'L611-4', '4 + 1 months', 'Conciliator', 'New money privilege'], ['Safeguard', 'L620-1', 'Observation up to 18 months', 'Debtor + administrator', 'Stay on secured'], ['Accelerated safeguard', 'L628-1', '2 + 2 months', 'Debtor', 'Classes always'], ['Nullities', 'L632-1', 'Up to 18 months', 'Court', 'Security for old debt void'], ['Lender liability', 'L650-1', 'Exceptions only', 'Court', 'Fraud, interference, disproportion']],
      [['French filing duty?', '45 days after cessation des paiements'], ['French class majority?', '⅔ of votes cast'], ['Suspect period max?', '18 months'], ['Strongest French security?', 'Fiducie-sûreté'], ['WHT on ordinary interest?', '0%'], ['Who ranks first?', 'Employees (superprivilège)'], ['Conciliation length?', '4 months, extendable to 5'], ['Who can lend in France?', 'Licensed credit institutions, with fund exceptions']]),
    F('germany', 'Germany', 'flag', 'Three weeks to file, nine per cent to the administrator, seventy-five per cent to bind.',
      ['Accessory security follows the debt; non-accessory needs a purpose agreement.', 'Directors must file within three weeks of illiquidity.', 'StaRUG lets 75% of each group bind the rest.'],
      [['Filing: illiquidity', '3 weeks'], ['Filing: over-indebtedness', '6 weeks'], ['Illiquidity gap', '10%'], ['Costs contribution', '9%'], ['StaRUG majority', '75% of group'], ['Stabilisation order', 'Up to 8 months'], ['Incongruent cover', '1 month automatic'], ['Intentional prejudice', '4 years (payments)']],
      [R('Separation right (Aussonderung)', 'Owner\'s assets', 'Section 47 InsO', 'premium', 'Not estate assets', 'Retention of title'), R('Estate costs and liabilities', 'Procedure costs', 'Sections 54–55', 'premium', 'Ahead of all', 'Budget'), R('Preferential satisfaction (Absonderung)', 'Collateral less 9%', 'Sections 49–51, 170–171', 'par', 'Secured, minus costs', 'Model the 9%'), R('Insolvency creditors', 'Pro rata', 'Section 38', 'discount', 'Unsecured', 'Avoid'), R('Subordinated', 'Shareholder loans', 'Section 39', 'discount', 'Last', 'Watch sponsor loans')],
      [{ s: 'Tests', d: 'Illiquid or over-indebted', out: [['Illiquidity', 'File in 3 weeks'], ['Imminent', 'StaRUG option']] }, { s: 'Preliminary', d: '1–3 months', out: [['Provisional administrator', 'Court'], ['Insolvency money', '3 months wages']] }, { s: 'Opening', d: 'Main proceedings', out: [['Administrator', 'Regular'], ['Self-administration', 'Debtor']] }, { s: 'Plan', d: 'Insolvency plan or sale', out: [['Plan', 'Groups'], ['Sale', 'Asset deal']] }],
      [['Grundschuld', '>', 'Hypothek', 'Non-accessory; flexible'], ['Land security', '>', 'Movables', 'Not subject to the 9% costs'], ['StaRUG', '>', 'Insolvency', 'Faster, confidential option'], ['Early security', '>', 'Late security', 'Outside the look-backs']],
      [['Filing duty', 's15a InsO', '3/6 weeks', 'Directors', 'Criminal'], ['Costs contribution', 'ss170–171 InsO', '9%', 'Administrator', 'Movables'], ['StaRUG plan', 'StaRUG', '75% of group', 'Debtor', 'Cram-down'], ['Incongruent cover', 's131 InsO', '1–3 months', 'Administrator', 'New security'], ['Capital maintenance', 'ss30–31 GmbHG', 'Share capital', 'Directors', 'Limitation language']],
      [['German filing deadline for illiquidity?', '3 weeks'], ['Costs deducted from movable collateral?', 'About 9%'], ['StaRUG majority?', '75% of voting rights in each group'], ['Non-accessory land charge?', 'Grundschuld'], ['Illiquidity test?', '10% gap lasting more than 3 weeks'], ['WHT on ordinary interest?', '0%'], ['Why limitation language?', 'Capital maintenance (ss30–31 GmbHG)'], ['Stabilisation order max?', '8 months']]),
    F('dutch', 'The Netherlands', 'flag', 'Separatists enforce; four months to cool; two-thirds to confirm; no appeal.',
      ['Secured creditors enforce as if there were no bankruptcy.', 'Undisclosed pledges registered with the tax authority.', 'WHOA: two-thirds of value voting; no appeal.'],
      [['Cooling-off', 'Up to 4 months'], ['WHOA majority', '⅔ value voting'], ['WHOA stay', 'Up to 8 months'], ['Pauliana presumption', '1 year'], ['WHT (affiliates)', '25.8% low-tax'], ['Interest cap', '24.5% EBITDA / EUR 1m'], ['Appeal against WHOA', 'None'], ['Bankruptcy appeal', '8 days']],
      [R('Separatist (pledge, mortgage)', 'Collateral', 'Article 57 Fw', 'premium', 'Enforce outside', 'Act within trustee deadline'), R('Estate debts', 'Costs', 'Fw', 'premium', 'Trustee fees', 'Budget'), R('Preferential', 'Tax authority', 'Statute', 'premium', 'Ahead of unsecured', 'Size'), R('Unsecured', 'Pro rata', 'Fw', 'discount', 'Residual', 'Avoid')],
      [{ s: 'Distress', d: 'Foreseeable inability', out: [['WHOA', 'Public or closed'], ['Surseance', 'Unsecured only']] }, { s: 'WHOA', d: 'Plan', out: [['Classes', '⅔'], ['Stay', 'Up to 8 months']] }, { s: 'Bankruptcy', d: 'Curator', out: [['Separatists', 'Enforce'], ['Pre-pack', 'Silent curator']] }],
      [['Separatist', '>', 'Unsecured', 'Outside the estate'], ['WHOA', '>', 'Surseance', 'Binds secured'], ['Registered undisclosed pledge', '>', 'Unregistered', 'Effective date'], ['Share pledge', '>', 'Asset security', 'Selecta speed']],
      [['Separatist right', 'Article 57 Fw', 'Outside', 'Pledgee', 'Enforce'], ['Cooling-off', 'Article 63a Fw', '4 months', 'Court', 'Delay'], ['WHOA', 'Article 369 Fw', '⅔', 'Debtor', 'No appeal'], ['Private sale', 'Article 3:251 BW', 'Court approval', 'Pledgee', 'Selecta'], ['Pauliana', 'Article 42 Fw', '1 year', 'Curator', 'Prejudice']],
      [['Dutch secured creditor status?', 'Separatist: enforces outside bankruptcy'], ['WHOA majority?', '⅔ of the value of those voting'], ['Cooling-off max?', '4 months'], ['Appeal against WHOA confirmation?', 'None'], ['Conditional WHT rate?', '25.8% to low-tax affiliates'], ['How is an undisclosed pledge perfected?', 'Notarial deed or registration with the tax authority'], ['Share pledge sale technique?', 'Private sale with court approval (Selecta)'], ['WHOA stay max?', '8 months']]),
    F('singapore', 'Singapore', 'flag', 'Thirty days to file, thirty days of moratorium, one year to prefer.',
      ['Register with ACRA within 30 days.', 'Applying for a scheme moratorium gives 30 days automatically.', 'Rescue finance can prime; section 70 cram-down.'],
      [['Charge registration', '30 days'], ['Automatic moratorium', '30 days'], ['Scheme majority', '75% + number'], ['Statutory demand', 'S$15,000'], ['Preference', '1 year (2 connected)'], ['Undervalue', '5 years'], ['WHT', '15%'], ['Mortgage stamp cap', 'S$500']],
      [R('Rescue finance super priority', 'Priming', 's67 IRDA', 'premium', 'Court can prime', 'Lend the rescue money'), R('Fixed-charge holder', 'Collateral', 'IRDA', 'par', 'From its assets', 'Take fixed'), R('Costs and preferential', 'Employees, tax', 's203 IRDA', 'premium', 'Before floating', 'Model'), R('Floating-charge holder', 'Floating assets', 'IRDA', 'par', 'After preferential', 'Fix'), R('Unsecured', 'Pro rata', 'IRDA', 'discount', 'Residual', 'Avoid')],
      [{ s: 'Moratorium', d: 'Section 64', out: [['30 days automatic', 'Extendable'], ['Worldwide', 'In personam']] }, { s: 'Scheme', d: 'Classes', out: [['75% + number', 'Each class'], ['Section 70', 'Cram-down']] }, { s: 'JM', d: 'Judicial management', out: [['Judicial manager', 'Replaces board'], ['Moratorium', 'Statutory']] }],
      [['Rescue lender', '>', 'Existing secured', 'Super priority'], ['Singapore bank', '>', 'Offshore lender', '0% WHT vs 15%'], ['UK bank', '>', 'US lender', '5% vs 15% (no US treaty)'], ['Scheme', '>', 'JM', 'Debtor control']],
      [['Moratorium', 's64 IRDA', '30 days', 'Court', 'Automatic'], ['Super priority', 's67 IRDA', 'Priming', 'Court', 'Adequate protection'], ['Cram-down', 's70 IRDA', 'Aggregate majority', 'Court', 'Secured bound'], ['Pre-pack', 's71 IRDA', 'No meeting', 'Court', 'Fast'], ['WHT', 's45 ITA', '15%', 'Borrower', 'Gross-up']],
      [['Singapore automatic moratorium?', '30 days on application'], ['Singapore WHT?', '15%'], ['UK bank treaty rate?', '5%'], ['Charge registration?', '30 days with ACRA'], ['Preference look-back?', '1 year; 2 years connected'], ['Cram-down section?', 'Section 70 IRDA'], ['Model Law since?', '2017'], ['Treaty with US?', 'None']]),
    F('hongkong', 'Hong Kong and China', 'flag', 'One month to register, ten thousand to petition, zero to withhold.',
      ['Hong Kong: no withholding on interest.', 'No statutory rescue; schemes and provisional liquidation.', 'China: SAFE registration, Zhongdeng and about 16.7% on interest.'],
      [['HK charge registration', '1 month'], ['HK statutory demand', 'HK$10,000'], ['HK preference', '6 months (2 years connected)'], ['HK undervalue', '5 years'], ['HK WHT', '0%'], ['China WHT + VAT', '~16.7%'], ['China HK treaty', '7%'], ['China thin cap', '2:1']],
      [R('Secured (fixed)', 'Collateral', 'Common law', 'par', 'Outside liquidation', 'Take fixed'), R('Costs and preferential', 'Employees, tax', 'CWUMPO s265', 'premium', 'Before floating', 'Model'), R('Floating-charge holder', 'Floating assets', 'CWUMPO', 'par', 'After preferential', 'Fix'), R('Unsecured', 'Pro rata', 'CWUMPO', 'discount', 'Residual', 'Avoid'), R('Offshore creditor of China group', 'HoldCo assets only', 'Structural', 'discount', 'Behind onshore creditors', 'Price it')],
      [{ s: 'Default', d: 'Offshore debt', out: [['Statutory demand', 'HK$10,000'], ['Petition', 'Winding up']] }, { s: 'Options', d: 'Restructure or wind up', out: [['Scheme', '75% + number'], ['PL', 'Limited by Lamtex']] }, { s: 'Onshore', d: 'Recognition', out: [['2021 mechanism', 'Pilot cities'], ['EBL reorganisation', 'Onshore']] }],
      [['HK lender', '>', 'China direct lender', '0% vs ~16.7%'], ['Share charge', '>', 'Keepwell', 'Real security vs comfort'], ['Onshore creditor', '>', 'Offshore creditor', 'Structural subordination'], ['NDRL guarantee', '>', 'Keepwell', 'Registered with SAFE']],
      [['Winding up', 'CWUMPO', 'HK$10,000', 'Court', 'Creditor petition'], ['Scheme', 'Companies Ordinance s673', '75% + number', 'Court', 'No cram-down'], ['Charges', 'Companies Ordinance s335', '1 month', 'Registry', 'Void if late'], ['Movables (China)', 'Civil Code', 'Zhongdeng', 'PBOC CRC', 'Register'], ['Foreign debt', 'SAFE rules', 'Registration', 'SAFE', 'Needed']],
      [['HK WHT on interest?', '0%'], ['China all-in on interest?', 'About 16.7% (10% + 6% VAT + surcharges)'], ['HK statutory demand?', 'HK$10,000'], ['Keepwell deed?', 'Comfort, not a guarantee'], ['China movables registry?', 'Zhongdeng (PBOC CRC)'], ['HK charge registration?', '1 month'], ['Cross-class cram-down in HK?', 'No'], ['Evergrande outcome?', 'Winding-up order in Hong Kong (2024)']]),
    F('india', 'India', 'flag', 'One crore to file, sixty-six to approve, three-thirty to finish.',
      ['IBC: creditor-in-control; CoC of financial creditors.', 'File CHG-1 within 30 days and register on CERSAI.', 'Dissenters get at least liquidation value.'],
      [['IBC threshold', 'Rs 1 crore'], ['CoC approval', '66%'], ['CIRP limit', '330 days'], ['Charge filing', '30 days (+60)'], ['Preference', '1 year (2 related)'], ['WHT', '20% + surcharge'], ['UAE bank', '5%'], ['Mauritius', '7.5%']],
      [R('CIRP costs', 'Process costs', 'Section 53', 'premium', 'First', 'Budget'), R('Secured relinquishing security + workmen (24 months)', 'Pari passu', 'Section 53(1)(b)', 'par', 'Secured with workmen', 'Relinquish or enforce'), R('Employees (12 months)', 'Wages', 'Section 53(1)(c)', 'premium', 'After secured', 'Model'), R('Unsecured financial creditors', 'Pro rata', 'Section 53(1)(d)', 'discount', 'Behind', 'Avoid'), R('Government dues + unpaid secured', 'Pari passu', 'Section 53(1)(e)', 'discount', 'Behind', 'Note')],
      [{ s: 'Default', d: 'Rs 1 crore', out: [['Section 7', 'Financial creditor'], ['Section 9', 'Operational creditor']] }, { s: 'Admission', d: 'NCLT', out: [['Moratorium', 'Section 14'], ['IRP', 'Takes control']] }, { s: 'CoC', d: 'Financial creditors', out: [['Plans', 'Section 29A eligibility'], ['66%', 'Approval']] }, { s: 'Outcome', d: 'NCLT', out: [['Plan', 'Binding'], ['Liquidation', 'Section 53']] }],
      [['Financial creditor', '>', 'Operational creditor', 'Votes on the CoC'], ['UAE bank', '>', 'US bank', '5% vs 10–15% WHT'], ['Secured relinquishing', '>', 'Unsecured', 'Section 53 rank'], ['IBC', '>', 'DRT', 'Speed and control']],
      [['CIRP', 'IBC s7', 'Rs 1 crore', 'NCLT', 'Moratorium'], ['CoC approval', 'IBC s30(4)', '66%', 'CoC', 'Commercial wisdom'], ['Waterfall', 'IBC s53', 'Order', 'Liquidator', 'Secured with workmen'], ['ECB', 'FEMA / RBI', 'Limits', 'RBI', 'End use'], ['Charge', 'Companies Act s77', '30 days', 'RoC', 'CHG-1']],
      [['IBC default threshold?', 'Rs 1 crore'], ['CoC approval?', '66%'], ['CIRP outer limit?', '330 days'], ['Charge filing form?', 'CHG-1 within 30 days'], ['Lowest bank treaty WHT into India?', 'UAE, 5%'], ['Who runs the company in CIRP?', 'Resolution professional'], ['Section 29A?', 'Bars ineligible bidders such as defaulting promoters'], ['Essar Steel (2019)?', 'CoC commercial wisdom respected']]),
    F('australia', 'Australia', 'flag', 'Thirteen days to decide, twenty to register, ten per cent to withhold.',
      ['PPSA: register on the PPSR or the security vests.', 'All-asset secured lender has 13 business days in a VA.', '128F and treaties take WHT to 0%.'],
      [['Decision period', '13 business days'], ['PPSR timing', '20 business days'], ['Unfair preference', '6 months (4 years related)'], ['Undervalue', '2 years (4 related)'], ['WHT', '10%'], ['128F', '0%'], ['Interest limit', '30% tax EBITDA'], ['Mortgage duty', 'None']],
      [R('Perfected secured (PPSA)', 'Collateral', 'PPSA', 'par', 'Priority by registration', 'Register first'), R('PMSI holder', 'Purchased goods', 'PPSA s62', 'premium', 'Primes earlier GSD', 'Search PPSR'), R('Costs and employees', 'Before circulating assets', 'Corporations Act s556, s561', 'premium', 'Out of circulating assets', 'Model'), R('Unsecured', 'Pro rata', 'Corporations Act', 'discount', 'Residual', 'Avoid'), R('Unperfected security', 'Vests in grantor', 'PPSA s267', 'discount', 'Lost', 'Register')],
      [{ s: 'VA', d: 'Appointment', out: [['Moratorium', 'Automatic'], ['13 days', 'Secured decision']] }, { s: 'Meetings', d: 'First and second', out: [['8 business days', 'First'], ['~25 business days', 'Second']] }, { s: 'Outcome', d: 'Vote', out: [['DOCA', 'Binding'], ['Liquidation', 'Waterfall']] }],
      [['Registered security', '>', 'Unregistered', 'Vesting rule'], ['PMSI', '>', 'GSD', 'Super-priority'], ['128F loan', '>', 'Bilateral loan', '0% WHT'], ['Receiver in 13 days', '>', 'Waiting', 'Escape moratorium']],
      [['VA', 'Corporations Act Pt 5.3A', '13 days', 'Administrator', 'Decision period'], ['Vesting', 'PPSA s267', 'Unperfected', 'Officeholder', 'Register'], ['WHT', 'ITAA s128B', '10%', 'Borrower', 'Gross-up'], ['Exemption', 'ITAA s128F', '0%', 'Issuer', 'Public offer'], ['Safe harbour', 's588GA', 'Better outcome', 'Directors', 'Restructuring']],
      [['VA decision period for all-asset secured?', '13 business days'], ['Unperfected security on insolvency?', 'Vests in the grantor (s267)'], ['Australian WHT?', '10%'], ['Syndicated loan exemption?', 'Section 128F public offer test'], ['Mortgage duty?', 'None in any state'], ['Unfair preference look-back?', '6 months; 4 years related'], ['Model Law since?', '2008'], ['PMSI?', 'Purchase-money security interest with super-priority']]),
    F('brazil', 'Brazil', 'flag', 'Fiduciary title outside; one-eighty days stay; one-fifty wages first.',
      ['Alienação fiduciária and cessão fiduciária sit outside RJ.', 'Register asset by asset; no floating charge.', 'Labour first, up to 150 minimum wages per worker.'],
      [['RJ stay', '180 days (once more)'], ['Labour cap', '150 minimum wages'], ['Termo legal', 'Up to 90 days'], ['WHT', '15% (25% havens)'], ['IOF', '0% over 364 days'], ['4131 registration', 'US$1m+'], ['Thin cap', '2:1'], ['Plan filing', '60 days']],
      [R('Fiduciary creditor', 'Owns the asset', 'Law 9,514; Law 11,101 s49', 'premium', 'Outside RJ', 'Use fiduciary security'), R('Extra-concursal claims', 'Post-filing', 'Law 11,101 s84', 'premium', 'First in bankruptcy', 'DIP'), R('Labour', 'Up to 150 minimum wages', 'Law 11,101 s83', 'premium', 'Ahead of secured', 'Deduct'), R('Secured (hipoteca, penhor)', 'To collateral value', 'Law 11,101 s83', 'par', 'Inside RJ', 'Expect plan'), R('Tax', 'After secured', 'Law 11,101 s83', 'discount', 'After secured', 'Note'), R('Unsecured', 'Pro rata', 'Law 11,101', 'discount', 'Residual', 'Avoid')],
      [{ s: 'Filing', d: 'RJ', out: [['Stay', '180 days'], ['DIP', 'Debtor runs']] }, { s: 'Plan', d: '60 days', out: [['Classes', 'Four'], ['Vote', 'Head and value']] }, { s: 'Outcome', d: 'Court', out: [['Confirmation', 'Article 58'], ['Falência', 'Bankruptcy']] }],
      [['Fiduciary creditor', '>', 'Mortgagee', 'Outside RJ'], ['Long loan', '>', 'Short loan', 'IOF 0% vs 3.5%'], ['Labour', '>', 'Secured', 'Up to 150 minimum wages'], ['Secured', '>', 'Tax', 'Unusual order']],
      [['RJ', 'Law 11,101', '180 days', 'Debtor', 'Stay'], ['Fiduciary exclusion', 's49 §3', 'Outside', 'Creditor', 'Essential assets'], ['Cram-down', 'Article 58', 'Weak', 'Court', 'No floor'], ['4131 loan', 'Law 4,131', 'US$1m+', 'Central Bank', 'Register'], ['IOF', 'Decree 6,306', '0% > 364 days', 'Borrower', 'Tenor']],
      [['Brazilian security outside RJ?', 'Alienação fiduciária and cessão fiduciária'], ['RJ stay?', '180 days, extendable once'], ['Labour priority cap?', '150 minimum wages per worker'], ['Brazil WHT?', '15%; 25% to tax havens'], ['IOF on long foreign loans?', '0% if average life > 364 days'], ['Where is a 4131 loan registered?', 'SCE-Crédito, Central Bank'], ['Floating charge in Brazil?', 'No; asset by asset'], ['Termo legal?', 'Up to 90 days']]),
    F('uae', 'United Arab Emirates', 'flag', 'Zero to withhold, nine to tax, six months to prefer.',
      ['Two systems: onshore civil law and common-law DIFC/ADGM.', 'Movables security on the EMCR.', 'Zero withholding makes the UAE a lending hub.'],
      [['WHT', '0%'], ['Corporate tax', '9% above AED 375k'], ['Top-up', '15% large groups'], ['Preference', '6 months (2 years insiders)'], ['Fraud look-back', 'Up to 15 years'], ['Interest cap', '30% EBITDA / AED 12m'], ['Dubai mortgage fee', '0.25%'], ['Restructuring majority', '⅔ of 50% quorum']],
      [R('Secured', 'After sale costs', 'Decree-Law 51/2023', 'par', 'First from collateral', 'Register on EMCR'), R('Preferred (tax, employees)', 'Statutory', 'Decree-Law 51/2023', 'premium', 'Preferred', 'Model'), R('Unsecured', 'Pro rata', 'Decree-Law 51/2023', 'discount', 'Residual', 'Avoid')],
      [{ s: 'Distress', d: 'Onshore', out: [['Preventive settlement', 'Pre-insolvency'], ['Restructuring', 'Court-supervised']] }, { s: 'Free zone', d: 'DIFC / ADGM', out: [['Administration', 'English-style'], ['Schemes', 'English-style']] }, { s: 'Terminal', d: 'Bankruptcy', out: [['Trustee', 'Sale'], ['Waterfall', 'Secured first']] }],
      [['ADGM holding', '>', 'Onshore holding', 'Floating charge and trust'], ['UAE lender', '>', 'Most lenders into India', '5% treaty for banks'], ['Registered movables', '>', 'Unregistered', 'EMCR priority'], ['UAE affiliate', '<', 'Other lender', 'Dutch 25.8% rule']],
      [['Bankruptcy Law', 'Decree-Law 51/2023', 'Onshore', 'Court', 'Restructuring'], ['Movables', 'Federal Law 4/2020', 'EMCR', 'Registry', 'Register'], ['DIFC insolvency', 'DIFC Law 1/2019', 'English-style', 'DIFC Courts', 'Common law'], ['ADGM insolvency', 'ADGM Regs 2022', 'English law', 'ADGM Courts', 'Floating charge'], ['Corporate tax', 'Decree-Law 47/2022', '9%', 'FTA', 'Deduction cap']],
      [['UAE WHT on interest?', '0%'], ['Onshore movables registry?', 'Emirates Movable Collateral Registry'], ['Floating charge onshore?', 'No (ADGM yes)'], ['UAE corporate tax?', '9% above AED 375,000'], ['Preference look-back?', '6 months; 2 years insiders'], ['Which court applies English law directly?', 'ADGM'], ['UAE bank treaty rate into India?', '5%'], ['Dutch risk for UAE lenders?', '25.8% conditional WHT']]),
    F('saudi', 'Saudi Arabia', 'flag', 'No interest in court, five per cent to withhold, three-sixty days to stay.',
      ['Courts do not enforce interest: use murabaha, ijara, tawarruq.', 'Commercial pledges on the Unified Registry since 2019.', 'Financial reorganisation with cram-down; tax ranks last.'],
      [['WHT', '5%'], ['Zakat', '2.5%'], ['Corporate tax', '20% non-Saudi share'], ['Reorganisation stay', '180 + 180 days'], ['Preference', '12 months (24 related)'], ['Pledge registry', '2019'], ['Bankruptcy Law', '2018'], ['CTL', '2023']],
      [R('Costs', 'Procedure', 'Bankruptcy Law', 'premium', 'First', 'Budget'), R('Secured', 'From collateral', 'Bankruptcy Law', 'par', 'After costs', 'Register pledge'), R('Employees', 'Wages', 'Bankruptcy Law', 'premium', 'Preferred', 'Model'), R('Unsecured', 'Pro rata', 'Bankruptcy Law', 'discount', 'Residual', 'Avoid'), R('Tax claims', 'Last', 'Bankruptcy Law', 'discount', 'Unusually last', 'Note')],
      [{ s: 'Distress', d: 'Options', out: [['Protective settlement', 'Pre-insolvency'], ['Financial reorganisation', 'Trustee']] }, { s: 'Stay', d: '180 + 180', out: [['Secured stayed', 'Yes'], ['Classes', 'Formed']] }, { s: 'Vote', d: 'Plan', out: [['⅔ + half unrelated', 'Class'], ['Cram-down', 'One class + 50%']] }, { s: 'End', d: 'Outcome', out: [['Ratified plan', 'Binding'], ['Liquidation', 'Waterfall']] }],
      [['Murabaha', '>', 'Interest loan', 'Enforceable profit'], ['Registered pledge', '>', 'Unregistered', 'Priority'], ['Secured', '>', 'Tax', 'Tax last'], ['5% WHT', '<', '15–20% peers', 'Low cost']],
      [['Bankruptcy Law', 'Royal Decree M/50 (2018)', '180 + 180', 'Court', 'Reorganisation'], ['Commercial pledge', 'Commercial Pledge Law 2018', 'Registry', 'Unified Registry', 'Register'], ['Mortgage', 'Real Estate Mortgage Law 2012', 'Registered', 'Registry', 'Land'], ['CTL', 'Civil Transactions Law 2023', 'Codified', 'Courts', 'Obligations'], ['WHT', 'Income Tax Law', '5%', 'Borrower', 'Gross-up']],
      [['Why Islamic structures in Saudi?', 'Courts do not enforce interest'], ['Saudi WHT on financing returns?', '5%'], ['Reorganisation stay max?', '360 days (180 + 180)'], ['Commercial pledge registry?', 'Unified Registry for Commercial Pledges (2019)'], ['Where do tax claims rank?', 'Last'], ['Zakat rate?', '2.5%'], ['Murabaha?', 'Cost-plus sale with deferred payment'], ['Civil Transactions Law?', '2023']])
  ],
  margins: [
    ['England (administration)', 'Administrator', 'Statutory; secured need consent or leave', 'No (plan yes)'],
    ['England (restructuring plan)', 'Directors', 'Only via Part A1 or administration', 'Yes, Conditions A and B'],
    ['United States (Chapter 11)', 'Debtor in possession', 'Automatic, worldwide, includes secured', 'Yes, section 1129(b)'],
    ['France (safeguard)', 'Debtor with administrator', 'Automatic, includes secured', 'Yes, since 2021'],
    ['Germany (StaRUG)', 'Debtor', 'Stabilisation order, up to 8 months', 'Yes'],
    ['Netherlands (WHOA)', 'Debtor', 'Court-ordered, up to 8 months', 'Yes, no appeal'],
    ['Hong Kong (scheme)', 'Debtor', 'None for schemes', 'No'],
    ['Singapore (scheme)', 'Debtor', 'Automatic 30 days on application', 'Yes, section 70'],
    ['Australia (VA)', 'Administrator', 'Automatic; 13-day secured window', 'No (one class)'],
    ['India (CIRP)', 'Resolution professional', 'Automatic on admission', 'Floor for dissenters'],
    ['Indonesia (PKPU)', 'Debtor with administrators', 'Temporary PKPU; secured up to 90 days', 'Limited'],
    ['Brazil (RJ)', 'Debtor in possession', '180 days; fiduciary creditors outside', 'Weak (article 58)'],
    ['UAE (restructuring)', 'Debtor under trustee', 'Yes; enforcement needs leave', 'If no worse than liquidation'],
    ['Turkey (concordat)', 'Debtor under commissioner', 'No sale of collateral during respite', 'No for secured'],
    ['Saudi Arabia (reorganisation)', 'Debtor under trustee', '180 + 180 days', 'Yes, one class + 50%'],
    ['Thailand (rehabilitation)', 'Planner', 'Yes, includes secured', 'Yes, bankruptcy floor']
  ],
  msrc: 'From the primer, capstone comparison tables (Volumes IIA to IID)'
  };
})();

try{delete window.VIS.J}catch(e){}
