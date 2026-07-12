import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Download, TrendingUp, Truck, Users, MapPin, Fuel } from 'lucide-react';
import {
  monthlyTrips, vehicles, drivers, trips, fuelLogs,
  dashboardStats, fuelConsumptionByVehicle, vehicleStatusSummary
} from '../data/mockData';

const PIE_COLORS = ['#10B981', '#0ea5e9', '#F59E0B', '#6b7280'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {p.value > 1000 ? `₹${p.value.toLocaleString()}` : p.value}</p>
      ))}
    </div>
  );
};

const ReportSection = ({ id, title, subtitle, icon: Icon, iconColor, children, onDownload }) => (
  <div id={id} className="card">
    <div className="flex items-center justify-between p-6 border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconColor}`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
          <p className="text-xs text-gray-400">{subtitle}</p>
        </div>
      </div>
      <button
        onClick={onDownload}
        className="flex items-center gap-1.5 text-xs text-sky-600 font-semibold hover:text-sky-700 transition-colors px-3 py-1.5 bg-sky-50 rounded-lg hover:bg-sky-100"
      >
        <Download className="w-3.5 h-3.5" />
        Export CSV
      </button>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const exportCSV = (filename, headers, rows) => {
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export default function Reports() {
  const completedTrips = trips.filter(t => t.status === 'Completed');
  const totalTripCost = completedTrips.reduce((s, t) => s + (t.cost || 0), 0);
  const totalDistance = completedTrips.reduce((s, t) => s + (t.distance || 0), 0);
  const totalFuelCost = fuelLogs.reduce((s, f) => s + f.total, 0);
  const totalFuelLiters = fuelLogs.reduce((s, f) => s + f.liters, 0);

  const fuelByType = fuelLogs.reduce((acc, f) => {
    acc[f.type] = (acc[f.type] || 0) + f.liters;
    return acc;
  }, {});
  const fuelTypeData = Object.entries(fuelByType).map(([type, liters]) => ({ type, liters }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="page-title">Reports & Analytics</h2>
          <p className="page-subtitle">Business performance and operational insights</p>
        </div>
      </div>

      {/* Top-level KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Vehicles', value: `${dashboardStats.activeVehicles}/${dashboardStats.totalVehicles}`, icon: Truck, color: 'bg-sky-100 text-sky-600' },
          { label: 'Drivers On Duty', value: `${dashboardStats.onDutyDrivers}/${dashboardStats.totalDrivers}`, icon: Users, color: 'bg-violet-100 text-violet-600' },
          { label: 'Trips Completed', value: completedTrips.length, icon: MapPin, color: 'bg-emerald-100 text-emerald-600' },
          { label: 'Total Distance', value: `${totalDistance.toLocaleString()} km`, icon: TrendingUp, color: 'bg-amber-100 text-amber-600' },
        ].map((item, i) => (
          <div key={i} className="card p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.color}`}>
              <item.icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="text-xl font-bold text-gray-900">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Monthly Performance Report */}
      <ReportSection
        id="monthly-report"
        title="Monthly Performance"
        subtitle="Trips and revenue over the past 7 months"
        icon={TrendingUp}
        iconColor="bg-sky-100 text-sky-600"
        onDownload={() => exportCSV(
          'monthly_performance.csv',
          ['Month', 'Trips', 'Revenue (INR)'],
          monthlyTrips.map(r => [r.month, r.trips, r.revenue])
        )}
      >
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={monthlyTrips}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Line type="monotone" dataKey="trips" name="Trips" stroke="#0ea5e9" strokeWidth={2.5} dot={{ fill: '#0ea5e9', r: 4 }} />
            <Line type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#10B981" strokeWidth={2.5} dot={{ fill: '#10B981', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>

        {/* Monthly summary table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Month</th>
                <th className="table-header">Trips</th>
                <th className="table-header">Revenue</th>
                <th className="table-header">Avg per Trip</th>
              </tr>
            </thead>
            <tbody>
              {monthlyTrips.map(r => (
                <tr key={r.month} className="table-row">
                  <td className="table-cell font-medium">{r.month} 2026</td>
                  <td className="table-cell">{r.trips}</td>
                  <td className="table-cell font-semibold text-emerald-700">₹{r.revenue.toLocaleString()}</td>
                  <td className="table-cell text-gray-500">₹{Math.round(r.revenue / r.trips).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportSection>

      {/* Vehicle & Fleet Report */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <ReportSection
          id="fleet-report"
          title="Fleet Status Report"
          subtitle="Vehicle distribution by status"
          icon={Truck}
          iconColor="bg-violet-100 text-violet-600"
          onDownload={() => exportCSV(
            'fleet_status.csv',
            ['Status', 'Count'],
            vehicleStatusSummary.map(r => [r.status, r.count])
          )}
        >
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={vehicleStatusSummary} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                {vehicleStatusSummary.map((e, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </ReportSection>

        <ReportSection
          id="fuel-type-report"
          title="Fuel Type Breakdown"
          subtitle="Consumption split by fuel type"
          icon={Fuel}
          iconColor="bg-amber-100 text-amber-600"
          onDownload={() => exportCSV(
            'fuel_types.csv',
            ['Fuel Type', 'Liters'],
            fuelTypeData.map(r => [r.type, r.liters])
          )}
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={fuelTypeData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="liters" name="Liters" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ReportSection>
      </div>

      {/* Financial Summary */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-gray-900">Financial Summary</h3>
          <button
            onClick={() => exportCSV(
              'financial_summary.csv',
              ['Category', 'Amount (INR)'],
              [
                ['Total Revenue', dashboardStats.totalRevenue],
                ['Total Fuel Cost', totalFuelCost],
                ['Net (Revenue - Fuel)', dashboardStats.totalRevenue - totalFuelCost],
              ]
            )}
            className="flex items-center gap-1.5 text-xs text-sky-600 font-semibold hover:text-sky-700 px-3 py-1.5 bg-sky-50 rounded-lg hover:bg-sky-100 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Revenue (July)', value: `₹${dashboardStats.totalRevenue.toLocaleString()}`, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-100' },
            { label: 'Total Fuel Cost', value: `₹${totalFuelCost.toLocaleString()}`, color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100' },
            { label: 'Net Revenue', value: `₹${(dashboardStats.totalRevenue - totalFuelCost).toLocaleString()}`, color: 'text-sky-700', bg: 'bg-sky-50 border-sky-100' },
          ].map((item, i) => (
            <div key={i} className={`p-5 rounded-xl border ${item.bg}`}>
              <p className="text-xs text-gray-500 mb-1">{item.label}</p>
              <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Vehicle</th>
                <th className="table-header">Type</th>
                <th className="table-header">Fuel Liters</th>
                <th className="table-header">Fuel Cost</th>
              </tr>
            </thead>
            <tbody>
              {fuelConsumptionByVehicle.map(r => (
                <tr key={r.vehicle} className="table-row">
                  <td className="table-cell font-mono text-xs">{r.vehicle}</td>
                  <td className="table-cell">{vehicles.find(v => v.id === r.vehicle)?.type ?? '—'}</td>
                  <td className="table-cell">{r.liters} L</td>
                  <td className="table-cell font-semibold text-gray-700">₹{r.cost.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
