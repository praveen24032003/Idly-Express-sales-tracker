import { useState, useEffect } from 'react';
import {
    Menu, X, LayoutDashboard, Calendar, History, TrendingUp,
    Plus, Trash2, ArrowUpRight, ArrowDownRight, Download, Moon, Sun, ArrowUp, Utensils
} from 'lucide-react';

// --- DATA MOCK / UTILS ---
const ITEMS = [
    { id: 'idly', name: 'Idly', defaultRate: 3.5 },
    { id: 'sandhagai', name: 'Sandhagai', defaultRate: 30 },
    { id: 'idiyappam', name: 'Idiyappam', defaultRate: 6 },
];

const loadData = () => {
    const saved = localStorage.getItem('idly_express_data');
    return saved ? JSON.parse(saved) : [];
};

const saveData = (data) => {
    localStorage.setItem('idly_express_data', JSON.stringify(data));
};

const formatDate = (dateString) => {
    if (!dateString) return '';
    const part = dateString.split('-');
    if (part.length !== 3) return dateString;
    return `${part[2]}/${part[1]}/${part[0]}`;
};

// --- COMPONENTS ---

const Card = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => (
    <div className="glass-card flex flex-col justify-between animate-fade-in h-40">
        <div className="flex justify-between items-start mb-4">
            <span className="text-muted text-sm font-bold uppercase tracking-wider">{title}</span>
            <div className={`p-3 rounded-full bg-white/5 text-${color}-400 shadow-lg`}>
                {Icon && <Icon size={24} />}
            </div>
        </div>
        <div>
            <div className="text-4xl font-bold mb-2 tracking-tight">{value}</div>
            {trend && (
                <div className={`flex items-center text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-400'}`}>
                    {trend === 'up' ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    <span className="ml-1">{trendValue}</span>
                </div>
            )}
        </div>
    </div>
);

const Button = ({ children, variant = 'primary', onClick, className = '' }) => (
    <button
        onClick={onClick}
        className={`glass-btn ${variant === 'danger' ? 'danger' : variant === 'secondary' ? 'secondary' : ''} ${className}`}
    >
        {children}
    </button>
);

const ScrollToTop = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            if (window.pageYOffset > 300) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };
        window.addEventListener('scroll', toggleVisibility);
        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <button
            onClick={scrollToTop}
            className={`scroll-to-top ${isVisible ? 'visible' : ''}`}
            aria-label="Scroll to top"
        >
            <ArrowUp size={24} />
        </button>
    );
};

// --- PAGES ---

// 1. DASHBOARD
const Dashboard = ({ data }) => {
    const totalSales = data.reduce((acc, curr) => acc + (curr.total || 0), 0);
    const totalQty = data.reduce((acc, curr) => acc + (parseInt(curr.morningQty || 0) + parseInt(curr.eveningQty || 0)), 0);
    const totalEntries = data.length;

    // Calculate best month
    const monthMap = {};
    data.forEach(d => {
        const month = d.date.substring(0, 7); // YYYY-MM
        monthMap[month] = (monthMap[month] || 0) + d.total;
    });
    let bestMonth = 'N/A';
    let bestMonthVal = 0;
    Object.entries(monthMap).forEach(([m, val]) => {
        if (val > bestMonthVal) {
            bestMonthVal = val;
            bestMonth = m;
        }
    });

    return (
        <div className="animate-fade-in section-spacing">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Overview</h2>
                    <p className="text-muted">Welcome back, here's what's happening today.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <Card title="Total Sales" value={`₹${totalSales.toLocaleString()}`} icon={TrendingUp} trend="up" trendValue="All Time" />
                <Card title="Items Solid" value={totalQty.toLocaleString()} icon={Utensils} color="accent" />
                <Card title="Total Entries" value={totalEntries} icon={Calendar} />
                <Card title="Best Month" value={bestMonth} trend="up" trendValue={`₹${bestMonthVal.toLocaleString()}`} icon={History} />
            </div>

            <div className="glass-card">
                <h3 className="text-xl font-bold mb-6 px-2">Recent Activity</h3>
                <div className="overflow-x-auto">
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                        <thead>
                            <tr className="text-muted text-sm text-left border-b border-glass">
                                <th className="font-semibold uppercase tracking-wider">Date</th>
                                <th className="font-semibold uppercase tracking-wider">Item</th>
                                <th className="font-semibold uppercase tracking-wider">Qty</th>
                                <th className="font-semibold uppercase tracking-wider text-right">Sales</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.slice(-5).reverse().map((row, idx) => (
                                <tr key={idx} className="hover:bg-white/5 transition-colors duration-200">
                                    <td className="border-b border-glass text-muted">{formatDate(row.date)}</td>
                                    <td className="border-b border-glass font-medium text-primary">{row.itemName}</td>
                                    <td className="border-b border-glass">{parseInt(row.morningQty) + parseInt(row.eveningQty)}</td>
                                    <td className="border-b border-glass font-bold text-green-500 text-right">₹{row.total}</td>
                                </tr>
                            ))}
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="p-10 text-center text-muted">No sales recorded yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// 2. DAILY TRACKER
const DailyTracker = ({ data, onAdd, onDelete }) => {
    const [form, setForm] = useState({
        date: new Date().toISOString().split('T')[0],
        item: ITEMS[0].id,
        morningQty: '',
        eveningQty: '',
        rate: ITEMS[0].defaultRate
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.morningQty && !form.eveningQty) return;

        const selectedItem = ITEMS.find(i => i.id === form.item);
        // Logic: calculate based on input
        const mQty = parseInt(form.morningQty || 0);
        const eQty = parseInt(form.eveningQty || 0);
        const totalQty = mQty + eQty;
        const total = totalQty * form.rate;

        const newEntry = {
            id: Date.now(),
            ...form,
            itemName: selectedItem.name,
            total
        };

        onAdd(newEntry);
        setForm(prev => ({ ...prev, morningQty: '', eveningQty: '' }));
    };

    return (
        <div className="animate-fade-in section-spacing">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold">Daily Sales Entry</h2>
            </div>

            {/* Entry Form */}
            <div className="glass-card mb-10">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-end">

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-muted">Date</label>
                        <input
                            type="date"
                            className="glass-input"
                            value={form.date}
                            onChange={e => setForm({ ...form, date: e.target.value })}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-2 lg:col-span-2">
                        <label className="text-sm font-semibold text-muted">Item</label>
                        <select
                            className="glass-input"
                            value={form.item}
                            onChange={e => {
                                const item = ITEMS.find(i => i.id === e.target.value);
                                setForm({ ...form, item: e.target.value, rate: item.defaultRate });
                            }}
                        >
                            {ITEMS.map(i => <option key={i.id} value={i.id} className="text-black">{i.name}</option>)}
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-muted">Morn Qty</label>
                        <input
                            type="number"
                            className="glass-input"
                            placeholder="0"
                            value={form.morningQty}
                            onChange={e => setForm({ ...form, morningQty: e.target.value })}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-muted">Eve Qty</label>
                        <input
                            type="number"
                            className="glass-input"
                            placeholder="0"
                            value={form.eveningQty}
                            onChange={e => setForm({ ...form, eveningQty: e.target.value })}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-muted">Rate (₹)</label>
                        <input
                            type="number"
                            className="glass-input"
                            value={form.rate}
                            onChange={e => setForm({ ...form, rate: e.target.value })}
                        />
                    </div>

                    <div className="lg:col-span-6 mt-4">
                        <Button className="w-full justify-center py-4 text-lg">
                            <Plus size={22} /> Add Entry
                        </Button>
                    </div>
                </form>
            </div>

            {/* Table */}
            <h3 className="text-xl font-bold mb-6 px-2">Recent Entries</h3>
            <div className="glass-card p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                        <thead>
                            <tr className="bg-white/5 text-muted text-sm text-left">
                                <th className="p-5 font-semibold uppercase">Date</th>
                                <th className="p-5 font-semibold uppercase">Item</th>
                                <th className="p-5 font-semibold text-center uppercase">Morning</th>
                                <th className="p-5 font-semibold text-center uppercase">Evening</th>
                                <th className="p-5 font-semibold text-right uppercase">Total (₹)</th>
                                <th className="p-5 font-semibold text-center uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.slice().reverse().map((row) => (
                                <tr key={row.id} className="border-b border-glass hover:bg-white/5 transition-colors group">
                                    <td className="p-5 border-b border-glass">{formatDate(row.date)}</td>
                                    <td className="p-5 border-b border-glass font-medium text-accent">{row.itemName}</td>
                                    <td className="p-5 border-b border-glass text-center">{row.morningQty || '-'}</td>
                                    <td className="p-5 border-b border-glass text-center">{row.eveningQty || '-'}</td>
                                    <td className="p-5 border-b border-glass text-right font-bold text-green-400">₹{row.total}</td>
                                    <td className="p-5 border-b border-glass text-center">
                                        <button
                                            onClick={() => onDelete(row.id)}
                                            className="p-3 hover:bg-red-500/20 text-red-400 rounded-xl transition-colors"
                                            title="Delete Entry"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="p-12 text-center text-muted text-lg">No entries yet. Start adding more delicious sales!</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// 3. MONTHLY TRACKER
const MonthlyTracker = ({ data }) => {
    const months = {};
    data.forEach(d => {
        const m = d.date.substring(0, 7);
        const dateObj = new Date(d.date);
        const monthName = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });

        if (!months[m]) months[m] = { name: monthName, total: 0, count: 0, items: 0 };
        months[m].total += d.total;
        months[m].count += 1;
        months[m].items += (parseInt(d.morningQty || 0) + parseInt(d.eveningQty || 0));
    });

    return (
        <div className="animate-fade-in section-spacing">
            <h2 className="text-3xl font-bold mb-8">Monthly Reports</h2>
            <div className="grid gap-6" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
                {Object.entries(months).sort().reverse().map(([key, stats]) => (
                    <div key={key} className="glass-card flex flex-col justify-between h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-accent">{stats.name}</h3>
                            <div className="p-2 bg-white/10 rounded-lg">
                                <Calendar size={20} className="text-muted" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-glass">
                                <span className="text-muted font-medium">Total Sales</span>
                                <span className="text-xl font-bold text-green-400">₹{stats.total.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-muted">Items Sold</span>
                                <span className="font-semibold">{stats.items.toLocaleString()} ps</span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-muted">Avg. Order</span>
                                <span className="font-semibold">₹{Math.round(stats.total / (stats.count || 1))}</span>
                            </div>
                            <div className="flex justify-between items-center px-2">
                                <span className="text-muted">Entries</span>
                                <span className="font-semibold">{stats.count}</span>
                            </div>
                        </div>
                    </div>
                ))}
                {Object.keys(months).length === 0 && (
                    <div className="text-muted text-center py-10 w-full col-span-full">No monthly data available.</div>
                )}
            </div>
        </div>
    );
};

// --- MAIN APP SHELL ---

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [data, setData] = useState([]);
    const [isDarkMode, setIsDarkMode] = useState(true);

    useEffect(() => {
        setData(loadData());
        // Theme Init
        document.body.className = 'dark-mode';
    }, []);

    const toggleTheme = () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        document.body.className = newMode ? 'dark-mode' : 'light-mode';
    };

    const handleAddEntry = (entry) => {
        const updated = [...data, entry];
        setData(updated);
        saveData(updated);
    };

    const handleDeleteEntry = (id) => {
        if (confirm('Are you sure you want to delete this entry?')) {
            const updated = data.filter(d => d.id !== id);
            setData(updated);
            saveData(updated);
        }
    };

    const handleExport = () => {
        const csvContent = "data:text/csv;charset=utf-8,"
            + "Date,Item,Morning Qty,Evening Qty,Rate,Total\n"
            + data.map(e => `${formatDate(e.date)},${e.itemName},${e.morningQty},${e.eveningQty},${e.rate},${e.total}`).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `idly_express_sales_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
    };

    return (
        <div className={`min-h-screen pb-20 transition-all duration-300 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>

            {/* Sticky Header */}
            <header className="glass-panel sticky top-0 z-50 px-6 py-4 mb-8">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <img
                            src="/Idly Express.png"
                            alt="Idly Express Logo"
                            className="logo-img"
                        />
                        <div>
                            <h1 className="text-xl font-bold tracking-tight leading-none hidden md:block">Idly Express</h1>
                            <p className="text-xs text-green-500 font-bold uppercase tracking-widest mt-1 hidden md:block">Sales Tracker</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="secondary" onClick={handleExport} className="hidden md:inline-flex py-2 px-5 text-sm mr-2">
                            <Download size={18} /> Export
                        </Button>
                        <label className="theme-switch">
                            <input type="checkbox" checked={!isDarkMode} onChange={toggleTheme} />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 md:px-8 container-padding">

                {/* Navigation Tabs */}
                <div className="flex justify-center md:justify-start gap-8 overflow-x-auto pb-4 mb-12 no-scrollbar">
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                        { id: 'daily', label: 'Daily Sales', icon: Plus },
                        { id: 'monthly', label: 'Reports', icon: Calendar },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`nav-link flex items-center gap-3 whitespace-nowrap ${activeTab === tab.id ? 'active' : ''}`}
                        >
                            <tab.icon size={20} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[600px] animate-fade-in">
                    {activeTab === 'dashboard' && <Dashboard data={data} />}
                    {activeTab === 'daily' && <DailyTracker data={data} onAdd={handleAddEntry} onDelete={handleDeleteEntry} />}
                    {activeTab === 'monthly' && <MonthlyTracker data={data} />}
                </div>

            </main>

            {/* Footer Info */}
            <footer className="text-center text-muted text-sm py-10">
                <p>© {new Date().getFullYear()} Idly Express. Built for speed.</p>
            </footer>

            <ScrollToTop />
        </div>
    );
};

export default App;
