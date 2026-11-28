// Hearth & Ledger — the household's own records.
// Every figure the site shows is computed from these records when a page
// renders; nothing is fetched and no totals are written into the pages.
const HL = {};

HL.TODAY = '2026-11-28';

HL.MONTHS = [
  { id: '2026-06', label: 'June 2026', short: 'Jun' },
  { id: '2026-07', label: 'July 2026', short: 'Jul' },
  { id: '2026-08', label: 'August 2026', short: 'Aug' },
  { id: '2026-09', label: 'September 2026', short: 'Sep' },
  { id: '2026-10', label: 'October 2026', short: 'Oct' },
  { id: '2026-11', label: 'November 2026', short: 'Nov' },
];

// The twelve spending envelopes, each with the monthly budget the family set.
HL.CATEGORIES = [
  { id: 'housing',      name: 'Housing',       icon: '🏠', color: '#1E5B44', budget: 3100 },
  { id: 'groceries',    name: 'Groceries',     icon: '🛒', color: '#7BA05B', budget: 950 },
  { id: 'dining',       name: 'Dining Out',    icon: '🍽️', color: '#E39A2D', budget: 320 },
  { id: 'transport',    name: 'Transport',     icon: '⛽', color: '#4A7CA5', budget: 420 },
  { id: 'utilities',    name: 'Utilities',     icon: '💡', color: '#8C7B5A', budget: 380 },
  { id: 'healthcare',   name: 'Healthcare',    icon: '🩺', color: '#B65D7A', budget: 260 },
  { id: 'kids',         name: 'Kids & School', icon: '🎒', color: '#5E8C8A', budget: 540 },
  { id: 'subscriptions', name: 'Subscriptions', icon: '🔁', color: '#6B5B95', budget: 96 },
  { id: 'shopping',     name: 'Shopping',      icon: '🛍️', color: '#C96F4A', budget: 380 },
  { id: 'travel',       name: 'Travel',        icon: '✈️', color: '#2A9D8F', budget: 300 },
  { id: 'household',    name: 'Household',     icon: '🧺', color: '#A26769', budget: 240 },
  { id: 'giving',       name: 'Giving',        icon: '💛', color: '#C9A227', budget: 120 },
];

// Money in is not an envelope; it is tracked under its own heading.
HL.INCOME_CAT = { id: 'income', name: 'Income', icon: '💵', color: '#2E7D4F', budget: 0 };
HL.TRANSFER_CAT = { id: 'transfer', name: 'Transfer', icon: '🔀', color: '#8A8F98', budget: 0 };

// Balances as of Nov 28, 2026. Credit and loan balances are negative.
HL.ACCOUNTS = [
  { name: 'Everyday Checking', last4: '4821', kind: 'Checking', balance: 4382.17 },
  { name: 'Joint Savings', last4: '9034', kind: 'Savings', balance: 2150.00 },
  { name: 'Emergency Fund', last4: '2210', kind: 'Savings', balance: 12480.55 },
  { name: 'Vacation Fund', last4: '2211', kind: 'Savings', balance: 1860.20 },
  { name: '401(k) Retirement', last4: '7780', kind: 'Investment', balance: 86240.90 },
  { name: 'Visa Card', last4: '3319', kind: 'Credit card', balance: -1274.63, limit: 12000, dueDate: '2026-12-03', minPay: 35 },
  { name: 'Home Equity Line', last4: '6150', kind: 'Credit line', balance: 0, limit: 25000 },
  { name: 'Home Mortgage', last4: '6001', kind: 'Mortgage', balance: -321380.00 },
];

HL.MORTGAGE = {
  original: 360000,
  annualRate: 5.9,
  termYears: 20,
  firstPayment: '2023-04',
  principalInterest: 2558.60,
  escrow: 486.10,
  balance: 321380.00,
};

// Bills waiting to be paid in December, in the order they fall due.
HL.BILLS = [
  { name: 'Mortgage payment', detail: 'First National · principal, interest & escrow', amt: 3044.70, due: '2026-12-01', auto: true },
  { name: 'Visa Card payment', detail: 'Card ••3319 · full statement balance', amt: 1274.63, due: '2026-12-03', auto: true },
  { name: 'Electric bill', detail: 'City Power · November usage', amt: 142.36, due: '2026-12-04', auto: false },
  { name: 'Internet', detail: 'FiberLink · gigabit plan', amt: 79.99, due: '2026-12-06', auto: true },
  { name: 'Water & sewer', detail: 'City Water · November usage', amt: 68.42, due: '2026-12-09', auto: false },
  { name: 'Phones', detail: 'Two lines · family plan', amt: 124.00, due: '2026-12-11', auto: true },
  { name: 'Home insurance', detail: 'Quarterly premium · dwelling & contents', amt: 212.00, due: '2026-12-15', auto: false },
  { name: 'HOA dues', detail: 'Maple Grove association · December', amt: 95.00, due: '2026-12-18', auto: false },
];

// Savings goals: what they hold today and what goes in each month.
HL.GOALS = [
  { name: 'Emergency Fund', icon: '🛟', note: 'Six months of essentials, kept separate so it is never spent by accident.', target: 15000, current: 12480.55, monthly: 400 },
  { name: 'Lisbon Trip', icon: '✈️', note: 'Flights and a week in Lisbon for the whole family, spring break 2027.', target: 3200, current: 1860.20, monthly: 250 },
  { name: 'New Car', icon: '🚗', note: 'A replacement for the 2014 wagon before the next big repair bill arrives.', target: 9000, current: 2790.00, monthly: 200 },
  { name: "Kids' College 529", icon: '🎓', note: 'Two 529 plans, one for each kid, growing quietly in the background.', target: 25000, current: 5480.00, monthly: 150 },
];

// One line per transaction: d = date, cat = envelope id, amt is negative for
// money out and positive for money in. flag marks the unusual ones: a refund,
// a split across two envelopes, a transfer between accounts (never counted
// as income or spending), and a card hold that has not settled yet.
HL.TRANSACTIONS = [
  // ---- November 2026: money in ----
  { d: '2026-11-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-11-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-11-14', payee: 'Freelance — logo project', cat: 'income', amt: 350.00, acct: 'Everyday Checking', note: 'Invoice 114 · paid in full' },
  { d: '2026-11-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-11-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-11-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 18.00, acct: 'Joint Savings' },
  // ---- November 2026: the transfer (kept out of every total) ----
  { d: '2026-11-16', payee: 'Transfer to Emergency Fund', cat: 'transfer', amt: -400.00, acct: 'Everyday Checking', flag: 'transfer', note: 'Checking → Emergency Fund ••2210 · monthly goal contribution' },
  // ---- November 2026: Housing ----
  { d: '2026-11-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking', note: 'Principal & interest $2,558.60 + escrow $486.10' },
  // ---- November 2026: Groceries ----
  { d: '2026-11-01', payee: 'Market Basket', cat: 'groceries', amt: -78.42, acct: 'Visa Card' },
  { d: '2026-11-03', payee: "Trader Joe's", cat: 'groceries', amt: -52.18, acct: 'Visa Card' },
  { d: '2026-11-05', payee: 'Market Basket', cat: 'groceries', amt: -96.35, acct: 'Everyday Checking' },
  { d: '2026-11-07', payee: 'Farm stand — Miller Orchard', cat: 'groceries', amt: -21.40, acct: 'Everyday Checking', note: 'Eggs, apples, squash' },
  { d: '2026-11-08', payee: 'Costco', cat: 'groceries', amt: -186.40, acct: 'Visa Card', flag: 'split', split: [['groceries', -120.00], ['household', -66.40]], note: 'Split: $120.00 to Groceries, $66.40 to Household (paper goods & detergent)' },
  { d: '2026-11-10', payee: 'Market Basket', cat: 'groceries', amt: -84.27, acct: 'Visa Card' },
  { d: '2026-11-12', payee: "Trader Joe's", cat: 'groceries', amt: -47.63, acct: 'Visa Card' },
  { d: '2026-11-13', payee: 'Crumb & Craft Bakery', cat: 'groceries', amt: -16.85, acct: 'Everyday Checking', note: 'Sourdough & rolls' },
  { d: '2026-11-15', payee: 'Market Basket', cat: 'groceries', amt: -92.54, acct: 'Everyday Checking' },
  { d: '2026-11-17', payee: 'H Mart', cat: 'groceries', amt: -38.92, acct: 'Visa Card', note: 'Rice, tofu, greens' },
  { d: '2026-11-19', payee: 'Market Basket', cat: 'groceries', amt: -74.48, acct: 'Visa Card' },
  { d: '2026-11-21', payee: "Trader Joe's", cat: 'groceries', amt: -52.71, acct: 'Everyday Checking' },
  { d: '2026-11-22', payee: 'Prime Cuts Butcher', cat: 'groceries', amt: -28.25, acct: 'Everyday Checking', note: 'Turkey deposit for Thursday' },
  { d: '2026-11-24', payee: 'Market Basket', cat: 'groceries', amt: -66.16, acct: 'Visa Card' },
  { d: '2026-11-25', payee: 'Farm stand — Miller Orchard', cat: 'groceries', amt: -15.60, acct: 'Everyday Checking', note: 'Cider & pie pumpkins' },
  { d: '2026-11-26', payee: 'Market Basket', cat: 'groceries', amt: -19.93, acct: 'Everyday Checking', note: 'Thanksgiving dinner shop' },
  { d: '2026-11-27', payee: "Trader Joe's", cat: 'groceries', amt: -9.31, acct: 'Visa Card', note: 'Milk & eggs top-up' },
  // ---- November 2026: Dining Out ----
  { d: '2026-11-04', payee: 'Blue Door Bistro', cat: 'dining', amt: -58.40, acct: 'Visa Card', note: 'Date night' },
  { d: '2026-11-07', payee: 'El Camino Taco Truck', cat: 'dining', amt: -18.75, acct: 'Everyday Checking' },
  { d: '2026-11-09', payee: 'Daily Grind Coffee', cat: 'dining', amt: -6.50, acct: 'Everyday Checking' },
  { d: '2026-11-11', payee: 'Slice Society Pizza', cat: 'dining', amt: -32.20, acct: 'Visa Card', note: 'Family pizza night' },
  { d: '2026-11-13', payee: 'Kaiso Sushi', cat: 'dining', amt: -64.85, acct: 'Visa Card' },
  { d: '2026-11-15', payee: 'Daily Grind Coffee', cat: 'dining', amt: -12.30, acct: 'Everyday Checking', note: 'Coffee with Sam' },
  { d: '2026-11-18', payee: 'Stack & Sons Burgers', cat: 'dining', amt: -27.60, acct: 'Visa Card' },
  { d: '2026-11-20', payee: 'Basil Leaf Thai', cat: 'dining', amt: -41.35, acct: 'Visa Card', note: 'Takeout Friday' },
  { d: '2026-11-22', payee: 'Daily Grind Coffee', cat: 'dining', amt: -5.95, acct: 'Everyday Checking' },
  { d: '2026-11-25', payee: 'Menya Ramen', cat: 'dining', amt: -38.50, acct: 'Visa Card' },
  { d: '2026-11-27', payee: 'Crumb & Craft Café', cat: 'dining', amt: -26.85, acct: 'Everyday Checking', note: 'Brunch with the kids' },
  // ---- November 2026: Transport ----
  { d: '2026-11-02', payee: 'Shell — fuel', cat: 'transport', amt: -52.30, acct: 'Visa Card' },
  { d: '2026-11-05', payee: 'Metro card reload', cat: 'transport', amt: -34.00, acct: 'Everyday Checking' },
  { d: '2026-11-09', payee: 'Shell — fuel', cat: 'transport', amt: -48.75, acct: 'Visa Card' },
  { d: '2026-11-12', payee: 'E-ZPass tolls', cat: 'transport', amt: -22.50, acct: 'Everyday Checking' },
  { d: '2026-11-14', payee: 'Jiffy Lube — oil change & inspection', cat: 'transport', amt: -74.95, acct: 'Visa Card' },
  { d: '2026-11-16', payee: 'Shell — fuel', cat: 'transport', amt: -55.10, acct: 'Visa Card' },
  { d: '2026-11-19', payee: 'City Garage parking', cat: 'transport', amt: -16.00, acct: 'Everyday Checking' },
  { d: '2026-11-21', payee: 'Sparkle Car Wash', cat: 'transport', amt: -18.00, acct: 'Everyday Checking' },
  { d: '2026-11-23', payee: 'Shell — fuel', cat: 'transport', amt: -49.85, acct: 'Visa Card' },
  { d: '2026-11-26', payee: 'Ride share — airport run for Dad', cat: 'transport', amt: -13.55, acct: 'Visa Card' },
  // ---- November 2026: Utilities ----
  { d: '2026-11-08', payee: 'City Power — electric', cat: 'utilities', amt: -118.90, acct: 'Everyday Checking' },
  { d: '2026-11-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -55.20, acct: 'Everyday Checking' },
  { d: '2026-11-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking', note: 'Autopay' },
  { d: '2026-11-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -118.50, acct: 'Everyday Checking', note: 'Autopay' },
  // ---- November 2026: Healthcare ----
  { d: '2026-11-03', payee: 'CVS Pharmacy', cat: 'healthcare', amt: -24.60, acct: 'Everyday Checking' },
  { d: '2026-11-10', payee: 'Bright Smiles Dental — copay', cat: 'healthcare', amt: -45.00, acct: 'Visa Card', note: 'Cleaning, one kid' },
  { d: '2026-11-14', payee: 'CVS Pharmacy', cat: 'healthcare', amt: -18.35, acct: 'Everyday Checking' },
  { d: '2026-11-19', payee: 'Urgent care — copay', cat: 'healthcare', amt: -30.00, acct: 'Visa Card', note: 'Sprained wrist check' },
  { d: '2026-11-23', payee: 'ClearView Optometry — exam copay', cat: 'healthcare', amt: -25.00, acct: 'Everyday Checking' },
  { d: '2026-11-26', payee: 'Walgreens Pharmacy', cat: 'healthcare', amt: -89.20, acct: 'Visa Card', note: 'Prescription refill, 90 days' },
  // ---- November 2026: Kids & School ----
  { d: '2026-11-03', payee: 'Lincoln Elementary — lunch account', cat: 'kids', amt: -42.00, acct: 'Everyday Checking' },
  { d: '2026-11-06', payee: 'Piano lesson — Ms. Okafor', cat: 'kids', amt: -60.00, acct: 'Everyday Checking' },
  { d: '2026-11-10', payee: 'Lincoln Elementary — lunch account', cat: 'kids', amt: -38.50, acct: 'Everyday Checking' },
  { d: '2026-11-13', payee: 'School book fair', cat: 'kids', amt: -27.85, acct: 'Everyday Checking' },
  { d: '2026-11-16', payee: 'School supplies — Target', cat: 'kids', amt: -43.65, acct: 'Visa Card', note: 'Science fair materials' },
  { d: '2026-11-17', payee: 'Lincoln Elementary — lunch account', cat: 'kids', amt: -41.25, acct: 'Everyday Checking' },
  { d: '2026-11-20', payee: 'Soccer club — winter season fee', cat: 'kids', amt: -85.00, acct: 'Everyday Checking' },
  { d: '2026-11-24', payee: 'Lincoln Elementary — lunch account', cat: 'kids', amt: -39.75, acct: 'Everyday Checking' },
  { d: '2026-11-25', payee: 'Math tutoring — Bright Minds', cat: 'kids', amt: -120.00, acct: 'Visa Card', note: 'Four sessions, prepaid' },
  // ---- November 2026: Subscriptions ----
  { d: '2026-11-01', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
  { d: '2026-11-05', payee: 'TuneWave Music', cat: 'subscriptions', amt: -11.99, acct: 'Visa Card' },
  { d: '2026-11-09', payee: 'VaultDrive cloud storage', cat: 'subscriptions', amt: -9.99, acct: 'Visa Card' },
  { d: '2026-11-13', payee: 'The Daily Paper — digital', cat: 'subscriptions', amt: -13.99, acct: 'Visa Card' },
  { d: '2026-11-17', payee: 'FitTrack fitness app', cat: 'subscriptions', amt: -12.99, acct: 'Visa Card' },
  { d: '2026-11-21', payee: 'BrightKids learning app', cat: 'subscriptions', amt: -14.99, acct: 'Visa Card' },
  { d: '2026-11-24', payee: 'KeyNest password manager', cat: 'subscriptions', amt: -4.99, acct: 'Visa Card' },
  { d: '2026-11-26', payee: 'PlanPlate meal planner', cat: 'subscriptions', amt: -9.99, acct: 'Visa Card' },
  // ---- November 2026: Shopping ----
  { d: '2026-11-02', payee: 'Target', cat: 'shopping', amt: -48.28, acct: 'Visa Card' },
  { d: '2026-11-06', payee: 'Amazon — kitchen goods', cat: 'shopping', amt: -29.99, acct: 'Visa Card' },
  { d: '2026-11-09', payee: 'Target — refund', cat: 'shopping', amt: 42.99, acct: 'Visa Card', flag: 'refund', note: "Refund: returned kids' shoes, wrong size" },
  { d: '2026-11-11', payee: 'H&M — clothing', cat: 'shopping', amt: -42.50, acct: 'Visa Card' },
  { d: '2026-11-14', payee: 'Bookshop on Main', cat: 'shopping', amt: -19.95, acct: 'Everyday Checking' },
  { d: '2026-11-15', payee: 'HomeGoods — candles', cat: 'shopping', amt: -13.40, acct: 'Visa Card' },
  { d: '2026-11-18', payee: 'Target', cat: 'shopping', amt: -36.36, acct: 'Visa Card' },
  { d: '2026-11-21', payee: "Runner's Depot — shoes", cat: 'shopping', amt: -79.99, acct: 'Visa Card' },
  { d: '2026-11-23', payee: 'Amazon — gifts', cat: 'shopping', amt: -58.45, acct: 'Visa Card', note: 'Birthday gifts, two nephews' },
  { d: '2026-11-25', payee: 'Zara — clothing', cat: 'shopping', amt: -38.20, acct: 'Visa Card' },
  { d: '2026-11-26', payee: 'Paperie — cards & gift wrap', cat: 'shopping', amt: -8.75, acct: 'Everyday Checking' },
  { d: '2026-11-27', payee: 'Wonder Toys', cat: 'shopping', amt: -24.80, acct: 'Visa Card' },
  // ---- November 2026: Travel ----
  { d: '2026-11-19', payee: 'Harbor Inn — card hold', cat: 'travel', amt: -210.00, acct: 'Visa Card', flag: 'pending', note: 'Pending: pre-authorization hold for the December weekend stay; settles or releases in December' },
  { d: '2026-11-20', payee: 'Amtrak — train tickets', cat: 'travel', amt: -45.00, acct: 'Visa Card', note: 'December trip to see family' },
  { d: '2026-11-21', payee: 'CityCab — airport shuttle', cat: 'travel', amt: -12.00, acct: 'Everyday Checking' },
  { d: '2026-11-22', payee: 'Airport parking — Lot B', cat: 'travel', amt: -18.00, acct: 'Visa Card' },
  // ---- November 2026: Household ----
  { d: '2026-11-04', payee: 'Target — cleaning supplies', cat: 'household', amt: -24.35, acct: 'Visa Card' },
  { d: '2026-11-09', payee: 'Hardware store — bulbs & batteries', cat: 'household', amt: -16.80, acct: 'Everyday Checking' },
  { d: '2026-11-13', payee: 'Wash & Fold laundry service', cat: 'household', amt: -28.00, acct: 'Everyday Checking', note: 'Comforters, too big for our machine' },
  { d: '2026-11-16', payee: 'Garden Center — plants & soil', cat: 'household', amt: -19.45, acct: 'Visa Card' },
  { d: '2026-11-20', payee: 'Target — towels & storage bins', cat: 'household', amt: -22.60, acct: 'Visa Card' },
  { d: '2026-11-24', payee: 'Handyman — faucet repair', cat: 'household', amt: -45.00, acct: 'Everyday Checking' },
  // ---- November 2026: Giving ----
  { d: '2026-11-08', payee: 'Food bank — monthly donation', cat: 'giving', amt: -50.00, acct: 'Everyday Checking' },
  { d: '2026-11-15', payee: 'School fundraiser', cat: 'giving', amt: -25.00, acct: 'Everyday Checking' },
  { d: '2026-11-22', payee: 'Community fund — neighbor drive', cat: 'giving', amt: -35.00, acct: 'Everyday Checking' },
  // ---- June 2026 ----
  { d: '2026-06-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking' },
  { d: '2026-06-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-06-03', payee: 'Market Basket', cat: 'groceries', amt: -186.40, acct: 'Visa Card' },
  { d: '2026-06-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-06-08', payee: 'City Power — electric', cat: 'utilities', amt: -121.35, acct: 'Everyday Checking' },
  { d: '2026-06-10', payee: "Trader Joe's", cat: 'groceries', amt: -164.85, acct: 'Visa Card' },
  { d: '2026-06-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -57.90, acct: 'Everyday Checking' },
  { d: '2026-06-14', payee: 'Freelance — brochure project', cat: 'income', amt: 350.00, acct: 'Everyday Checking' },
  { d: '2026-06-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking' },
  { d: '2026-06-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-06-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -118.50, acct: 'Everyday Checking' },
  { d: '2026-06-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-06-21', payee: 'Market Basket', cat: 'groceries', amt: -203.60, acct: 'Everyday Checking' },
  { d: '2026-06-23', payee: 'Shell — fuel', cat: 'transport', amt: -54.20, acct: 'Visa Card' },
  { d: '2026-06-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 16.40, acct: 'Joint Savings' },
  { d: '2026-06-27', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
  // ---- July 2026 ----
  { d: '2026-07-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking' },
  { d: '2026-07-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-07-04', payee: 'Market Basket', cat: 'groceries', amt: -178.25, acct: 'Visa Card' },
  { d: '2026-07-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-07-08', payee: 'City Power — electric', cat: 'utilities', amt: -138.60, acct: 'Everyday Checking', note: 'Air conditioning season' },
  { d: '2026-07-11', payee: "Trader Joe's", cat: 'groceries', amt: -152.40, acct: 'Visa Card' },
  { d: '2026-07-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -61.35, acct: 'Everyday Checking' },
  { d: '2026-07-14', payee: 'Freelance — menu design', cat: 'income', amt: 275.00, acct: 'Everyday Checking' },
  { d: '2026-07-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking' },
  { d: '2026-07-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-07-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -118.50, acct: 'Everyday Checking' },
  { d: '2026-07-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-07-22', payee: 'Market Basket', cat: 'groceries', amt: -196.75, acct: 'Everyday Checking' },
  { d: '2026-07-24', payee: 'Shell — fuel', cat: 'transport', amt: -51.85, acct: 'Visa Card' },
  { d: '2026-07-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 17.25, acct: 'Joint Savings' },
  { d: '2026-07-27', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
  // ---- August 2026 ----
  { d: '2026-08-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking' },
  { d: '2026-08-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-08-05', payee: 'Market Basket', cat: 'groceries', amt: -191.30, acct: 'Visa Card' },
  { d: '2026-08-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-08-08', payee: 'City Power — electric', cat: 'utilities', amt: -142.75, acct: 'Everyday Checking', note: 'Hottest month of the year' },
  { d: '2026-08-10', payee: "Trader Joe's", cat: 'groceries', amt: -158.20, acct: 'Visa Card' },
  { d: '2026-08-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -59.80, acct: 'Everyday Checking' },
  { d: '2026-08-14', payee: 'Freelance — website refresh', cat: 'income', amt: 410.00, acct: 'Everyday Checking' },
  { d: '2026-08-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking' },
  { d: '2026-08-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-08-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -118.50, acct: 'Everyday Checking' },
  { d: '2026-08-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-08-23', payee: 'Market Basket', cat: 'groceries', amt: -188.45, acct: 'Everyday Checking' },
  { d: '2026-08-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 18.10, acct: 'Joint Savings' },
  { d: '2026-08-26', payee: 'Shell — fuel', cat: 'transport', amt: -53.60, acct: 'Visa Card' },
  { d: '2026-08-27', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
  // ---- September 2026 ----
  { d: '2026-09-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking' },
  { d: '2026-09-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-09-04', payee: 'Market Basket', cat: 'groceries', amt: -183.90, acct: 'Visa Card' },
  { d: '2026-09-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-09-08', payee: 'City Power — electric', cat: 'utilities', amt: -126.40, acct: 'Everyday Checking' },
  { d: '2026-09-11', payee: "Trader Joe's", cat: 'groceries', amt: -149.65, acct: 'Visa Card' },
  { d: '2026-09-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -56.25, acct: 'Everyday Checking' },
  { d: '2026-09-14', payee: 'Freelance — flyer project', cat: 'income', amt: 350.00, acct: 'Everyday Checking' },
  { d: '2026-09-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking' },
  { d: '2026-09-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-09-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -118.50, acct: 'Everyday Checking' },
  { d: '2026-09-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-09-22', payee: 'Market Basket', cat: 'groceries', amt: -175.30, acct: 'Everyday Checking' },
  { d: '2026-09-24', payee: 'Shell — fuel', cat: 'transport', amt: -50.45, acct: 'Visa Card' },
  { d: '2026-09-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 17.80, acct: 'Joint Savings' },
  { d: '2026-09-27', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
  // ---- October 2026 ----
  { d: '2026-10-01', payee: 'Mortgage payment — First National', cat: 'housing', amt: -3044.70, acct: 'Everyday Checking' },
  { d: '2026-10-02', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-10-05', payee: 'Market Basket', cat: 'groceries', amt: -179.55, acct: 'Visa Card' },
  { d: '2026-10-06', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-10-08', payee: 'City Power — electric', cat: 'utilities', amt: -119.85, acct: 'Everyday Checking' },
  { d: '2026-10-10', payee: "Trader Joe's", cat: 'groceries', amt: -155.10, acct: 'Visa Card' },
  { d: '2026-10-12', payee: 'City Water — water & sewer', cat: 'utilities', amt: -58.60, acct: 'Everyday Checking' },
  { d: '2026-10-14', payee: 'Freelance — poster project', cat: 'income', amt: 320.00, acct: 'Everyday Checking' },
  { d: '2026-10-15', payee: 'FiberLink — internet', cat: 'utilities', amt: -79.99, acct: 'Everyday Checking' },
  { d: '2026-10-16', payee: 'Payroll — Northwind Studio', cat: 'income', amt: 2430.00, acct: 'Everyday Checking' },
  { d: '2026-10-18', payee: 'Mobile bill — two lines', cat: 'utilities', amt: -124.00, acct: 'Everyday Checking', note: 'Carrier raised the plan price' },
  { d: '2026-10-20', payee: 'Payroll — City Clinic (partner)', cat: 'income', amt: 1970.00, acct: 'Everyday Checking' },
  { d: '2026-10-22', payee: 'Market Basket', cat: 'groceries', amt: -190.20, acct: 'Everyday Checking' },
  { d: '2026-10-24', payee: 'Shell — fuel', cat: 'transport', amt: -52.75, acct: 'Visa Card' },
  { d: '2026-10-25', payee: 'Interest — Joint Savings', cat: 'income', amt: 18.00, acct: 'Joint Savings' },
  { d: '2026-10-27', payee: 'StreamBox', cat: 'subscriptions', amt: -15.49, acct: 'Visa Card' },
];

// ---- Queries and arithmetic over the records above ----

HL.catById = function (id) {
  if (id === 'income') return HL.INCOME_CAT;
  if (id === 'transfer') return HL.TRANSFER_CAT;
  for (const c of HL.CATEGORIES) if (c.id === id) return c;
  return { id: id, name: id, icon: '•', color: '#999999', budget: 0 };
};

HL.monthOf = function (txn) { return txn.d.slice(0, 7); };

HL.txnsInMonth = function (monthId) {
  return HL.TRANSACTIONS
    .filter((t) => HL.monthOf(t) === monthId)
    .slice()
    .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
};

// Transfers move money between our own accounts: they are shown in the
// ledger but never counted as income or as spending.
HL.isTransfer = function (txn) { return txn.flag === 'transfer'; };

HL.monthIncome = function (monthId) {
  let total = 0;
  for (const t of HL.TRANSACTIONS) {
    if (HL.monthOf(t) === monthId && t.cat === 'income' && !HL.isTransfer(t)) total += t.amt;
  }
  return total;
};

// What each envelope actually absorbed in a month. A split transaction is
// shared out by its parts; a refund gives money back to its envelope.
HL.spentByCategory = function (monthId) {
  const spent = {};
  for (const c of HL.CATEGORIES) spent[c.id] = 0;
  for (const t of HL.TRANSACTIONS) {
    if (HL.monthOf(t) !== monthId || HL.isTransfer(t)) continue;
    if (t.split) {
      for (const part of t.split) spent[part[0]] += -part[1];
    } else if (spent[t.cat] !== undefined) {
      spent[t.cat] += -t.amt;
    }
  }
  return spent;
};

HL.monthExpenses = function (monthId) {
  const spent = HL.spentByCategory(monthId);
  let total = 0;
  for (const c of HL.CATEGORIES) total += spent[c.id];
  return total;
};

HL.monthLeft = function (monthId) {
  return HL.monthIncome(monthId) - HL.monthExpenses(monthId);
};

HL.savingsRate = function (monthId) {
  const income = HL.monthIncome(monthId);
  if (income <= 0) return 0;
  return HL.monthLeft(monthId) / income;
};

HL.totalAssets = function () {
  let total = 0;
  for (const a of HL.ACCOUNTS) if (a.balance > 0) total += a.balance;
  return total;
};

HL.totalDebts = function () {
  let total = 0;
  for (const a of HL.ACCOUNTS) if (a.balance < 0) total -= a.balance;
  return total;
};

HL.netWorth = function () { return HL.totalAssets() - HL.totalDebts(); };

HL.billsTotal = function () {
  let total = 0;
  for (const b of HL.BILLS) total += b.amt;
  return total;
};

// Month arithmetic on 'YYYY-MM' ids.
HL.addMonthsToId = function (monthId, n) {
  const y = Number(monthId.slice(0, 4));
  const m = Number(monthId.slice(5, 7)) - 1 + n;
  const yy = y + Math.floor(m / 12);
  const mm = ((m % 12) + 12) % 12 + 1;
  return yy + '-' + String(mm).padStart(2, '0');
};

HL.MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
HL.MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

HL.monthIdLabel = function (monthId) {
  return HL.MONTH_NAMES[Number(monthId.slice(5, 7)) - 1] + ' ' + monthId.slice(0, 4);
};

// When a goal lands if the monthly contribution keeps coming: whole months
// of contributions from today, and the month that completes it.
HL.goalPlan = function (goal) {
  const remaining = Math.max(0, goal.target - goal.current);
  const months = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly - 1e-9) : 0;
  const etaId = HL.addMonthsToId(HL.TODAY.slice(0, 7), months);
  return { remaining: remaining, months: months, etaLabel: HL.monthIdLabel(etaId) };
};

// Full amortization of the mortgage from today's balance, optionally with
// an extra amount paid toward principal every month. Returns the first
// twelve rows in full, plus the whole loan's totals and payoff month.
HL.mortgagePlan = function (extraMonthly) {
  const m = HL.MORTGAGE;
  const r = m.annualRate / 100 / 12;
  const payment = m.principalInterest + (extraMonthly || 0);
  let balance = m.balance;
  let monthId = '2026-12'; // the next payment, due Dec 1, 2026
  const rows = [];
  let totalInterest = 0;
  let count = 0;
  while (balance > 0.005 && count < 600) {
    const interest = balance * r;
    let principal = payment - interest;
    if (principal >= balance) principal = balance;
    balance -= principal;
    totalInterest += interest;
    count += 1;
    if (rows.length < 12) {
      rows.push({ monthId: monthId, payment: principal + interest, principal: principal, interest: interest, balance: Math.max(0, balance) });
    }
    monthId = HL.addMonthsToId(monthId, 1);
  }
  const payoffId = HL.addMonthsToId('2026-12', count - 1);
  return { rows: rows, totalInterest: totalInterest, monthsLeft: count, payoffLabel: HL.monthIdLabel(payoffId) };
};
