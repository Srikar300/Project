export const initialTransactions = [
  { id: 'txn-1', name: 'Monthly salary', category: 'Income', date: '2026-12-01', amount: 85000, type: 'Income', method: 'Bank transfer' },
  { id: 'txn-2', name: 'Rent payment', category: 'Bills', date: '2026-12-02', amount: 22000, type: 'Expense', method: 'UPI' },
  { id: 'txn-3', name: 'BigBasket groceries', category: 'Food', date: '2026-12-03', amount: 2840, type: 'Expense', method: 'Credit card' },
  { id: 'txn-4', name: 'Monthly metro pass', category: 'Transportation', date: '2026-12-04', amount: 1200, type: 'Expense', method: 'UPI' },
  { id: 'txn-5', name: 'Coursera subscription', category: 'Education', date: '2026-12-04', amount: 799, type: 'Expense', method: 'Credit card' },
  { id: 'txn-6', name: 'Freelance project', category: 'Income', date: '2026-12-05', amount: 12500, type: 'Income', method: 'Bank transfer' },
  { id: 'txn-7', name: 'Dinner at Burma Burma', category: 'Food', date: '2026-12-05', amount: 1850, type: 'Expense', method: 'Credit card' },
  { id: 'txn-8', name: 'Spotify Premium', category: 'Entertainment', date: '2026-12-06', amount: 119, type: 'Expense', method: 'UPI' },
  { id: 'txn-9', name: 'Electricity bill', category: 'Bills', date: '2026-12-06', amount: 1640, type: 'Expense', method: 'UPI' },
  { id: 'txn-10', name: 'Pharmacy', category: 'Healthcare', date: '2026-12-06', amount: 680, type: 'Expense', method: 'Debit card' },
]

export const initialBudgets = [
  { id: 'budget-1', category: 'Food', limit: 12000 },
  { id: 'budget-2', category: 'Transportation', limit: 6000 },
  { id: 'budget-3', category: 'Education', limit: 8000 },
  { id: 'budget-4', category: 'Shopping', limit: 10000 },
  { id: 'budget-5', category: 'Entertainment', limit: 5000 },
  { id: 'budget-6', category: 'Bills', limit: 26000 },
  { id: 'budget-7', category: 'Healthcare', limit: 5000 },
  { id: 'budget-8', category: 'Others', limit: 8000 },
]

export const initialGoals = [
  { id: 'goal-1', name: 'Emergency fund', target: 50000, saved: 32500, date: '2027-06-30', icon: 'shield' },
  { id: 'goal-2', name: 'New laptop', target: 80000, saved: 52000, date: '2027-03-15', icon: 'laptop' },
  { id: 'goal-3', name: 'Personal savings', target: 25000, saved: 18750, date: '2027-02-01', icon: 'sparkles' },
]

export const initialMessages = [
  {
    id: 'message-welcome',
    role: 'assistant',
    text: 'Hi Srikar! I’ve looked over your December snapshot. Your savings are off to a good start — what would you like to explore?',
    time: '9:41 AM',
  },
]

export const chartData = [
  { month: 'Jul', income: 76000, expenses: 49200 },
  { month: 'Aug', income: 82000, expenses: 52800 },
  { month: 'Sep', income: 78500, expenses: 46800 },
  { month: 'Oct', income: 88000, expenses: 56300 },
  { month: 'Nov', income: 82500, expenses: 49700 },
  { month: 'Dec', income: 97500, expenses: 31278 },
]

export const categoryColors = {
  Food: '#4d8c77',
  Transportation: '#9a82d1',
  Education: '#e8a34c',
  Shopping: '#e78380',
  Entertainment: '#69a6c4',
  Bills: '#858fa3',
  Healthcare: '#d275a2',
  Others: '#c4aa69',
}
