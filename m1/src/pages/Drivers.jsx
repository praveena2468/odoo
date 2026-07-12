import { useState } from 'react';
import { Plus, Edit2, Trash2, Star, Phone, Mail, AlertTriangle } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { drivers as initialDrivers, vehicles } from '../data/mockData';

const STATUS_OPTS = ['On Duty', 'Off Duty', 'Leave'];

const emptyForm = {
  id: '', name: '', phone: '', email: '', license: '', licenseExpiry: '',
  experience: 1, status: 'Off Duty', vehicle: '', rating: 4.5
};

const isExpiringWithin30Days = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = (d - now) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 30;
};

const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : 'D';

const AVATAR_COLORS = [
  'from-sky-400 to-sky-600',
  'from-violet-400 to-violet-600',
  'from-emerald-400 to-emerald-600',
  'from-amber-400 to-amber-600',
  'from-rose-400 to-rose-600',
  'from-indigo-400 to-indigo-600',
  'from-teal-400 to-teal-600',
  'from-orange-400 to-orange-600',
];

export default function Drivers() {
  const [data, setData] = useState(initialDrivers);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? data : data.filter(d => d.status === filter);

  const openAdd = () => {
    setForm({ ...emptyForm, id: `D${String(data.length + 1).padStart(3, '0')}` });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (d) => {
    setForm({ ...d });
    setEditId(d.id);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editId) {
      setData(prev => prev.map(d => d.id === editId ? { ...form } : d));
    } else {
      setData(prev => [...prev, { ...form, trips: 0, joinDate: new Date().toISOString().split('T')[0] }]);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== deleteModal));
    setDeleteModal(null);
  };

  const getVehiclePlate = (vehicleId) => {
    const v = vehicles.find(veh => veh.id === vehicleId);
    return v ? v.plate : '—';
  };

  const columns = [
    { key: 'driver', label: 'Driver', accessor: 'name', render: (r, i) => (
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 bg-gradient-to-br ${AVATAR_COLORS[data.indexOf(r) % AVATAR_COLORS.length]} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
          {getInitials(r.name)}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800">{r.name}</p>
          <p className="text-xs text-gray-400">{r.id} · {r.experience}y exp</p>
        </div>
      </div>
    )},
    { key: 'contact', label: 'Contact', accessor: 'phone', render: r => (
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-gray-600">
          <Phone className="w-3 h-3 text-gray-400" />
          {r.phone}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Mail className="w-3 h-3" />
          {r.email}
        </div>
      </div>
    )},
    { key: 'license', label: 'License', accessor: 'license', render: r => (
      <div>
        <p className="text-xs font-mono text-gray-700">{r.license}</p>
        <div className="flex items-center gap-1 mt-0.5">
          {isExpiringWithin30Days(r.licenseExpiry) && (
            <AlertTriangle className="w-3 h-3 text-amber-500" />
          )}
          <p className={`text-xs ${isExpiringWithin30Days(r.licenseExpiry) ? 'text-amber-600 font-semibold' : 'text-gray-400'}`}>
            Exp: {r.licenseExpiry}
          </p>
        </div>
      </div>
    )},
    { key: 'vehicle', label: 'Vehicle', accessor: 'vehicle', render: r => (
      <span className="font-mono text-xs text-gray-600">{getVehiclePlate(r.vehicle)}</span>
    )},
    { key: 'trips', label: 'Trips', accessor: 'trips', render: r => (
      <span className="font-bold text-gray-800">{r.trips}</span>
    )},
    { key: 'rating', label: 'Rating', accessor: 'rating', render: r => (
      <div className="flex items-center gap-1">
        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
        <span className="text-sm font-semibold text-gray-800">{r.rating}</span>
      </div>
    )},
    { key: 'status', label: 'Status', accessor: 'status', render: r => <Badge status={r.status} /> },
    { key: 'actions', label: 'Actions', sortable: false, render: r => (
      <div className="flex items-center gap-1">
        <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors">
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => setDeleteModal(r.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    )},
  ];

  const expiringCount = data.filter(d => isExpiringWithin30Days(d.licenseExpiry)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="page-title">Drivers</h2>
          <p className="page-subtitle">{data.length} drivers registered</p>
        </div>
        <button id="add-driver-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Add Driver
        </button>
      </div>

      {/* License expiry alert */}
      {expiringCount > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <p className="text-sm font-medium">
            <strong>{expiringCount} driver{expiringCount > 1 ? 's' : ''}</strong> have licenses expiring within 30 days. Please renew promptly.
          </p>
        </div>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {['All', 'On Duty', 'Off Duty', 'Leave'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === s
                ? 'bg-sky-500 text-white shadow-glow-sky'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-sky-300'
            }`}
          >
            {s} {s === 'All' ? `(${data.length})` : `(${data.filter(d => d.status === s).length})`}
          </button>
        ))}
      </div>

      <DataTable id="drivers-table" columns={columns} data={filtered} pageSize={6} />

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Driver' : 'Add New Driver'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Driver ID</label>
            <input className="input-field bg-gray-50" value={form.id} disabled />
          </div>
          <div>
            <label className="label">Full Name *</label>
            <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Rajesh Kumar" />
          </div>
          <div>
            <label className="label">Phone *</label>
            <input className="input-field" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required placeholder="+91 98765 43210" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="driver@email.com" />
          </div>
          <div>
            <label className="label">License Number *</label>
            <input className="input-field" value={form.license} onChange={e => setForm(f => ({ ...f, license: e.target.value }))} required placeholder="MH-2020-0123456" />
          </div>
          <div>
            <label className="label">License Expiry</label>
            <input type="date" className="input-field" value={form.licenseExpiry} onChange={e => setForm(f => ({ ...f, licenseExpiry: e.target.value }))} />
          </div>
          <div>
            <label className="label">Experience (years)</label>
            <input type="number" className="input-field" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: parseInt(e.target.value) }))} min="0" max="50" />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Add Driver'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Remove Driver" size="sm">
        <p className="text-gray-600 text-sm mb-6">Remove driver <strong>{data.find(d => d.id === deleteModal)?.name}</strong>? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-danger">Remove</button>
        </div>
      </Modal>
    </div>
  );
}
