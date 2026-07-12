import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Truck, Users, MapPin, Fuel, Wrench, TrendingUp,
  Clock, CheckCircle2, AlertTriangle
} from 'lucide-react';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import {
  dashboardStats, monthlyTrips, fuelConsumptionByVehicle,
  vehicleStatusSummary, trips, getDriverById, getVehicleById
} from '../data/mockData';

const PIE_COLORS = ['#10B981', '#0ea5e9', '#F59E0B', '#6b7280'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' && p.value > 1000 ? `₹${p.value.toLocaleString()}` : p.value}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const recentTrips = trips.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          id="stat-vehicles"
          title="Total Vehicles"
          value={dashboardStats.totalVehicles}
          subtitle={`${dashboardStats.activeVehicles} active right now`}
          icon={Truck}
          iconColor="bg-sky-100 text-sky-600"
          trend="up"
          trendValue="+1 this month"
        />
        <StatCard
          id="stat-drivers"
          title="Total Drivers"
          value={dashboardStats.totalDrivers}
          subtitle={`${dashboardStats.onDutyDrivers} on duty today`}
          icon={Users}
          iconColor="bg-violet-100 text-violet-600"
          trend="up"
          trendValue="+2 this month"
        />
        <StatCard
          id="stat-trips"
          title="Trips This Month"
          value={dashboardStats.tripsThisMonth}
          subtitle={`${dashboardStats.tripsToday} trips today`}
          icon={MapPin}
          iconColor="bg-emerald-100 text-emerald-600"
          trend="up"
          trendValue="+3% vs June"
        />
        <StatCard
          id="stat-revenue"
          title="Monthly Revenue"
          value={`₹${(dashboardStats.totalRevenue / 1000).toFixed(0)}K`}
          subtitle={`₹${(dashboardStats.fuelCostThisMonth / 1000).toFixed(0)}K fuel cost`}
          icon={TrendingUp}
          iconColor="bg-amber-100 text-amber-600"
          trend="up"
          trendValue="+7.4% vs June"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Trips & Revenue Area Chart */}
        <div className="xl:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900">Trips & Revenue</h3>
              <p className="text-xs text-gray-400 mt-0.5">Monthly performance overview</p>
            </div>
            <span className="text-xs bg-sky-50 text-sky-600 font-semibold px-2.5 py-1 rounded-full">2026</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyTrips}>
              <defs>
                <linearGradient id="tripsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="trips" name="Trips" stroke="#0ea5e9" strokeWidth={2.5} fill="url(#tripsGrad)" dot={false} />
              <Area type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#10B981" strokeWidth={2.5} fill="url(#revGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Vehicle Status Pie */}
        <div className="card p-6">
          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-900">Fleet Status</h3>
            <p className="text-xs text-gray-400 mt-0.5">Current vehicle distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={vehicleStatusSummary}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={75}
                paddingAngle={3}
              >
                {vehicleStatusSummary.map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip formatter={(val, name) => [val, name]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {vehicleStatusSummary.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-gray-600">{item.status}</span>
                </div>
                <span className="font-semibold text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fuel Bar Chart + Quick Stats */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Fuel consumption */}
        <div className="xl:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-gray-900">Fuel Consumption</h3>
              <p className="text-xs text-gray-400 mt-0.5">Liters consumed by vehicle</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={fuelConsumptionByVehicle} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="vehicle" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="liters" name="Liters" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick stats */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed Trips</p>
                <p className="text-xl font-bold text-gray-900">6 today</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Wrench className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Maintenance</p>
                <p className="text-xl font-bold text-gray-900">{dashboardStats.maintenancePending} vehicles</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <Fuel className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Fuel Cost This Month</p>
                <p className="text-xl font-bold text-gray-900">₹{(dashboardStats.fuelCostThisMonth / 1000).toFixed(1)}K</p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Upcoming Service</p>
                <p className="text-xl font-bold text-gray-900">{dashboardStats.upcomingMaintenance} this week</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Trips Table */}
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900">Recent Trips</h3>
            <p className="text-xs text-gray-400 mt-0.5">Latest trip activity</p>
          </div>
          <a href="/trips" className="text-sm text-sky-600 font-semibold hover:text-sky-700 transition-colors">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="table-header">Trip ID</th>
                <th className="table-header">Route</th>
                <th className="table-header">Driver</th>
                <th className="table-header">Vehicle</th>
                <th className="table-header">Date</th>
                <th className="table-header">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTrips.map(trip => {
                const driver = getDriverById(trip.driver);
                const vehicle = getVehicleById(trip.vehicle);
                return (
                  <tr key={trip.id} className="table-row">
                    <td className="table-cell font-mono text-xs text-gray-500">{trip.id}</td>
                    <td className="table-cell">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-800 text-xs">{trip.origin}</span>
                        <span className="text-gray-400 text-xs">→ {trip.destination}</span>
                      </div>
                    </td>
                    <td className="table-cell text-gray-700">{driver?.name ?? '—'}</td>
                    <td className="table-cell font-mono text-xs text-gray-500">{vehicle?.plate ?? '—'}</td>
                    <td className="table-cell text-gray-500">{trip.date}</td>
                    <td className="table-cell"><Badge status={trip.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
