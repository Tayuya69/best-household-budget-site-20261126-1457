// HomeLedger sample data: the Rivera household, a fictional family of four.
// Every figure is a coherent sample so visitors can try every tool on the site.
// Months are September, October and November 2026. All amounts are US dollars.

var HOMELEDGER_DATA = (function () {
  var CATEGORIES = [
    { id: 'housing', label: 'Housing', color: '#1d4d3a' },
    { id: 'groceries', label: 'Groceries', color: '#2e7d5b' },
    { id: 'utilities', label: 'Utilities', color: '#6a9e7f' },
    { id: 'transport', label: 'Transport', color: '#b7791f' },
    { id: 'dining', label: 'Dining out', color: '#c05621' },
    { id: 'health', label: 'Health', color: '#2b6cb0' },
    { id: 'entertainment', label: 'Entertainment', color: '#6b46c1' },
    { id: 'kids', label: 'Kids & school', color: '#975a16' },
    { id: 'savings', label: 'Savings', color: '#276749' },
    { id: 'misc', label: 'Misc', color: '#718096' }
  ];

  var MONTHS = [
    { id: '2026-09', label: 'September 2026', short: 'Sep' },
    { id: '2026-10', label: 'October 2026', short: 'Oct' },
    { id: '2026-11', label: 'November 2026', short: 'Nov' }
  ];

  var INCOME = {
    total: 4850,
    earners: [
      { name: 'Maya Rivera', amount: 2900 },
      { name: 'Daniel Rivera', amount: 1950 }
    ]
  };

  // Planned budget per category, the same plan each month.
  var PLAN = {
    housing: 1450, groceries: 620, utilities: 210, transport: 320,
    dining: 180, health: 150, entertainment: 120, kids: 240,
    savings: 500, misc: 160
  };

  // Actual spending per category, per month. November is mid-month (to date).
  var ACTUALS = {
    '2026-09': {
      housing: 1450, groceries: 574, utilities: 203, transport: 281,
      dining: 168, health: 141, entertainment: 88, kids: 196,
      savings: 500, misc: 121
    },
    '2026-10': {
      housing: 1450, groceries: 666, utilities: 188, transport: 296,
      dining: 204, health: 132, entertainment: 96, kids: 218,
      savings: 500, misc: 142
    },
    '2026-11': {
      housing: 1450, groceries: 388, utilities: 196, transport: 214,
      dining: 132, health: 86, entertainment: 74, kids: 205,
      savings: 500, misc: 97
    }
  };

  var INSIGHTS = {
    '2026-09': 'September stayed $228 under plan — groceries and dining out both came in below budget.',
    '2026-10': 'October groceries ran $46 over plan — dining out was the main driver.',
    '2026-11': 'November is on track so far: $608 left to spend with half the month to go.'
  };

  // November holds every transaction; September and October hold the
  // month's largest transactions, and the page says so.
  var TRANSACTIONS = {
    '2026-11': [
      { date: '2026-11-01', merchant: 'Rent — Rivera Apartment', category: 'housing', amount: 1450.00 },
      { date: '2026-11-01', merchant: 'Transfer to savings', category: 'savings', amount: 500.00 },
      { date: '2026-11-02', merchant: 'GreenMart groceries', category: 'groceries', amount: 86.40 },
      { date: '2026-11-03', merchant: 'City Power & Light', category: 'utilities', amount: 96.20 },
      { date: '2026-11-03', merchant: 'Streaming — StreamCo', category: 'entertainment', amount: 15.99 },
      { date: '2026-11-04', merchant: 'Metro transit pass', category: 'transport', amount: 64.00 },
      { date: '2026-11-04', merchant: "Kids' school lunch", category: 'kids', amount: 42.50 },
      { date: '2026-11-05', merchant: 'FreshMart groceries', category: 'groceries', amount: 72.15 },
      { date: '2026-11-05', merchant: "Bella's Trattoria", category: 'dining', amount: 46.20 },
      { date: '2026-11-06', merchant: 'Fuel — Shell', category: 'transport', amount: 52.30 },
      { date: '2026-11-06', merchant: 'Pharmacy — CVS', category: 'health', amount: 45.00 },
      { date: '2026-11-07', merchant: 'Water & Sewer', category: 'utilities', amount: 58.40 },
      { date: '2026-11-07', merchant: 'School supplies & shoes', category: 'kids', amount: 122.50 },
      { date: '2026-11-08', merchant: 'GreenMart groceries', category: 'groceries', amount: 54.80 },
      { date: '2026-11-08', merchant: 'Sushi House', category: 'dining', amount: 38.50 },
      { date: '2026-11-08', merchant: 'Household supplies', category: 'misc', amount: 34.20 },
      { date: '2026-11-09', merchant: 'Cinema tickets — Regal', category: 'entertainment', amount: 28.50 },
      { date: '2026-11-10', merchant: 'Internet — NorthLink', category: 'utilities', amount: 41.40 },
      { date: '2026-11-11', merchant: 'Corner Market groceries', category: 'groceries', amount: 74.65 },
      { date: '2026-11-11', merchant: 'After-school club', category: 'kids', amount: 40.00 },
      { date: '2026-11-12', merchant: 'Fuel — BP', category: 'transport', amount: 48.75 },
      { date: '2026-11-12', merchant: 'Café Luna', category: 'dining', amount: 27.80 },
      { date: '2026-11-13', merchant: 'Ride share — CityCab', category: 'transport', amount: 48.95 },
      { date: '2026-11-13', merchant: 'Gift & hardware', category: 'misc', amount: 62.80 },
      { date: '2026-11-14', merchant: 'FreshMart groceries', category: 'groceries', amount: 61.10 },
      { date: '2026-11-14', merchant: 'Dental checkup copay', category: 'health', amount: 41.00 },
      { date: '2026-11-15', merchant: 'GreenMart groceries', category: 'groceries', amount: 38.90 },
      { date: '2026-11-15', merchant: 'Pizza Corner', category: 'dining', amount: 19.50 },
      { date: '2026-11-15', merchant: 'Board game night', category: 'entertainment', amount: 29.51 }
    ],
    '2026-10': [
      { date: '2026-10-01', merchant: 'Rent — Rivera Apartment', category: 'housing', amount: 1450.00 },
      { date: '2026-10-01', merchant: 'Transfer to savings', category: 'savings', amount: 500.00 },
      { date: '2026-10-06', merchant: 'GreenMart groceries', category: 'groceries', amount: 88.20 },
      { date: '2026-10-09', merchant: 'City Power & Light', category: 'utilities', amount: 94.10 },
      { date: '2026-10-14', merchant: 'Fuel — Shell', category: 'transport', amount: 61.40 },
      { date: '2026-10-21', merchant: "Bella's Trattoria", category: 'dining', amount: 52.30 }
    ],
    '2026-09': [
      { date: '2026-09-01', merchant: 'Rent — Rivera Apartment', category: 'housing', amount: 1450.00 },
      { date: '2026-09-01', merchant: 'Transfer to savings', category: 'savings', amount: 500.00 },
      { date: '2026-09-05', merchant: 'FreshMart groceries', category: 'groceries', amount: 79.35 },
      { date: '2026-09-10', merchant: 'Internet — NorthLink', category: 'utilities', amount: 41.40 },
      { date: '2026-09-12', merchant: 'Metro transit pass', category: 'transport', amount: 64.00 },
      { date: '2026-09-18', merchant: "Kids' school lunch", category: 'kids', amount: 38.75 }
    ]
  };

  var GOALS = [
    { id: 'emergency', name: 'Emergency fund', target: 5000, saved: 3200, note: 'Six months of essentials, kept in a separate savings account.' },
    { id: 'holiday', name: 'Family holiday', target: 1200, saved: 640, note: 'A week by the coast next summer — flights and a small cottage.' },
    { id: 'fridge', name: 'New fridge', target: 900, saved: 410, note: 'The old one hums louder every month; replace before it gives up.' }
  ];

  return {
    categories: CATEGORIES,
    months: MONTHS,
    income: INCOME,
    plan: PLAN,
    actuals: ACTUALS,
    insights: INSIGHTS,
    transactions: TRANSACTIONS,
    goals: GOALS
  };
})();
