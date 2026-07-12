import { useState } from 'react';
import { Plus, Fuel } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from 'recharts';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { fuelLogs as initialLogs, getDriverById, getVehicleById, vehicles, drivers, fuelConsumptionByVehicle } from '../data/mockData';

const FUEL_TYPES = ['Diesel', 'Petrol', 'CNG', 'Electric'];

const emptyForm = {
  id: '', vehicle: '', driver: '', date: '', liters: '',
  pricePerLiter: '', total: '', odometer: '', station: '', type: 'Diesel'
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function FuelLogs() {
  const [data, setData] = useState(initialLogs);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const openAdd = () => {
    setForm({ ...emptyForm, id: `F${String(data.length + 1).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0] });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setForm({ ...r, liters: String(r.liters), pricePerLiter: String(r.pricePerLiter), total: String(r.total), odometer: String(r.odometer) });
    setEditId(r.id);
    setModalOpen(true);
  };

  const autoCalcTotal = (liters, price) => {
    const l = parseFloat(liters);
    const p = parseFloat(price);
    if (!isNaN(l) && !isNaN(p)) return (l * p).toFixed(0);
    return '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    const record = {
      ...form,
      liters: parseFloat(form.liters),
      pricePerLiter: parseFloat(form.pricePerLiter),
      total: parseFloat(form.total),
      odometer: parseInt(form.odometer)
    };
    if (editId) {
      setData(prev => prev.map(r => r.id === editId ? record : r));
    } else {
      setData(prev => [...prev, record]);
    }
    setModalOpen(false);
  };

  const totalLiters = data.reduce((sum, r) => sum + r.liters, 0);
  const totalCost = data.reduce((sum, r) => sum + r.total, 0);
  const avgPrice = totalCost / totalLiters;

  const columns = [
    { key: 'id', label: 'ID', accessor: 'id', render: r => <span className="font-mono text-xs text-gray-500">{r.id}</span> },
    { key: 'vehicle', label: 'Vehicle', accessor: 'vehicle', render: r => {
      const v = getVehicleById(r.vehicle);
      return (
        <div>
          <p className="text-sm font-semibold text-gray-800">{v?.plate ?? r.vehicle}</p>
          <p className="text-xs text-gray-400">{v?.type}</p>
        </div>
      );
    }},
    { key: 'driver', label: 'Driver', accessor: 'driver', render: r => {
      const d = getDriverById(r.driver);
      return <span className="text-sm text-gray-700">{d?.name ?? '—'}</span>;
    }},
    { key: 'date', label: 'Date', accessor: 'date' },
    { key: 'type', label: 'Fuel Type', accessor: 'type', render: r => (
      <div className="flex items-center gap-1.5">
        <Fuel className="w-3.5 h-3.5 text-sky-500" />
        <span className="text-sm">{r.type}</span>
      </div>
    )},
    { key: 'liters', label: 'Liters', accessor: 'liters', render: r => (
      <span className="font-semibold text-gray-800">{r.liters.toFixed(1)} L</span>
    )},
    { key: 'pricePerLiter', label: 'Rate (₹/L)', accessor: 'pricePerLiter', render: r => (
      <span>₹{r.pricePerLiter.toFixed(2)}</span>
    )},
    { key: 'total', label: 'Total Cost', accessor: 'total', render: r => (
      <span className="font-bold text-emerald-700">₹{r.total.toLocaleString()}</span>
    )},
    { key: 'odometer', label: 'Odometer', accessor: 'odometer', render: r => (
      <span className="text-sm text-gray-600">{r.odometer.toLocaleString()} km</span>
    )},
    { key: 'station', label: 'Station', accessor: 'station', render: r => (
      <span className="text-xs text-gray-500 max-w-[140px] block truncate" title={r.station}>{r.station}</span>
    )},
    { key: 'actions', label: '', sortable: false, render: r => (
      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
        <Fuel className="w-3.5 h-3.5" />
      </button>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="page-title">Fuel Logs</h2>
          <p className="page-subtitle">{data.length} fuel entries recorded</p>
        </div>
        <button id="add-fuel-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Log Fuel
        </button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-sky-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Fuel className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Fuel</p>
            <p className="text-2xl font-bold text-gray-900">{totalLiters.toFixed(0)} L</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-emerald-600 font-bold text-sm">₹</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Spent</p>
            <p className="text-2xl font-bold text-gray-900">₹{(totalCost / 1000).toFixed(1)}K</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-11 h-11 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-amber-600 font-bold text-sm">avg</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Avg Rate</p>
            <p className="text-2xl font-bold text-gray-900">₹{avgPrice.toFixed(2)}/L</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card p-6">
        <div className="mb-6">
          <h3 className="text-base font-bold text-gray-900">Fuel Consumption by Vehicle</h3>
          <p className="text-xs text-gray-400 mt-0.5">Liters consumed and cost breakdown</p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={fuelConsumptionByVehicle} barSize={22} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="vehicle" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }} />
            <Bar dataKey="liters" name="Liters" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            <Bar dataKey="cost" name="Cost (₹)" fill="#10B981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <DataTable id="fuel-table" columns={columns} data={data} pageSize={6} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Fuel Log' : 'Log Fuel Entry'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Entry ID</label>
            <input className="input-field bg-gray-50" value={form.id} disabled />
          </div>
          <div>
            <label className="label">Fuel Type</label>
            <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {FUEL_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Vehicle *</label>
            <select className="input-field" value={form.vehicle} onChange={e => setForm(f => ({ ...f, vehicle: e.target.value }))} required>
              <option value="">Select vehicle...</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} – {v.type}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Driver</label>
            <select className="input-field" value={form.driver} onChange={e => setForm(f => ({ ...f, driver: e.target.value }))}>
              <option value="">Select driver...</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Date *</label>
            <input type="date" className="input-field" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Liters *</label>
            <input type="number" step="0.1" className="input-field" value={form.liters}
              onChange={e => setForm(f => ({ ...f, liters: e.target.value, total: autoCalcTotal(e.target.value, f.pricePerLiter) }))}
              required placeholder="85.0" />
          </div>
          <div>
            <label className="label">Price per Liter (₹) *</label>
            <input type="number" step="0.01" className="input-field" value={form.pricePerLiter}
              onChange={e => setForm(f => ({ ...f, pricePerLiter: e.target.value, total: autoCalcTotal(f.liters, e.target.value) }))}
              required placeholder="93.45" />
          </div>
          <div>
            <label className="label">Total Amount (₹)</label>
            <input type="number" className="input-field bg-gray-50" value={form.total} onChange={e => setForm(f => ({ ...f, total: e.target.value }))} placeholder="Auto-calculated" />
          </div>
          <div>
            <label className="label">Odometer Reading (km)</label>
            <input type="number" className="input-field" value={form.odometer} onChange={e => setForm(f => ({ ...f, odometer: e.target.value }))} placeholder="84200" />
          </div>
          <div>
            <label className="label">Fuel Station</label>
            <input className="input-field" value={form.station} onChange={e => setForm(f => ({ ...f, station: e.target.value }))} placeholder="Indian Oil, Pune" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Log Fuel'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
