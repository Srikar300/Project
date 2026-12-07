import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownLeft, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BrainCircuit,
  CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, CreditCard,
  Download, Ellipsis, FileChartColumn, Filter, GraduationCap, HeartPulse, Home,
  Laptop, ListFilter, Menu, MoreHorizontal, Pencil, Plus,
  Search, Send, Settings, Shield, ShoppingBag, SlidersHorizontal, Sparkles,
  Target, Trash2, TrendingDown, TrendingUp, Wallet, X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart,
  Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate,
  useSearchParams,
} from 'react-router-dom'
import {
  categoryColors, chartData, initialBudgets, initialGoals, initialMessages,
  initialTransactions,
} from './data'

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value || 0)
const shortMoney = (value) => `₹${new Intl.NumberFormat('en-IN', {
  notation: 'compact', maximumFractionDigits: 1,
}).format(value || 0)}`
const dateLabel = (value, options = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('en-IN', options).format(new Date(`${value}T00:00:00`))
const today = new Date()
const todayLabel = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long', month: 'long', day: 'numeric',
}).format(today)
const currentMonthName = new Intl.DateTimeFormat('en-IN', { month: 'long' }).format(today)
const todayISO = today.toISOString().slice(0, 10)
const categories = ['Food', 'Transportation', 'Education', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Others']
const currentMonthTransactions = (transactions) =>
  transactions.filter((item) => item.date.slice(0, 7) === todayISO.slice(0, 7))
const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/transactions', label: 'Transactions', icon: CreditCard },
  { to: '/advisor', label: 'AI Financial Advisor', icon: BrainCircuit, accent: true },
  { to: '/budget', label: 'Budget planner', icon: SlidersHorizontal },
  { to: '/goals', label: 'Savings goals', icon: Target },
  { to: '/investments', label: 'Investments', icon: TrendingUp },
  { to: '/reports', label: 'Reports & analytics', icon: FileChartColumn },
  { to: '/settings', label: 'Settings', icon: Settings },
]
const pageMeta = {
  '/dashboard': ['Your financial overview', 'Here’s what’s happening with your money.'],
  '/transactions': ['Transactions', 'A clear picture of where your money is moving.'],
  '/advisor': ['Your AI financial advisor', 'Personalized guidance, grounded in your spending data.'],
  '/budget': ['Budget planner', 'Make a plan for your money and keep it on track.'],
  '/goals': ['Savings goals', 'Small, consistent steps toward the things that matter.'],
  '/investments': ['Investments', 'Your portfolio at a glance.'],
  '/reports': ['Reports & analytics', 'Understand your trends and make informed decisions.'],
  '/settings': ['Settings', 'Manage your preferences and account.'],
}

function readSavedData() {
  try {
    const saved = window.localStorage.getItem('finwise-demo-data')
    return saved ? JSON.parse(saved) : {}
  } catch (error) {
    console.error('Unable to read FinWise demo data from local storage.', error)
    return {}
  }
}

function App() {
  const [data, setData] = useState(() => {
    const saved = readSavedData()
    return {
      transactions: saved.transactions || initialTransactions,
      budgets: saved.budgets || initialBudgets,
      goals: saved.goals || initialGoals,
      messages: saved.messages || initialMessages,
      preferences: saved.preferences || { insights: true, reminders: true, weeklyDigest: false },
    }
  })
  const dataRef = useRef(data)
  const [storageError, setStorageError] = useState(false)

  const commitData = (update) => {
    const next = update(dataRef.current)
    dataRef.current = next
    setData(next)
    try {
      window.localStorage.setItem('finwise-demo-data', JSON.stringify(next))
      setStorageError(false)
    } catch (error) {
      console.error('Unable to save FinWise demo data to local storage.', error)
      setStorageError(true)
    }
  }
  const updateCollection = (key, update) => commitData((current) => ({
    ...current,
    [key]: typeof update === 'function' ? update(current[key]) : update,
  }))
  const { transactions, budgets, goals, messages, preferences } = data
  const setTransactions = (update) => updateCollection('transactions', update)
  const setBudgets = (update) => updateCollection('budgets', update)
  const setGoals = (update) => updateCollection('goals', update)
  const setMessages = (update) => updateCollection('messages', update)
  const setPreferences = (update) => updateCollection('preferences', update)

  const addTransaction = (transaction) => setTransactions((rows) => [
    { ...transaction, id: transaction.id || `txn-${crypto.randomUUID()}` }, ...rows,
  ])
  const updateTransaction = (transaction) => setTransactions((rows) =>
    rows.map((row) => row.id === transaction.id ? transaction : row))
  const deleteTransaction = (id) => setTransactions((rows) => rows.filter((row) => row.id !== id))
  const resetDemo = () => commitData(() => ({
    transactions: initialTransactions,
    budgets: initialBudgets,
    goals: initialGoals,
    messages: initialMessages,
    preferences: { insights: true, reminders: true, weeklyDigest: false },
  }))

  return (
    <BrowserRouter>
      <Workspace
        transactions={transactions}
        budgets={budgets}
        goals={goals}
        messages={messages}
        preferences={preferences}
        setBudgets={setBudgets}
        setGoals={setGoals}
        setMessages={setMessages}
        setPreferences={setPreferences}
        addTransaction={addTransaction}
        updateTransaction={updateTransaction}
        deleteTransaction={deleteTransaction}
        resetDemo={resetDemo}
        storageError={storageError}
      />
    </BrowserRouter>
  )
}

function Workspace(props) {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [openMenu, setOpenMenu] = useState('')
  const searchInputRef = useRef(null)
  const currentPath = location.pathname === '/' ? '/dashboard' : location.pathname
  const [title, subtitle] = pageMeta[currentPath] || pageMeta['/dashboard']

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const runSearch = (event) => {
    event.preventDefault()
    navigate(`/transactions?search=${encodeURIComponent(searchText.trim())}`)
    setSidebarOpen(false)
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button>
            <div className="breadcrumb"><span>FinWise</span><ChevronRight size={14} /><strong>{title}</strong></div>
          </div>
          <div className="topbar-actions">
            <form className="global-search" onSubmit={runSearch}>
              <Search size={16} />
              <input ref={searchInputRef} aria-label="Search transactions" placeholder="Search anything..." value={searchText} onChange={(event) => setSearchText(event.target.value)} />
              <kbd>Ctrl K</kbd>
            </form>
            <div className="popover-wrap">
              <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setOpenMenu(openMenu === 'notifications' ? '' : 'notifications')}><Bell size={18} /><i /></button>
              {openMenu === 'notifications' && <div className="popover notification-popover"><strong>You’re all caught up</strong><p>Your next budget check-in is on December 15.</p><span>Just now</span></div>}
            </div>
            <div className="popover-wrap">
              <button className="profile-trigger" onClick={() => setOpenMenu(openMenu === 'profile' ? '' : 'profile')}><span className="avatar">S</span><span className="profile-name">Srikar</span><ChevronDown size={14} /></button>
              {openMenu === 'profile' && <div className="popover profile-popover"><strong>Srikar Reddy</strong><span>srikar@example.com</span><button onClick={() => { navigate('/settings'); setOpenMenu('') }}><Settings size={15} /> Account settings</button></div>}
            </div>
          </div>
        </header>
        <div className="page-scroll">
          <div className="page-heading">
            <div><h1>{title}</h1><p>{subtitle}</p></div>
            {currentPath === '/dashboard' && <div className="date-chip"><CalendarDays size={15} /> {todayLabel}</div>}
          </div>
          {props.storageError && <div className="storage-alert"><CircleHelp size={16} /> We couldn’t save changes in this browser. Check your storage settings and try again.</div>}
          <Routes>
            <Route path="/" element={<Dashboard {...props} />} />
            <Route path="/dashboard" element={<Dashboard {...props} />} />
            <Route path="/transactions" element={<TransactionsPage {...props} />} />
            <Route path="/advisor" element={<AdvisorPage {...props} />} />
            <Route path="/budget" element={<BudgetPage {...props} />} />
            <Route path="/goals" element={<GoalsPage {...props} />} />
            <Route path="/investments" element={<InvestmentsPage />} />
            <Route path="/reports" element={<ReportsPage transactions={props.transactions} />} />
            <Route path="/settings" element={<SettingsPage resetDemo={props.resetDemo} preferences={props.preferences} setPreferences={props.setPreferences} />} />
            <Route path="*" element={<Dashboard {...props} />} />
          </Routes>
          <footer className="page-footer"><span>© 2026 FinWise AI</span><span><span className="status-dot" /> Your data stays on this device</span></footer>
        </div>
      </main>
    </div>
  )
}

function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <NavLink to="/dashboard" className="brand" onClick={onNavigate}>
        <span className="brand-mark"><span /></span>
        <span className="brand-copy"><strong>FinWise<span>AI</span></strong><small>PERSONAL FINANCE</small></span>
      </NavLink>
      <div className="workspace-switch"><span className="workspace-icon">S</span><span><strong>Personal space</strong><small>Free plan</small></span><ChevronDown size={15} /></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        {navItems.slice(0, 3).map((item) => <SideNavItem key={item.to} item={item} onNavigate={onNavigate} />)}
      </nav>
      <div className="nav-caption secondary-caption">YOUR FINANCES</div>
      <nav className="main-nav" aria-label="Finance navigation">
        {navItems.slice(3, 7).map((item) => <SideNavItem key={item.to} item={item} onNavigate={onNavigate} />)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip"><span className="tip-icon"><Sparkles size={16} /></span><strong>A little progress adds up.</strong><p>You’ve saved 22% of your income this month.</p><NavLink to="/advisor" onClick={onNavigate}>View your insights <ArrowRight size={13} /></NavLink></div>
        <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={onNavigate}><Settings size={17} /><span>Settings</span></NavLink>
        <div className="sidebar-user"><span className="avatar">S</span><span className="user-copy"><strong>Srikar Reddy</strong><small>Personal account</small></span><button aria-label="Account options" className="quiet-icon"><Ellipsis size={18} /></button></div>
      </div>
    </aside>
  )
}

function SideNavItem({ item, onNavigate }) {
  const Icon = item.icon
  return <NavLink to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''} ${item.accent ? 'nav-ai' : ''}`} onClick={onNavigate}><Icon size={17} /><span>{item.label}</span>{item.accent && <span className="nav-new">NEW</span>}</NavLink>
}

function Card({ className = '', children }) {
  return <section className={`card ${className}`}>{children}</section>
}

function SectionTitle({ title, detail, action }) {
  return <div className="section-title"><div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>{action}</div>
}

function Dashboard({ transactions, budgets, goals, preferences }) {
  const monthTransactions = currentMonthTransactions(transactions)
  const income = monthTransactions.filter((item) => item.type === 'Income').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = monthTransactions.filter((item) => item.type === 'Expense').reduce((sum, item) => sum + Number(item.amount), 0)
  const pieData = useMemo(() => {
    const monthTransactions = currentMonthTransactions(transactions)
    return categories.map((name) => ({
      name,
      value: monthTransactions.filter((item) => item.type === 'Expense' && item.category === name).reduce((sum, item) => sum + Number(item.amount), 0),
    })).filter((item) => item.value > 0)
  }, [transactions])
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const planned = budgets.reduce((sum, budget) => sum + Number(budget.limit), 0)
  const savings = goals.reduce((sum, goal) => sum + Number(goal.saved), 0)

  return (
    <>
      <div className="welcome-strip"><span className="welcome-emoji">✳</span><div><strong>Good morning, Srikar!</strong><p>A fresh month, a fresh start. Here's your December snapshot.</p></div><div className="strip-decoration">✦</div></div>
      <div className="stats-grid">
        <StatCard label="Total balance" value={money(148250 + income - expenses - 97500 + 31278)} change="+4.8%" hint="vs. last month" icon={Wallet} color="green" />
        <StatCard label="Monthly income" value={money(income)} change="+6.2%" hint="vs. last month" icon={ArrowDownLeft} color="blue" />
        <StatCard label="Monthly expenses" value={money(expenses)} change="-3.1%" hint="vs. last month" icon={ArrowUpRight} color="orange" positive />
        <StatCard label="Total savings" value={money(savings)} change="+12.4%" hint="vs. last month" icon={Sparkles} color="purple" />
      </div>
      <div className="dashboard-charts">
        <Card className="chart-card income-card">
          <div className="card-heading"><div><span className="eyebrow">CASH FLOW</span><h2>Income vs. expenses</h2><p>A six-month view of your finances</p></div><span className="select-button">Last 6 months <ChevronDown size={14} /></span></div>
          <div className="chart-legend"><span><i className="legend-dot income-dot" /> Income</span><span><i className="legend-dot expense-dot" /> Expenses</span></div>
          <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#648c78" stopOpacity={0.17} /><stop offset="100%" stopColor="#648c78" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0ee" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tickFormatter={shortMoney} tick={{ fill: '#8b9690', fontSize: 11 }} /><Tooltip formatter={(value) => money(value)} contentStyle={{ border: '1px solid #eef0ed', borderRadius: 12, boxShadow: '0 8px 26px #142b2118', fontSize: 12 }} /><Area type="monotone" dataKey="income" fill="url(#incomeFill)" stroke="#668f7b" strokeWidth={2.5} /><Line type="monotone" dataKey="expenses" stroke="#d8a273" strokeWidth={2.5} dot={{ r: 3, fill: '#d8a273', strokeWidth: 0 }} activeDot={{ r: 5 }} /></ComposedChart></ResponsiveContainer></div>
        </Card>
        <Card className="chart-card breakdown-card">
          <div className="card-heading"><div><span className="eyebrow">WHERE IT GOES</span><h2>Spending breakdown</h2><p>Your expenses by category</p></div><span className="icon-button more-button" aria-hidden="true"><MoreHorizontal size={19} /></span></div>
          <div className="donut-wrap">
            {pieData.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={66} outerRadius={88} paddingAngle={3} stroke="none">{pieData.map((item) => <Cell key={item.name} fill={categoryColors[item.name]} />)}</Pie><Tooltip formatter={(value) => money(value)} contentStyle={{ borderRadius: 10, border: '1px solid #eef0ed', fontSize: 12 }} /></PieChart></ResponsiveContainer> : <EmptyState title="No expenses yet" detail="Add an expense to see your breakdown." />}
            {pieData.length > 0 && <div className="donut-center"><strong>{money(expenses)}</strong><span>Total spent</span></div>}
          </div>
          <div className="category-legend">{pieData.slice(0, 5).map((item) => <div key={item.name}><span><i style={{ backgroundColor: categoryColors[item.name] }} />{item.name}</span><strong>{money(item.value)}</strong></div>)}{pieData.length > 5 && <span className="legend-more">+{pieData.length - 5} more categories</span>}</div>
        </Card>
      </div>
      <div className="lower-grid">
        <Card className="transactions-card">
          <SectionTitle title="Recent transactions" detail="Your latest money moves" action={<NavLink className="text-link" to="/transactions">View all <ArrowRight size={14} /></NavLink>} />
          <TransactionsTable transactions={recent} compact />
        </Card>
        <div className="insights-stack">
          {preferences.insights && <Card className="insight-feature">
            <div className="insight-top"><span className="ai-orb"><Sparkles size={16} /></span><span>FINWISE INSIGHT</span><span className="insight-live"><i /> PERSONALIZED</span></div>
            <h3>A good month to build momentum.</h3>
            <p>You’ve set aside <strong>{money(Math.min(income * 0.22, savings))}</strong> toward your goals. Keep your savings rate steady to stay on track.</p>
            <NavLink to="/advisor">Explore your insights <ArrowRight size={14} /></NavLink>
          </Card>}
          <Card className="budget-mini">
            <div className="mini-title"><div><span className="eyebrow">BUDGET CHECK-IN</span><h3>Monthly spending</h3></div><NavLink to="/budget" className="quiet-icon" aria-label="Open budget"><ArrowUpRight size={17} /></NavLink></div>
            <div className="budget-mini-numbers"><strong>{money(expenses)}</strong><span>of {money(planned)}</span></div>
            <ProgressBar value={planned ? expenses / planned * 100 : 0} />
            <div className="budget-mini-foot"><span>{money(Math.max(planned - expenses, 0))} remaining</span><span>{planned ? Math.round(expenses / planned * 100) : 0}% used</span></div>
          </Card>
        </div>
      </div>
    </>
  )
}

function StatCard({ label, value, change, hint, icon: Icon, color, positive }) {
  const TrendIcon = positive ? TrendingDown : TrendingUp
  return <Card className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${color}`}><Icon size={17} /></span></div><strong className="stat-value">{value}</strong><div className="stat-change"><span className="change-green"><TrendIcon size={13} /> {change}</span><span>{hint}</span></div><div className={`stat-sparkline spark-${color}`}><svg viewBox="0 0 120 25" preserveAspectRatio="none" aria-hidden="true"><path d="M0 19 C12 20 14 15 24 16 S37 10 47 14 S60 7 70 11 S82 7 92 9 S105 3 120 4" /></svg></div></Card>
}

function ProgressBar({ value, color = 'green' }) {
  const bounded = Math.min(Math.max(value, 0), 100)
  return <div className={`progress-track ${color === 'green' ? '' : `progress-${color}`}`}><span style={{ width: `${bounded}%` }} /></div>
}

function TransactionsTable({ transactions, compact = false, onEdit, onDelete }) {
  return (
    <div className="table-scroll"><table className={compact ? 'data-table compact-table' : 'data-table'}>
      <thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>PAYMENT</th><th className="amount-heading">AMOUNT</th>{!compact && <th />}</tr></thead>
      <tbody>{transactions.map((transaction) => <tr key={transaction.id}>
        <td><div className="transaction-name"><span className={`transaction-icon ${transaction.type === 'Income' ? 'income-bg' : ''}`}>{getCategoryIcon(transaction.category)}</span><span><strong>{transaction.name}</strong>{!compact && <small>{transaction.type}</small>}</span></div></td>
        <td><span className="category-label"><i style={{ backgroundColor: categoryColors[transaction.category] || '#97a199' }} />{transaction.category}</span></td>
        <td className="muted-cell">{dateLabel(transaction.date)}</td>
        <td className="muted-cell">{transaction.method}</td>
        <td className={`amount-cell ${transaction.type === 'Income' ? 'amount-income' : ''}`}>{transaction.type === 'Income' ? '+' : '−'}{money(transaction.amount)}</td>
        {!compact && <td><div className="row-actions"><button title="Edit transaction" aria-label={`Edit ${transaction.name}`} onClick={() => onEdit(transaction)}><Pencil size={14} /></button><button title="Delete transaction" aria-label={`Delete ${transaction.name}`} onClick={() => onDelete(transaction.id)}><Trash2 size={14} /></button></div></td>}
      </tr>)}</tbody>
    </table></div>
  )
}

function getCategoryIcon(category) {
  const Icon = {
    Income: ArrowDownLeft, Food: ShoppingBag, Transportation: ArrowRight,
    Education: GraduationCap, Shopping: ShoppingBag, Entertainment: Sparkles,
    Bills: Home, Healthcare: HeartPulse, Others: Wallet,
  }[category] || Wallet
  return <Icon size={15} />
}

function EmptyState({ title, detail }) {
  return <div className="empty-state"><span><Search size={19} /></span><strong>{title}</strong><p>{detail}</p></div>
}

function TransactionsPage({ transactions, addTransaction, updateTransaction, deleteTransaction }) {
  const [query, setQuery] = useSearchParams()
  const [search, setSearch] = useState(query.get('search') || '')
  const [filterCategory, setFilterCategory] = useState('All categories')
  const [filterType, setFilterType] = useState('All types')
  const [dateMode, setDateMode] = useState('all')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [modalItem, setModalItem] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const filtered = useMemo(() => {
    const needle = search.toLowerCase().trim()
    return transactions.filter((item) => {
      const matchesSearch = !needle || `${item.name} ${item.category} ${item.method}`.toLowerCase().includes(needle)
      const matchesDate = dateMode === 'all'
        || (dateMode === 'this-month' && item.date.slice(0, 7) === todayISO.slice(0, 7))
        || (dateMode === 'custom' && (!fromDate || item.date >= fromDate) && (!toDate || item.date <= toDate))
      return matchesSearch && matchesDate && (filterCategory === 'All categories' || item.category === filterCategory) && (filterType === 'All types' || item.type === filterType)
    }).sort((a, b) => sortOrder === 'newest' ? b.date.localeCompare(a.date) : sortOrder === 'oldest' ? a.date.localeCompare(b.date) : sortOrder === 'amount-high' ? b.amount - a.amount : a.amount - b.amount)
  }, [transactions, search, filterCategory, filterType, dateMode, fromDate, toDate, sortOrder])
  const openNew = () => { setModalItem(null); setModalOpen(true) }
  const edit = (item) => { setModalItem(item); setModalOpen(true) }
  const remove = (id) => {
    const transaction = transactions.find((item) => item.id === id)
    if (transaction && window.confirm(`Delete "${transaction.name}"? This can’t be undone.`)) deleteTransaction(id)
  }

  return (
    <>
      <div className="page-toolbar"><div className="toolbar-search"><Search size={16} /><input placeholder="Search transactions" value={search} onChange={(event) => { setSearch(event.target.value); setQuery(event.target.value ? { search: event.target.value } : {}) }} /></div><div className="filter-controls"><label className="select-wrap"><ListFilter size={15} /><select aria-label="Filter by category" value={filterCategory} onChange={(event) => setFilterCategory(event.target.value)}><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label className="select-wrap"><Filter size={15} /><select aria-label="Filter by type" value={filterType} onChange={(event) => setFilterType(event.target.value)}><option>All types</option><option>Income</option><option>Expense</option></select></label><label className="select-wrap date-filter"><CalendarDays size={15} /><select aria-label="Filter by date" value={dateMode} onChange={(event) => setDateMode(event.target.value)}><option value="all">All dates</option><option value="this-month">This month</option><option value="custom">Custom range</option></select></label><label className="select-wrap sort-select"><ArrowDownRight size={15} /><select aria-label="Sort transactions" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="amount-high">Highest amount</option><option value="amount-low">Lowest amount</option></select></label>{dateMode === 'custom' && <div className="date-range-controls"><label><span>From</span><input aria-label="Date from" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label><span>To</span><input aria-label="Date to" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label></div>}<button className="button button-primary" onClick={openNew}><Plus size={16} /> Add transaction</button></div></div>
      <Card className="full-table-card">
        <div className="table-card-top"><div><h2>All transactions</h2><p>{filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'} · December 2026</p></div><button className="button button-quiet" onClick={() => { const csv = ['Name,Category,Date,Type,Amount,Payment method', ...filtered.map((row) => [row.name, row.category, row.date, row.type, row.amount, row.method].join(','))].join('\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'finwise-transactions.csv'; link.click(); URL.revokeObjectURL(link.href) }}><Download size={15} /> Export</button></div>
        {filtered.length ? <TransactionsTable transactions={filtered} onEdit={edit} onDelete={remove} /> : <EmptyState title="No matching transactions" detail="Try changing your search or filters, or add a new transaction." />}
      </Card>
      <div className="transaction-footnote"><span><span className="status-dot" /> Transactions update your dashboard and budget automatically.</span><span>Demo data is saved in this browser.</span></div>
      {modalOpen && <TransactionModal item={modalItem} onClose={() => setModalOpen(false)} onSave={(item) => { if (modalItem) updateTransaction(item); else addTransaction(item); setModalOpen(false) }} />}
    </>
  )
}

function TransactionModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    name: '', category: 'Food', date: todayISO, amount: '', type: 'Expense', method: 'UPI',
  })
  const [error, setError] = useState('')
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !Number(form.amount) || Number(form.amount) < 0) {
      setError('Enter a description and an amount greater than zero.')
      return
    }
    onSave({ ...form, name: form.name.trim(), amount: Number(form.amount), category: form.type === 'Income' ? 'Income' : form.category })
  }
  return <Modal title={item ? 'Edit transaction' : 'Add transaction'} onClose={onClose}><form className="form-stack" onSubmit={submit}>
    <div className="type-toggle"><button type="button" className={form.type === 'Expense' ? 'toggle-selected expense-selected' : ''} onClick={() => { change('type', 'Expense'); change('category', 'Food') }}><ArrowUpRight size={15} /> Expense</button><button type="button" className={form.type === 'Income' ? 'toggle-selected income-selected' : ''} onClick={() => { change('type', 'Income'); change('category', 'Income') }}><ArrowDownLeft size={15} /> Income</button></div>
    <label className="form-field"><span>Description</span><input autoFocus placeholder="e.g. Grocery shopping" value={form.name} onChange={(event) => change('name', event.target.value)} /></label>
    <label className="form-field"><span>Amount (₹)</span><div className="amount-input"><span>₹</span><input type="number" min="1" step="1" placeholder="0.00" value={form.amount} onChange={(event) => change('amount', event.target.value)} /></div></label>
    <div className="form-row"><label className="form-field"><span>Category</span><select value={form.category} onChange={(event) => change('category', event.target.value)}>{(form.type === 'Income' ? ['Income'] : categories).map((category) => <option key={category}>{category}</option>)}</select></label><label className="form-field"><span>Date</span><input type="date" value={form.date} onChange={(event) => change('date', event.target.value)} /></label></div>
    <label className="form-field"><span>Payment method</span><select value={form.method} onChange={(event) => change('method', event.target.value)}>{['UPI', 'Credit card', 'Debit card', 'Bank transfer', 'Cash'].map((method) => <option key={method}>{method}</option>)}</select></label>
    {error && <p className="form-error">{error}</p>}
    <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">{item ? 'Save changes' : 'Add transaction'}</button></div>
  </form></Modal>
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div className="modal-heading"><h2 id="modal-heading">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div>{children}</section></div>
}

function AdvisorPage({ messages, setMessages, transactions, budgets, goals }) {
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const suggestions = ['Where is most of my money going?', 'How can I save ₹5,000 every month?', 'Analyze my spending habits.', 'Am I overspending this month?']
  const monthTransactions = currentMonthTransactions(transactions)
  const expenses = monthTransactions.filter((item) => item.type === 'Expense').reduce((sum, item) => sum + Number(item.amount), 0)
  const income = monthTransactions.filter((item) => item.type === 'Income').reduce((sum, item) => sum + Number(item.amount), 0)
  const foodSpend = monthTransactions.filter((item) => item.type === 'Expense' && item.category === 'Food').reduce((sum, item) => sum + Number(item.amount), 0)
  const budgetTotal = budgets.reduce((sum, item) => sum + Number(item.limit), 0)
  const ask = (question) => {
    const text = question.trim()
    if (!text || thinking) return
    const nowTime = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date())
    const next = [...messages, { id: `message-${crypto.randomUUID()}`, role: 'user', text, time: nowTime }]
    setMessages(next)
    setDraft('')
    setThinking(true)
    window.setTimeout(() => {
      setMessages((current) => [...current, {
        id: `message-${crypto.randomUUID()}`, role: 'assistant', text: createDemoAnswer(text, { expenses, income, foodSpend, budgetTotal, goals }), time: nowTime,
      }])
      setThinking(false)
    }, 550)
  }
  return (
    <div className="advisor-layout">
      <div className="advisor-main">
        <div className="advisor-demo-note"><Sparkles size={14} /><span><strong>Demo advisor</strong> · Responses use your sample data and simple rules, not a connected AI model.</span></div>
        <Card className="chat-card">
          <div className="chat-header"><span className="advisor-avatar"><BrainCircuit size={20} /></span><div><strong>FinWise assistant</strong><span><i /> Ready to help</span></div><button className="quiet-icon" title="Conversation options" onClick={() => { if (window.confirm('Start a new conversation? Your saved insights will remain.')) setMessages(initialMessages) }}><MoreHorizontal size={18} /></button></div>
          <div className="chat-messages">
            {messages.map((message) => <div className={`message-row ${message.role === 'user' ? 'message-user' : ''}`} key={message.id}>{message.role === 'assistant' && <span className="message-avatar"><Sparkles size={13} /></span>}<div className="message-content"><div className="message-bubble">{message.text}</div><span className="message-time">{message.time}</span></div>{message.role === 'user' && <span className="avatar message-user-avatar">S</span>}</div>)}
            {thinking && <div className="message-row"><span className="message-avatar"><Sparkles size={13} /></span><div className="thinking-bubble"><span /><span /><span /></div></div>}
          </div>
          <div className="suggestion-area"><span>TRY ASKING</span><div>{suggestions.map((suggestion) => <button key={suggestion} onClick={() => ask(suggestion)}>{suggestion}</button>)}</div></div>
          <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); ask(draft) }}><input aria-label="Ask your financial advisor" placeholder="Ask anything about your finances..." value={draft} onChange={(event) => setDraft(event.target.value)} /><button className="send-button" disabled={!draft.trim() || thinking} aria-label="Send message"><Send size={16} /></button></form>
          <div className="chat-privacy"><Shield size={12} /> Your financial data stays private on this device.</div>
        </Card>
      </div>
      <aside className="advisor-aside">
        <div className="aside-heading"><span className="eyebrow">BASED ON YOUR DATA</span><h2>Your money, in context.</h2><p>A quick read of your December activity.</p></div>
        <Card className="ai-insight-card food-insight"><div className="insight-card-icon"><ShoppingBag size={16} /></div><span className="eyebrow">SPENDING PATTERN</span><h3>Food is your most active category.</h3><p>You’ve spent <strong>{money(foodSpend)}</strong> on food across {monthTransactions.filter((item) => item.type === 'Expense' && item.category === 'Food').length} transactions so far.</p><span className="insight-card-foot"><span>{currentMonthName} so far</span><ArrowUpRight size={14} /></span></Card>
        <Card className="ai-insight-card savings-insight"><div className="insight-card-icon"><Target size={16} /></div><span className="eyebrow">SAVINGS MOMENTUM</span><h3>Your goals are taking shape.</h3><p>You’ve put <strong>{money(goals.reduce((sum, goal) => sum + Number(goal.saved), 0))}</strong> toward your goals. A small monthly contribution keeps the momentum going.</p><span className="insight-card-foot"><span>{goals.length} active goals</span><ArrowUpRight size={14} /></span></Card>
        <Card className="ai-insight-card budget-insight"><div className="insight-card-icon"><Wallet size={16} /></div><span className="eyebrow">BUDGET HEADROOM</span><h3>{budgetTotal > expenses ? money(budgetTotal - expenses) : 'Time for a check-in.'} left in your plan.</h3><p>You’ve used {budgetTotal ? Math.round(expenses / budgetTotal * 100) : 0}% of your total planned category budgets.</p><ProgressBar value={budgetTotal ? expenses / budgetTotal * 100 : 0} /></Card>
        <p className="advisor-disclaimer">For educational purposes only. This demo isn’t financial advice.</p>
      </aside>
    </div>
  )
}

function createDemoAnswer(question, data) {
  const lower = question.toLowerCase()
  if (lower.includes('most') || lower.includes('going') || lower.includes('spending habit')) {
    return `Looking at your December activity, bills are your biggest recorded expense at ${money(data.expenses - data.foodSpend)} and food comes next at ${money(data.foodSpend)}. Your current total is ${money(data.expenses)}. Rent is a large fixed cost, so reviewing recurring subscriptions may be a more flexible place to start.`
  }
  if (lower.includes('save') || lower.includes('saving')) {
    return `A practical starting point is to automate a small amount on payday. Your recorded income is ${money(data.income)} and expenses are ${money(data.expenses)} so far. Try setting aside ₹2,500 first, then review your food and entertainment spending before increasing it. This is a sample-data estimate, not a guarantee.`
  }
  if (lower.includes('over') || lower.includes('budget')) {
    const remaining = data.budgetTotal - data.expenses
    return remaining >= 0
      ? `Your recorded expenses are ${money(data.expenses)} against ${money(data.budgetTotal)} in category plans, leaving ${money(remaining)} in the combined plan. Some categories can vary, so check the budget page for category-level limits before making changes.`
      : `Your recorded expenses are ${money(data.expenses)}, which is ${money(Math.abs(remaining))} above your combined category plans. Check the budget page to see which categories need attention; the demo only includes sample transactions.`
  }
  return `Based on the sample transactions, your income is ${money(data.income)} and your expenses are ${money(data.expenses)}. A useful next step is reviewing your category limits and setting a regular contribution to one of your ${data.goals.length} savings goals. These demo insights are informational and aren't generated by a live AI model.`
}

function BudgetPage({ budgets, setBudgets, transactions }) {
  const [editing, setEditing] = useState(null)
  const expenses = currentMonthTransactions(transactions).filter((item) => item.type === 'Expense')
  const overallLimit = budgets.reduce((sum, item) => sum + Number(item.limit), 0)
  const overallSpent = expenses.reduce((sum, item) => sum + Number(item.amount), 0)
  const getSpent = (category) => expenses.filter((item) => item.category === category).reduce((sum, item) => sum + Number(item.amount), 0)
  const remove = (budget) => {
    if (window.confirm(`Remove the ${budget.category} budget?`)) setBudgets((items) => items.filter((item) => item.id !== budget.id))
  }
  const save = (item) => {
    setBudgets((items) => item.id ? items.map((row) => row.id === item.id ? item : row) : [...items, { ...item, id: `budget-${crypto.randomUUID()}` }])
    setEditing(null)
  }
  return <>
    <div className="budget-summary-grid">
      <Card className="budget-summary-card budget-total"><span className="eyebrow">DECEMBER PLAN</span><strong>{money(overallLimit)}</strong><span>Monthly budget</span><span className="summary-icon"><Wallet size={18} /></span></Card>
      <Card className="budget-summary-card"><span className="eyebrow">SPENT SO FAR</span><strong>{money(overallSpent)}</strong><span>{overallLimit ? Math.round(overallSpent / overallLimit * 100) : 0}% of your plan</span><span className="summary-icon orange"><ArrowUpRight size={18} /></span></Card>
      <Card className="budget-summary-card"><span className="eyebrow">STILL AVAILABLE</span><strong>{money(Math.max(overallLimit - overallSpent, 0))}</strong><span>Across all categories</span><span className="summary-icon mint"><Check size={18} /></span></Card>
    </div>
    <div className="section-row"><SectionTitle title="Category budgets" detail="A little structure makes room for what matters." /><button className="button button-primary" onClick={() => setEditing({ category: '', limit: '' })}><Plus size={16} /> Add category</button></div>
    <div className="budget-list">{budgets.map((budget) => {
      const spent = getSpent(budget.category)
      const percent = budget.limit ? spent / budget.limit * 100 : 0
      const exceeded = spent > budget.limit
      return <Card className={`budget-row ${exceeded ? 'budget-exceeded' : ''}`} key={budget.id}>
        <div className="budget-row-top"><div className="category-icon-large" style={{ background: `${categoryColors[budget.category] || '#88998f'}18`, color: categoryColors[budget.category] || '#88998f' }}>{getCategoryIcon(budget.category)}</div><div className="budget-category-name"><strong>{budget.category}</strong><span>{exceeded ? 'You’re over your limit' : `${money(Math.max(budget.limit - spent, 0))} left to spend`}</span></div><div className="budget-amounts"><strong>{money(spent)} <span>/ {money(budget.limit)}</span></strong><span>{budget.limit ? Math.round(percent) : 0}% used</span></div><div className="row-actions"><button title="Edit budget" aria-label={`Edit ${budget.category} budget`} onClick={() => setEditing(budget)}><Pencil size={14} /></button><button title="Delete budget" aria-label={`Delete ${budget.category} budget`} onClick={() => remove(budget)}><Trash2 size={14} /></button></div></div>
        <ProgressBar value={percent} color={exceeded ? 'red' : percent > 75 ? 'orange' : 'green'} />
        {exceeded && <div className="budget-warning"><Zap size={13} /> {money(spent - budget.limit)} over budget. Consider adjusting your limit or spending plan.</div>}
      </Card>
    })}</div>
    {editing && <BudgetModal item={editing} existing={budgets} onClose={() => setEditing(null)} onSave={save} />}
  </>
}

function BudgetModal({ item, existing, onClose, onSave }) {
  const [category, setCategory] = useState(item.category || '')
  const [limit, setLimit] = useState(item.limit || '')
  const available = categories.filter((entry) => entry === item.category || !existing.some((row) => row.category === entry))
  return <Modal title={item.id ? 'Edit category budget' : 'Add a category budget'} onClose={onClose}><form className="form-stack" onSubmit={(event) => { event.preventDefault(); if (category && Number(limit) > 0) onSave({ ...item, category, limit: Number(limit) }) }}>
    <label className="form-field"><span>Category</span><select required value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Choose category</option>{available.map((entry) => <option key={entry}>{entry}</option>)}</select></label>
    <label className="form-field"><span>Monthly limit (₹)</span><input required type="number" min="1" value={limit} placeholder="e.g. 8,000" onChange={(event) => setLimit(event.target.value)} /></label>
    <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{item.id ? 'Save budget' : 'Add budget'}</button></div>
  </form></Modal>
}

function GoalsPage({ goals, setGoals }) {
  const [editing, setEditing] = useState(null)
  const saved = goals.reduce((sum, goal) => sum + Number(goal.saved), 0)
  const target = goals.reduce((sum, goal) => sum + Number(goal.target), 0)
  const save = (goal) => {
    setGoals((items) => goal.id ? items.map((item) => item.id === goal.id ? goal : item) : [...items, { ...goal, id: `goal-${crypto.randomUUID()}`, icon: 'sparkles' }])
    setEditing(null)
  }
  const remove = (goal) => { if (window.confirm(`Delete the "${goal.name}" goal?`)) setGoals((items) => items.filter((item) => item.id !== goal.id)) }
  return <>
    <div className="goals-hero"><span className="goal-hero-icon"><Target size={21} /></span><div><span className="eyebrow">YOUR SAVINGS AT A GLANCE</span><h2>You're making it happen.</h2><p>Every contribution brings your plans a little closer.</p></div><div className="goals-hero-stats"><div><strong>{money(saved)}</strong><span>saved so far</span></div><div><strong>{money(target)}</strong><span>across {goals.length} goals</span></div></div></div>
    <div className="section-row goals-section-title"><SectionTitle title="Your goals" detail="Progress looks good on you." /><button className="button button-primary" onClick={() => setEditing({ name: '', target: '', saved: 0, date: '' })}><Plus size={16} /> Create a goal</button></div>
    <div className="goals-grid">{goals.map((goal) => {
      const progress = goal.target ? Math.min(Number(goal.saved) / Number(goal.target) * 100, 100) : 0
      const Icon = goal.icon === 'shield' ? Shield : goal.icon === 'laptop' ? Laptop : Sparkles
      return <Card className="goal-card" key={goal.id}><div className="goal-card-top"><span className={`goal-icon ${goal.icon}`}><Icon size={19} /></span><button className="quiet-icon" aria-label={`${goal.name} options`} onClick={() => setEditing(goal)}><MoreHorizontal size={18} /></button></div><h3>{goal.name}</h3><p>Target date · {dateLabel(goal.date, { month: 'long', day: 'numeric', year: 'numeric' })}</p><div className="goal-progress-copy"><strong>{money(goal.saved)}</strong><span>of {money(goal.target)}</span></div><ProgressBar value={progress} /><div className="goal-card-bottom"><span><strong>{Math.round(progress)}%</strong> complete</span><span>{money(Math.max(goal.target - goal.saved, 0))} to go</span></div><div className="goal-card-actions"><button className="button button-quiet" onClick={() => setEditing({ ...goal, addingContribution: true })}><Plus size={14} /> Add money</button><button className="goal-delete" aria-label={`Delete ${goal.name}`} onClick={() => remove(goal)}><Trash2 size={15} /></button></div></Card>
    })}</div>
    {!goals.length && <Card><EmptyState title="Your next goal starts here" detail="Create a savings goal to start tracking your progress." /></Card>}
    {editing && <GoalModal item={editing} onClose={() => setEditing(null)} onSave={save} />}
  </>
}

function GoalModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(item.addingContribution ? { ...item, contribution: '' } : item)
  const [error, setError] = useState('')
  const change = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  const submit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || Number(form.target) <= 0 || !form.date) { setError('Add a name, a target amount, and a target date.'); return }
    const nextSaved = form.addingContribution ? Number(form.saved) + Number(form.contribution || 0) : Number(form.saved || 0)
    if (nextSaved < 0) { setError('Saved amount can’t be negative.'); return }
    onSave({ id: form.id, name: form.name.trim(), target: Number(form.target), saved: nextSaved, date: form.date, icon: form.icon || 'sparkles' })
  }
  return <Modal title={item.addingContribution ? `Add to ${item.name}` : item.id ? 'Edit savings goal' : 'Create a savings goal'} onClose={onClose}><form className="form-stack" onSubmit={submit}>
    {!item.addingContribution && <label className="form-field"><span>Goal name</span><input autoFocus required value={form.name} placeholder="e.g. A rainy day fund" onChange={(event) => change('name', event.target.value)} /></label>}
    <div className="form-row"><label className="form-field"><span>Target amount (₹)</span><input required type="number" min="1" value={form.target} placeholder="50,000" onChange={(event) => change('target', event.target.value)} /></label><label className="form-field"><span>Target date</span><input required type="date" value={form.date} onChange={(event) => change('date', event.target.value)} /></label></div>
    {item.addingContribution ? <label className="form-field"><span>Contribution amount (₹)</span><input autoFocus required type="number" min="1" value={form.contribution} placeholder="2,000" onChange={(event) => change('contribution', event.target.value)} /></label> : <label className="form-field"><span>Already saved (₹)</span><input type="number" min="0" value={form.saved} onChange={(event) => change('saved', event.target.value)} /></label>}
    {error && <p className="form-error">{error}</p>}
    <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary">{item.addingContribution ? 'Add contribution' : item.id ? 'Save goal' : 'Create goal'}</button></div>
  </form></Modal>
}

function InvestmentsPage() {
  const portfolio = [
    { name: 'Nifty 50 Index Fund', type: 'Mutual fund · Direct growth', value: 184500, change: 8.4, color: '#648c78' },
    { name: 'Parag Parikh Flexi Cap', type: 'Mutual fund · Direct growth', value: 96500, change: 5.2, color: '#9b88c9' },
    { name: 'Gold ETF', type: 'Exchange-traded fund', value: 42000, change: 11.6, color: '#c4aa69' },
    { name: 'Fixed deposit', type: 'HDFC Bank · 7.1% p.a.', value: 85000, change: 7.1, color: '#74a6bc' },
  ]
  const total = portfolio.reduce((sum, item) => sum + item.value, 0)
  const data = [{ month: 'Jul', value: 344000 }, { month: 'Aug', value: 354000 }, { month: 'Sep', value: 362000 }, { month: 'Oct', value: 376000 }, { month: 'Nov', value: 389000 }, { month: 'Dec', value: total }]
  return <>
    <div className="invest-summary"><Card className="invest-total-card"><span className="eyebrow">TOTAL PORTFOLIO VALUE</span><strong>{money(total)}</strong><div><span className="invest-positive"><TrendingUp size={14} /> +7.8%</span><span> since last month</span></div><span className="portfolio-note">Illustrative sample portfolio · Not connected to a brokerage account</span></Card><Card className="invest-chart-card"><div className="card-heading"><div><h2>Portfolio value</h2><p>A six-month snapshot</p></div><span className="invest-positive">+₹28,400</span></div><div className="invest-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}><defs><linearGradient id="portfolioFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#698f7c" stopOpacity={0.22} /><stop offset="100%" stopColor="#698f7c" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf0ee" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 11 }} /><YAxis hide domain={['dataMin - 10000', 'dataMax + 5000']} /><Tooltip formatter={(value) => money(value)} contentStyle={{ borderRadius: 10, border: '1px solid #eef0ed', fontSize: 12 }} /><Area type="monotone" dataKey="value" stroke="#698f7c" strokeWidth={2.5} fill="url(#portfolioFill)" /></AreaChart></ResponsiveContainer></div></Card></div>
    <Card className="portfolio-card"><SectionTitle title="Your portfolio" detail="A diversified mix of investments." action={<button className="button button-quiet" onClick={() => window.alert('Investment accounts are not connected in this demo.')}><Plus size={15} /> Connect an account</button>} /><div className="portfolio-list">{portfolio.map((item) => <div className="portfolio-row" key={item.name}><span className="portfolio-symbol" style={{ color: item.color, background: `${item.color}16` }}>{item.name.slice(0, 1)}</span><span className="portfolio-name"><strong>{item.name}</strong><small>{item.type}</small></span><span className="portfolio-change"><TrendingUp size={13} /> +{item.change}%</span><strong className="portfolio-value">{money(item.value)}</strong><ChevronRight size={16} className="portfolio-arrow" /></div>)}</div><div className="portfolio-disclaimer"><Shield size={14} /> Sample investment values are illustrative only and are not financial advice or a live market feed.</div></Card>
  </>
}

function ReportsPage({ transactions }) {
  const [reportRange, setReportRange] = useState('month')
  const monthTransactions = currentMonthTransactions(transactions)
  const monthExpenses = monthTransactions.filter((item) => item.type === 'Expense').reduce((sum, item) => sum + Number(item.amount), 0)
  const monthIncome = monthTransactions.filter((item) => item.type === 'Income').reduce((sum, item) => sum + Number(item.amount), 0)
  const periodData = reportRange === 'month' ? [{ month: currentMonthName.slice(0, 3), income: monthIncome, expenses: monthExpenses }] : chartData
  const expenses = reportRange === 'month' ? monthExpenses : periodData.reduce((sum, item) => sum + item.expenses, 0)
  const income = reportRange === 'month' ? monthIncome : periodData.reduce((sum, item) => sum + item.income, 0)
  const categoryData = categories.map((name) => ({ name, amount: monthTransactions.filter((item) => item.type === 'Expense' && item.category === name).reduce((sum, item) => sum + Number(item.amount), 0) })).filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount)
  const savingsRate = income ? Math.max(0, (income - expenses) / income * 100) : 0
  const periodLabel = reportRange === 'month' ? `${currentMonthName} ${today.getFullYear()}` : 'Last 6 months'
  return <>
    <div className="reports-toolbar"><label className="report-period"><CalendarDays size={15} /><select aria-label="Filter report period" value={reportRange} onChange={(event) => setReportRange(event.target.value)}><option value="month">{periodLabel}</option><option value="6months">Last 6 months</option></select><ChevronDown size={14} /></label><button className="button button-quiet" onClick={() => window.print()}><Download size={15} /> Export report</button></div>
    <div className="report-stats"><StatCard label="Total income" value={money(income)} change="+6.2%" hint="vs. last month" icon={ArrowDownLeft} color="green" /><StatCard label="Total expenses" value={money(expenses)} change="-3.1%" hint="vs. last month" icon={ArrowUpRight} color="orange" positive /><Card className="report-rate-card"><span className="report-rate-icon"><Sparkles size={17} /></span><span className="eyebrow">SAVINGS RATE</span><strong>{Math.round(savingsRate)}%</strong><span>of recorded income · {reportRange === 'month' ? 'this month' : 'six months'}</span></Card><Card className="health-score-card"><span className="eyebrow">FINANCIAL HEALTH SCORE</span><div><strong>82</strong><span>/ 100</span><span className="score-pill"><TrendingUp size={12} /> Strong</span></div><p>Based on your savings, spending, and budget habits.</p></Card></div>
    <div className="reports-grid"><Card className="report-chart-card"><SectionTitle title="Spending trend" detail={reportRange === 'month' ? 'Income and expenses this month' : 'Income and expenses over the last 6 months'} /><div className="report-main-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={periodData} barGap={5} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf0ee" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tickFormatter={shortMoney} tick={{ fill: '#8b9690', fontSize: 10 }} /><Tooltip formatter={(value) => money(value)} contentStyle={{ borderRadius: 10, border: '1px solid #eef0ed', fontSize: 12 }} /><Legend wrapperStyle={{ fontSize: 12, color: '#69756e' }} /><Bar dataKey="income" name="Income" fill="#6c937e" radius={[4, 4, 0, 0]} /><Bar dataKey="expenses" name="Expenses" fill="#e1ae83" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
      <Card className="report-category-card"><SectionTitle title="Spending by category" detail="Your recorded expenses" /><div className="report-category-list">{categoryData.map((row) => <div className="report-category-row" key={row.name}><span><i style={{ background: categoryColors[row.name] }} />{row.name}</span><div className="report-category-bar"><ProgressBar value={expenses ? row.amount / expenses * 100 : 0} /></div><strong>{money(row.amount)}</strong></div>)}</div></Card></div>
    <Card className="report-insight"><span className="ai-orb"><Sparkles size={16} /></span><div><span className="eyebrow">A THOUGHTFUL OBSERVATION</span><h3>Your spending is lower than your recorded income this month.</h3><p>With a {Math.round(savingsRate)}% savings rate in this sample snapshot, setting an automatic contribution can help build consistency. Figures are based on saved demo transactions.</p></div><NavLink to="/advisor" className="button button-quiet">Explore insights <ArrowRight size={14} /></NavLink></Card>
  </>
}

function SettingsPage({ resetDemo, preferences, setPreferences }) {
  const [draftPreferences, setDraftPreferences] = useState(preferences)
  const [saved, setSaved] = useState(false)
  const toggle = (key) => setDraftPreferences((current) => ({ ...current, [key]: !current[key] }))
  return <>
    <Card className="settings-card"><SectionTitle title="Your profile" detail="Your personal account details." /><div className="settings-profile"><span className="avatar profile-avatar-large">S</span><div><strong>Srikar Reddy</strong><span>srikar@example.com</span></div><button className="button button-quiet" onClick={() => window.alert('Profile editing will be available when account sync is connected.')}>Edit profile</button></div><div className="settings-info-grid"><div><span>Preferred currency</span><strong>Indian Rupee · INR (₹)</strong></div><div><span>Account type</span><strong>Personal account</strong></div></div></Card>
    <Card className="settings-card"><SectionTitle title="Preferences" detail="Choose what you’d like to hear from us." /><div className="preference-row"><span><strong>Personalized insights</strong><small>See data-led financial observations on your dashboard.</small></span><Toggle checked={draftPreferences.insights} onChange={() => toggle('insights')} /></div><div className="preference-row"><span><strong>Budget reminders</strong><small>Get a nudge when you approach a category limit.</small></span><Toggle checked={draftPreferences.reminders} onChange={() => toggle('reminders')} /></div><div className="preference-row"><span><strong>Weekly email digest</strong><small>A summary of your spending and savings each week.</small></span><Toggle checked={draftPreferences.weeklyDigest} onChange={() => toggle('weeklyDigest')} /></div><div className="settings-save"><button className="button button-primary" onClick={() => { setPreferences(draftPreferences); setSaved(true); window.setTimeout(() => setSaved(false), 2200) }}>{saved ? <><Check size={15} /> Preferences saved</> : 'Save preferences'}</button></div></Card>
    <Card className="settings-card data-settings"><SectionTitle title="Your demo data" detail="This prototype stores its example data in this browser only." /><div className="data-setting-row"><div><strong>Reset sample data</strong><p>Restore the original transactions, budgets, goals, and advisor chat.</p></div><button className="button button-danger" onClick={() => { if (window.confirm('Reset all FinWise demo data to the original sample? Your current changes will be lost.')) resetDemo() }}><Trash2 size={15} /> Reset data</button></div><div className="privacy-note"><Shield size={15} /><span>No bank accounts are connected. This prototype does not send your data to a server.</span></div></Card>
  </>
}

function Toggle({ checked, onChange }) {
  return <button role="switch" aria-checked={checked} className={`toggle ${checked ? 'toggle-on' : ''}`} onClick={onChange}><span /></button>
}

export default App
