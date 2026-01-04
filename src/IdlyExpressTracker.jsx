import React, { useState, useMemo, useCallback } from 'react';
import {
  Download,
  TrendingUp,
  DollarSign,
  Calendar,
  Plus,
  Trash2
} from 'lucide-react';

/* -------------------- CONSTANTS -------------------- */

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];

const COLORS = {
  cream: '#FFF8E7',
  green: '#2E7D32',
  red: '#D32F2F'
};

/* -------------------- COMPONENT -------------------- */

export default function IdlyExpressTracker() {
  const [activeSheet, setActiveSheet] = useState('Dashboard');
  const [selectedMonth, setSelectedMonth] = useState('January');

  const [salesData, setSalesData] = useState([
    {
      date: '2026-01-15',
      month: 'January',
      item: 'Idly',
      morningQty: 100,
      eveningQty: 80,
      rate: 5,
      costPerUnit: 2
    }
  ]);

  const [newEntry, setNewEntry] = useState({
    date: '',
    item: 'Idly',
    morningQty: '',
    eveningQty: '',
    rate: 5,
    costPerUnit: 2
  });

  /* -------------------- HELPERS -------------------- */

  const getDaysInMonth = useCallback(
    (month) => new Date(2026, MONTHS.indexOf(month) + 1, 0).getDate(),
    []
  );

  /* -------------------- CALCULATIONS -------------------- */

  const totals = useMemo(() => {
    const rows = salesData.map(e => {
      const qty = e.morningQty + e.eveningQty;
      const sales = qty * e.rate;
      const cost = qty * e.costPerUnit;
      return { ...e, qty, sales, profit: sales - cost };
    });

    return {
      rows,
      totalSales: rows.reduce((s, r) => s + r.sales, 0),
      totalProfit: rows.reduce((s, r) => s + r.profit, 0)
    };
  }, [salesData]);

  /* -------------------- ACTIONS -------------------- */

  const addEntry = () => {
    if (!newEntry.date) return alert('Select date');
    if (+newEntry.morningQty < 100 || +newEntry.eveningQty < 100)
      return alert('Minimum quantity is 100');

    const date = new Date(newEntry.date);

    setSalesData(prev => [
      ...prev,
      {
        ...newEntry,
        month: MONTHS[date.getMonth()],
        morningQty: +newEntry.morningQty,
        eveningQty: +newEntry.eveningQty
      }
    ]);

    setNewEntry({ ...newEntry, date: '', morningQty: '', eveningQty: '' });
  };

  const deleteEntry = (i) =>
    setSalesData(prev => prev.filter((_, idx) => idx !== i));

  /* -------------------- CSV DOWNLOAD -------------------- */

  const downloadExcel = () => {
    let csv = 'Date,Item,Qty,Sales,Profit\n';
    totals.rows.forEach(r => {
      csv += `${r.date},${r.item},${r.qty},${r.sales},${r.profit}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'Idly_Express_2026.csv';
    link.click();
  };

  /* -------------------- SCREENS -------------------- */

  const Dashboard = () => (
    <div className="fade-in" style={{ display: 'grid', gap: 20, padding: 20 }}>
      <Card title="Total Sales" value={`₹${totals.totalSales}`} icon={<DollarSign />} />
      <Card title="Total Profit" value={`₹${totals.totalProfit}`} icon={<TrendingUp />} />
      <Card title="Entries" value={salesData.length} icon={<Calendar />} />
    </div>
  );

  const DailyEntry = () => (
    <div className="p-6">
      <div style={{ display: 'flex', gap: 10 }}>
        <input type="date" value={newEntry.date}
          onChange={e => setNewEntry({ ...newEntry, date: e.target.value })} />
        <input type="number" placeholder="Morning Qty"
          value={newEntry.morningQty}
          onChange={e => setNewEntry({ ...newEntry, morningQty: e.target.value })} />
        <input type="number" placeholder="Evening Qty"
          value={newEntry.eveningQty}
          onChange={e => setNewEntry({ ...newEntry, eveningQty: e.target.value })} />
        <button onClick={addEntry} style={{ background: COLORS.green, color: '#fff' }}>
          <Plus /> Add
        </button>
      </div>

      <div className="glass" style={{ padding: 20, marginTop: 20 }}>
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Item</th><th>Qty</th><th>Sales</th><th />
            </tr>
          </thead>
          <tbody>
            {totals.rows.map((r, i) => (
              <tr key={i} className="table-row fade-in">
                <td>{r.date}</td>
                <td>{r.item}</td>
                <td>{r.qty}</td>
                <td>₹{r.sales}</td>
                <td>
                  <Trash2
                    onClick={() => deleteEntry(i)}
                    style={{ color: COLORS.red, cursor: 'pointer' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div style={{ background: COLORS.cream, minHeight: '100vh' }}>
      {/* Header */}
      <header style={{ padding: 20, display: 'flex', justifyContent: 'space-between' }}>
        <h1>🍛 Idly Express – Sales Tracker 2026</h1>
        <button onClick={downloadExcel}><Download /></button>
      </header>

      {/* Tabs */}
      <nav style={{ display: 'flex', gap: 10, padding: 16 }}>
        {['Dashboard','Daily Sales Entry'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveSheet(tab)}
            className={`glass ${activeSheet === tab ? 'tab-active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </nav>

      {activeSheet === 'Dashboard' && <Dashboard />}
      {activeSheet === 'Daily Sales Entry' && <DailyEntry />}
    </div>
  );
}

/* -------------------- CARD -------------------- */

const Card = ({ title, value, icon }) => (
  <div className="glass glow" style={{ padding: 20 }}>
    {icon}
    <h3>{title}</h3>
    <p style={{ fontSize: 22, fontWeight: 700 }}>{value}</p>
  </div>
);
