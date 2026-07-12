import { useState } from 'react';
import { Plus, MapPin, Clock, Navigation } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { trips as initialTrips, getDriverById, getVehicleById, vehicles, drivers } from '../data/mockData';

const STATUS_OPTS = ['Scheduled', 'In Transit', 'Completed', 'Cancelled'];

const emptyForm = {
  id: '', vehicle: '', driver: '', origin: '', destination: '',
  date: '', departTime: '', arrivalTime: '', status: 'Scheduled', distance: '', passengers: ''
};

export default function Trips() {
  const [data, setData] = useState(initialTrips);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? data : data.filter(t => t.status === filter);

  const openAdd = () => {
    setForm({ ...emptyForm, id: `T${String(data.length + 1).padStart(3, '0')}` });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setForm({ ...t });
    setEditId(t.id);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editId) {
      setData(prev => prev.map(t => t.id === editId ? { ...form, distance: Number(form.distance), passengers: form.passengers ? Number(form.passengers) : null } : t));
    } else {
      setData(prev => [...prev, { ...form, distance: Number(form.distance), passengers: form.passengers ? Number(form.passengers) : null, fuel: null, cost: null }]);
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Trip ID', accessor: 'id', render: r => <span className="font-mono text-xs text-gray-500">{r.id}</span> },
    { key: 'route', label: 'Route', accessor: 'origin', render: r => (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
          <div className="w-2 h-2 bg-emerald-400 rounded-full flex-shrink-0" />
          {r.origin}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <div className="w-2 h-2 bg-rose-400 rounded-full flex-shrink-0" />
          {r.destination}
        </div>
      </div>
    )},
    { key: 'driver', label: 'Driver', accessor: 'driver', render: r => {
      const d = getDriverById(r.driver);
      return <span className="text-sm text-gray-700">{d?.name ?? '—'}</span>;
    }},
    { key: 'vehicle', label: 'Vehicle', accessor: 'vehicle', render: r => {
      const v = getVehicleById(r.vehicle);
      return <span className="font-mono text-xs text-gray-600">{v?.plate ?? '—'}</span>;
    }},
    { key: 'date', label: 'Date', accessor: 'date', render: r => (
      <div>
        <p className="text-sm text-gray-700">{r.date}</p>
        <p className="text-xs text-gray-400">{r.departTime}{r.arrivalTime ? ` → ${r.arrivalTime}` : ''}</p>
      </div>
    )},
    { key: 'distance', label: 'Distance', accessor: 'distance', render: r => (
      <span>{r.distance ? `${r.distance} km` : '—'}</span>
    )},
    { key: 'passengers', label: 'Passengers', accessor: 'passengers', render: r => (
      <span>{r.passengers ?? '—'}</span>
    )},
    { key: 'cost', label: 'Cost', accessor: 'cost', render: r => (
      <span className="font-semibold text-gray-800">{r.cost ? `₹${r.cost.toLocaleString()}` : '—'}</span>
    )},
    { key: 'status', label: 'Status', accessor: 'status', render: r => <Badge status={r.status} /> },
    { key: 'actions', label: '', sortable: false, render: r => (
      <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
        <Navigation className="w-3.5 h-3.5" />
      </button>
    )},
  ];

  const statusCounts = STATUS_OPTS.reduce((acc, s) => ({ ...acc, [s]: data.filter(t => t.status === s).length }), {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="page-title">Trip Management</h2>
          <p className="page-subtitle">{data.length} total trips logged</p>
        </div>
        <button id="add-trip-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Schedule Trip
        </button>
      </div>

      {/* Quick summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATUS_OPTS.map(s => {
          const colors = {
            Scheduled: 'bg-blue-50 text-blue-600 border-blue-100',
            'In Transit': 'bg-sky-50 text-sky-600 border-sky-100',
            Completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            Cancelled: 'bg-rose-50 text-rose-600 border-rose-100',
          };
          return (
            <div key={s} className={`card p-4 border ${colors[s]}`}>
              <p className="text-xs font-medium mb-1">{s}</p>
              <p className="text-2xl font-bold">{statusCounts[s]}</p>
            </div>
          );
        })}
      </div>

      {/* Filter pills */}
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

      <DataTable id="trips-table" columns={columns} data={filtered} pageSize={7} />

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Trip' : 'Schedule New Trip'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Trip ID</label>
            <input className="input-field bg-gray-50" value={form.id} disabled />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Origin *</label>
            <input className="input-field" value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} required placeholder="Mumbai Central" />
          </div>
          <div>
            <label className="label">Destination *</label>
            <input className="input-field" value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} required placeholder="Pune Station" />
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
            <label className="label">Departure Time</label>
            <input type="time" className="input-field" value={form.departTime} onChange={e => setForm(f => ({ ...f, departTime: e.target.value }))} />
          </div>
          <div>
            <label className="label">Distance (km)</label>
            <input type="number" className="input-field" value={form.distance} onChange={e => setForm(f => ({ ...f, distance: e.target.value }))} placeholder="150" />
          </div>
          <div>
            <label className="label">Passengers</label>
            <input type="number" className="input-field" value={form.passengers || ''} onChange={e => setForm(f => ({ ...f, passengers: e.target.value }))} placeholder="48" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Schedule Trip'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
