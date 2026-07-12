import { useState } from 'react';
import { Plus, Wrench, AlertCircle, Calendar } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { maintenanceRecords as initialRecords, getVehicleById, vehicles } from '../data/mockData';

const SERVICE_TYPES = ['Oil Change', 'Tyre Replacement', 'Brake Service', 'Battery Replacement', 'Engine Overhaul', 'AC Service', 'Inspection', 'Body Work', 'Other'];
const STATUS_OPTS = ['Scheduled', 'In Progress', 'Completed'];

const emptyForm = {
  id: '', vehicle: '', type: 'Oil Change', description: '',
  date: '', cost: '', technician: '', nextDue: '', status: 'Scheduled', odometer: ''
};

const isDueSoon = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = (d - now) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 14;
};

export default function Maintenance() {
  const [data, setData] = useState(initialRecords);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? data : data.filter(r => r.status === filter);
  const dueSoon = data.filter(r => r.status !== 'Completed' && r.nextDue && isDueSoon(r.nextDue));

  const openAdd = () => {
    setForm({ ...emptyForm, id: `M${String(data.length + 1).padStart(3, '0')}` });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setForm({ ...r, cost: String(r.cost), odometer: String(r.odometer) });
    setEditId(r.id);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const record = { ...form, cost: Number(form.cost), odometer: Number(form.odometer) };
    if (editId) {
      setData(prev => prev.map(r => r.id === editId ? record : r));
    } else {
      setData(prev => [...prev, record]);
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'ID', accessor: 'id', render: r => <span className="font-mono text-xs text-gray-500">{r.id}</span> },
    { key: 'vehicle', label: 'Vehicle', accessor: 'vehicle', render: r => {
      const v = getVehicleById(r.vehicle);
      return (
        <div>
          <p className="text-sm font-semibold text-gray-800">{v?.plate ?? r.vehicle}</p>
          <p className="text-xs text-gray-400">{v?.make} {v?.model}</p>
        </div>
      );
    }},
    { key: 'type', label: 'Service Type', accessor: 'type', render: r => (
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-amber-50 rounded-lg flex items-center justify-center">
          <Wrench className="w-3.5 h-3.5 text-amber-500" />
        </div>
        <span className="text-sm font-medium text-gray-700">{r.type}</span>
      </div>
    )},
    { key: 'description', label: 'Description', accessor: 'description', render: r => (
      <span className="text-sm text-gray-600 max-w-xs block truncate" title={r.description}>{r.description}</span>
    )},
    { key: 'date', label: 'Service Date', accessor: 'date' },
    { key: 'cost', label: 'Cost', accessor: 'cost', render: r => (
      <span className="font-semibold text-gray-800">₹{r.cost?.toLocaleString()}</span>
    )},
    { key: 'technician', label: 'Technician', accessor: 'technician', render: r => (
      <span className="text-sm text-gray-600">{r.technician}</span>
    )},
    { key: 'nextDue', label: 'Next Due', accessor: 'nextDue', render: r => (
      <div className="flex items-center gap-1">
        {r.nextDue && isDueSoon(r.nextDue) && <AlertCircle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />}
        <span className={`text-sm ${r.nextDue && isDueSoon(r.nextDue) ? 'text-amber-600 font-semibold' : 'text-gray-600'}`}>
          {r.nextDue ?? '—'}
        </span>
      </div>
    )},
    { key: 'status', label: 'Status', accessor: 'status', render: r => <Badge status={r.status} /> },
    { key: 'actions', label: '', sortable: false, render: r => (
      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
        <Wrench className="w-3.5 h-3.5" />
      </button>
    )},
  ];

  const totalCost = data.filter(r => r.status === 'Completed').reduce((sum, r) => sum + (r.cost || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="page-title">Maintenance</h2>
          <p className="page-subtitle">{data.length} service records</p>
        </div>
        <button id="add-maintenance-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Log Service
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Total Services</p>
          <p className="text-2xl font-bold text-gray-900">{data.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">In Progress</p>
          <p className="text-2xl font-bold text-amber-600">{data.filter(r => r.status === 'In Progress').length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Scheduled</p>
          <p className="text-2xl font-bold text-blue-600">{data.filter(r => r.status === 'Scheduled').length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-500 mb-1">Total Cost</p>
          <p className="text-2xl font-bold text-gray-900">₹{(totalCost / 1000).toFixed(0)}K</p>
        </div>
      </div>

      {/* Due soon alert */}
      {dueSoon.length > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <Calendar className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Upcoming Maintenance in 14 Days</p>
            <p className="text-xs text-amber-600 mt-0.5">{dueSoon.map(r => getVehicleById(r.vehicle)?.plate ?? r.vehicle).join(', ')}</p>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...STATUS_OPTS].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === s
                ? 'bg-sky-500 text-white shadow-glow-sky'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-sky-300'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <DataTable id="maintenance-table" columns={columns} data={filtered} pageSize={6} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Service Record' : 'Log New Service'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Record ID</label>
            <input className="input-field bg-gray-50" value={form.id} disabled />
          </div>
          <div>
            <label className="label">Vehicle *</label>
            <select className="input-field" value={form.vehicle} onChange={e => setForm(f => ({ ...f, vehicle: e.target.value }))} required>
              <option value="">Select vehicle...</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} – {v.type}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Service Type *</label>
            <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {SERVICE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <input className="input-field" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the work done..." />
          </div>
          <div>
            <label className="label">Service Date *</label>
            <input type="date" className="input-field" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Next Due Date</label>
            <input type="date" className="input-field" value={form.nextDue} onChange={e => setForm(f => ({ ...f, nextDue: e.target.value }))} />
          </div>
          <div>
            <label className="label">Cost (₹)</label>
            <input type="number" className="input-field" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="5000" />
          </div>
          <div>
            <label className="label">Odometer (km)</label>
            <input type="number" className="input-field" value={form.odometer} onChange={e => setForm(f => ({ ...f, odometer: e.target.value }))} placeholder="84000" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Technician / Workshop</label>
            <input className="input-field" value={form.technician} onChange={e => setForm(f => ({ ...f, technician: e.target.value }))} placeholder="Ram Auto Works" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Log Service'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
