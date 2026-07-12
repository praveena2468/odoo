import { useState } from 'react';
import { Plus, Edit2, Trash2, Truck } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { vehicles as initialVehicles, drivers } from '../data/mockData';

const VEHICLE_TYPES = ['Bus', 'Truck', 'Van', 'SUV', 'Car'];
const FUEL_TYPES = ['Diesel', 'Petrol', 'CNG', 'Electric'];
const STATUS_OPTS = ['Active', 'In Transit', 'Maintenance', 'Inactive'];

const emptyForm = {
  id: '', plate: '', type: 'Bus', make: '', model: '', year: new Date().getFullYear(),
  capacity: '', status: 'Active', fuel: 'Diesel', mileage: '', driver: ''
};

export default function Vehicles() {
  const [data, setData] = useState(initialVehicles);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? data : data.filter(v => v.status === filter);

  const openAdd = () => {
    setForm({ ...emptyForm, id: `V${String(data.length + 1).padStart(3, '0')}` });
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setForm({ ...v });
    setEditId(v.id);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editId) {
      setData(prev => prev.map(v => v.id === editId ? { ...form } : v));
    } else {
      setData(prev => [...prev, { ...form }]);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    setData(prev => prev.filter(v => v.id !== deleteModal));
    setDeleteModal(null);
  };

  const getDriverName = (driverId) => {
    const d = drivers.find(dr => dr.id === driverId);
    return d ? d.name : '—';
  };

  const columns = [
    { key: 'id', label: 'ID', accessor: 'id', render: r => <span className="font-mono text-xs text-gray-500">{r.id}</span> },
    { key: 'plate', label: 'Plate No.', accessor: 'plate', render: r => (
      <span className="font-semibold text-gray-800 font-mono text-sm">{r.plate}</span>
    )},
    { key: 'type', label: 'Type', accessor: 'type', render: r => (
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-sky-50 rounded-lg flex items-center justify-center">
          <Truck className="w-3.5 h-3.5 text-sky-500" />
        </div>
        <span className="text-sm text-gray-700">{r.type}</span>
      </div>
    )},
    { key: 'make', label: 'Make / Model', accessor: 'make', render: r => (
      <div>
        <p className="text-sm font-medium text-gray-800">{r.make}</p>
        <p className="text-xs text-gray-400">{r.model} · {r.year}</p>
      </div>
    )},
    { key: 'capacity', label: 'Capacity', accessor: 'capacity', render: r => <span>{r.capacity} seats</span> },
    { key: 'fuel', label: 'Fuel', accessor: 'fuel' },
    { key: 'mileage', label: 'Mileage', accessor: 'mileage', render: r => <span>{r.mileage?.toLocaleString()} km</span> },
    { key: 'driver', label: 'Driver', accessor: 'driver', render: r => <span className="text-gray-600">{getDriverName(r.driver)}</span> },
    { key: 'status', label: 'Status', accessor: 'status', render: r => <Badge status={r.status} /> },
    { key: 'actions', label: 'Actions', sortable: false, render: r => (
      <div className="flex items-center gap-1">
        <button
          onClick={() => openEdit(r)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
          title="Edit"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setDeleteModal(r.id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <h2 className="page-title">Fleet Vehicles</h2>
          <p className="page-subtitle">{data.length} vehicles registered</p>
        </div>
        <button id="add-vehicle-btn" onClick={openAdd} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Add Vehicle
        </button>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Active', 'In Transit', 'Maintenance', 'Inactive'].map(s => (
          <button
            key={s}
            id={`filter-${s.toLowerCase().replace(' ', '-')}`}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === s
                ? 'bg-sky-500 text-white shadow-glow-sky'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-sky-300'
            }`}
          >
            {s} {s === 'All' ? `(${data.length})` : `(${data.filter(v => v.status === s).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable id="vehicles-table" columns={columns} data={filtered} pageSize={6} />

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Vehicle' : 'Add New Vehicle'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Vehicle ID</label>
            <input className="input-field bg-gray-50" value={form.id} disabled />
          </div>
          <div>
            <label className="label">Plate Number *</label>
            <input className="input-field" value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value }))} required placeholder="MH-12-AB-1234" />
          </div>
          <div>
            <label className="label">Type *</label>
            <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {VEHICLE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Fuel Type</label>
            <select className="input-field" value={form.fuel} onChange={e => setForm(f => ({ ...f, fuel: e.target.value }))}>
              {FUEL_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Make *</label>
            <input className="input-field" value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} required placeholder="Tata Motors" />
          </div>
          <div>
            <label className="label">Model *</label>
            <input className="input-field" value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} required placeholder="Starbus Ultra" />
          </div>
          <div>
            <label className="label">Year</label>
            <input type="number" className="input-field" value={form.year} onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))} min="2000" max="2030" />
          </div>
          <div>
            <label className="label">Capacity (seats)</label>
            <input type="number" className="input-field" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: parseInt(e.target.value) }))} min="1" />
          </div>
          <div>
            <label className="label">Current Mileage (km)</label>
            <input type="number" className="input-field" value={form.mileage} onChange={e => setForm(f => ({ ...f, mileage: parseInt(e.target.value) }))} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_OPTS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button id="save-vehicle-btn" type="submit" className="btn-primary">{editId ? 'Save Changes' : 'Add Vehicle'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteModal} onClose={() => setDeleteModal(null)} title="Delete Vehicle" size="sm">
        <p className="text-gray-600 text-sm mb-6">Are you sure you want to remove vehicle <strong>{deleteModal}</strong>? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
          <button id="confirm-delete-btn" onClick={handleDelete} className="btn-danger">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
