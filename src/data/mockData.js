// Mock data for TransitOps TMS

// ─── Vehicles ────────────────────────────────────────────────────────────────
export const vehicles = [
  { id: 'V001', plate: 'MH-12-AB-1234', type: 'Bus', make: 'Tata Motors', model: 'Starbus Ultra', year: 2021, capacity: 52, status: 'Active', mileage: 84200, lastService: '2026-05-10', nextService: '2026-08-10', fuel: 'Diesel', driver: 'D001' },
  { id: 'V002', plate: 'MH-14-CD-5678', type: 'Truck', make: 'Ashok Leyland', model: 'AVTR 1920', year: 2020, capacity: 18, status: 'In Transit', mileage: 121400, lastService: '2026-04-20', nextService: '2026-07-20', fuel: 'Diesel', driver: 'D002' },
  { id: 'V003', plate: 'DL-03-EF-9012', type: 'Van', make: 'Force Motors', model: 'Traveller 26', year: 2022, capacity: 26, status: 'Active', mileage: 42800, lastService: '2026-06-01', nextService: '2026-09-01', fuel: 'CNG', driver: 'D003' },
  { id: 'V004', plate: 'KA-09-GH-3456', type: 'Bus', make: 'Volvo', model: '9400 XL', year: 2019, capacity: 55, status: 'Maintenance', mileage: 198300, lastService: '2026-07-01', nextService: '2026-10-01', fuel: 'Diesel', driver: null },
  { id: 'V005', plate: 'GJ-18-IJ-7890', type: 'SUV', make: 'Toyota', model: 'Innova Crysta', year: 2023, capacity: 8, status: 'Active', mileage: 18900, lastService: '2026-06-15', nextService: '2026-09-15', fuel: 'Petrol', driver: 'D005' },
  { id: 'V006', plate: 'TN-07-KL-2345', type: 'Truck', make: 'Mahindra', model: 'Blazo X 35', year: 2021, capacity: 20, status: 'Inactive', mileage: 76500, lastService: '2026-03-10', nextService: '2026-06-10', fuel: 'Diesel', driver: null },
  { id: 'V007', plate: 'RJ-14-MN-6789', type: 'Bus', make: 'SML Isuzu', model: 'Samrat GS', year: 2022, capacity: 38, status: 'Active', mileage: 55100, lastService: '2026-05-28', nextService: '2026-08-28', fuel: 'Diesel', driver: 'D007' },
  { id: 'V008', plate: 'AP-28-OP-0123', type: 'Van', make: 'Maruti Suzuki', model: 'Eeco Cargo', year: 2023, capacity: 7, status: 'In Transit', mileage: 29400, lastService: '2026-06-22', nextService: '2026-09-22', fuel: 'CNG', driver: 'D008' },
];

// ─── Drivers ──────────────────────────────────────────────────────────────────
export const drivers = [
  { id: 'D001', name: 'Rajesh Kumar', phone: '+91 98765 43210', email: 'rajesh.kumar@email.com', license: 'MH-2015-0123456', licenseExpiry: '2027-03-15', experience: 9, status: 'On Duty', vehicle: 'V001', trips: 842, rating: 4.8, joinDate: '2017-06-01', avatar: null },
  { id: 'D002', name: 'Suresh Patel', phone: '+91 87654 32109', email: 'suresh.patel@email.com', license: 'GJ-2018-0654321', licenseExpiry: '2026-09-30', experience: 6, status: 'On Duty', vehicle: 'V002', trips: 621, rating: 4.6, joinDate: '2019-03-15', avatar: null },
  { id: 'D003', name: 'Meera Sharma', phone: '+91 76543 21098', email: 'meera.sharma@email.com', license: 'DL-2019-0789012', licenseExpiry: '2028-01-20', experience: 5, status: 'On Duty', vehicle: 'V003', trips: 487, rating: 4.9, joinDate: '2020-01-10', avatar: null },
  { id: 'D004', name: 'Arjun Singh', phone: '+91 65432 10987', email: 'arjun.singh@email.com', license: 'RJ-2016-0345678', licenseExpiry: '2026-07-31', experience: 8, status: 'Off Duty', vehicle: null, trips: 734, rating: 4.5, joinDate: '2018-07-22', avatar: null },
  { id: 'D005', name: 'Priya Nair', phone: '+91 54321 09876', email: 'priya.nair@email.com', license: 'KL-2020-0901234', licenseExpiry: '2027-11-08', experience: 4, status: 'On Duty', vehicle: 'V005', trips: 312, rating: 4.7, joinDate: '2021-04-05', avatar: null },
  { id: 'D006', name: 'Vikram Reddy', phone: '+91 43210 98765', email: 'vikram.reddy@email.com', license: 'AP-2017-0567890', licenseExpiry: '2026-08-15', experience: 7, status: 'Leave', vehicle: null, trips: 589, rating: 4.4, joinDate: '2018-11-30', avatar: null },
  { id: 'D007', name: 'Amit Yadav', phone: '+91 32109 87654', email: 'amit.yadav@email.com', license: 'UP-2019-0123789', licenseExpiry: '2027-05-22', experience: 5, status: 'On Duty', vehicle: 'V007', trips: 421, rating: 4.6, joinDate: '2020-08-18', avatar: null },
  { id: 'D008', name: 'Sunita Joshi', phone: '+91 21098 76543', email: 'sunita.joshi@email.com', license: 'MH-2021-0456123', licenseExpiry: '2028-03-10', experience: 3, status: 'On Duty', vehicle: 'V008', trips: 198, rating: 4.8, joinDate: '2022-02-14', avatar: null },
];

// ─── Trips ────────────────────────────────────────────────────────────────────
export const trips = [
  { id: 'T001', vehicle: 'V001', driver: 'D001', origin: 'Mumbai Central', destination: 'Pune Station', date: '2026-07-12', departTime: '06:00', arrivalTime: '09:30', distance: 149, status: 'Completed', passengers: 48, fuel: 28.4, cost: 3200 },
  { id: 'T002', vehicle: 'V002', driver: 'D002', origin: 'Ahmedabad Depot', destination: 'Surat Warehouse', date: '2026-07-12', departTime: '07:30', arrivalTime: '11:00', distance: 265, status: 'In Transit', passengers: null, fuel: 52.1, cost: 5800 },
  { id: 'T003', vehicle: 'V003', driver: 'D003', origin: 'Delhi Hub', destination: 'Gurgaon Office', date: '2026-07-12', departTime: '08:15', arrivalTime: '09:45', distance: 32, status: 'Completed', passengers: 22, fuel: 6.2, cost: 850 },
  { id: 'T004', vehicle: 'V005', driver: 'D005', origin: 'Bengaluru Airport', destination: 'Electronic City', date: '2026-07-11', departTime: '14:00', arrivalTime: '15:30', distance: 42, status: 'Completed', passengers: 6, fuel: 4.8, cost: 1200 },
  { id: 'T005', vehicle: 'V007', driver: 'D007', origin: 'Jaipur Bus Stand', destination: 'Ajmer Dargah', date: '2026-07-11', departTime: '09:00', arrivalTime: '11:30', distance: 135, status: 'Completed', passengers: 35, fuel: 24.3, cost: 2900 },
  { id: 'T006', vehicle: 'V008', driver: 'D008', origin: 'Hyderabad Center', destination: 'Secunderabad', date: '2026-07-11', departTime: '16:00', arrivalTime: '17:00', distance: 18, status: 'Completed', passengers: 5, fuel: 2.1, cost: 450 },
  { id: 'T007', vehicle: 'V001', driver: 'D001', origin: 'Pune Station', destination: 'Nashik MSRTC', date: '2026-07-13', departTime: '07:00', arrivalTime: '10:30', distance: 172, status: 'Scheduled', passengers: null, fuel: null, cost: null },
  { id: 'T008', vehicle: 'V002', driver: 'D002', origin: 'Surat Warehouse', destination: 'Mumbai Port', date: '2026-07-13', departTime: '12:00', arrivalTime: '17:00', distance: 280, status: 'Scheduled', passengers: null, fuel: null, cost: null },
  { id: 'T009', vehicle: 'V004', driver: null, origin: 'Bengaluru Depot', destination: 'Chennai Central', date: '2026-07-10', departTime: '05:00', arrivalTime: '11:00', distance: 346, status: 'Cancelled', passengers: null, fuel: null, cost: null },
  { id: 'T010', vehicle: 'V003', driver: 'D003', origin: 'Gurgaon Office', destination: 'Noida Sector 62', date: '2026-07-10', departTime: '10:00', arrivalTime: '11:30', distance: 45, status: 'Completed', passengers: 20, fuel: 7.8, cost: 1100 },
];

// ─── Maintenance ──────────────────────────────────────────────────────────────
export const maintenanceRecords = [
  { id: 'M001', vehicle: 'V001', type: 'Oil Change', description: 'Engine oil and filter replacement', date: '2026-05-10', cost: 4500, technician: 'Ram Auto Works', nextDue: '2026-08-10', status: 'Completed', odometer: 84000 },
  { id: 'M002', vehicle: 'V002', type: 'Tyre Replacement', description: 'All 6 tyres replaced with MRF ZVTS', date: '2026-04-20', cost: 42000, technician: 'Mehta Tyre Center', nextDue: '2028-04-20', status: 'Completed', odometer: 121000 },
  { id: 'M003', vehicle: 'V004', type: 'Engine Overhaul', description: 'Major engine repair and overhaul', date: '2026-07-01', cost: 95000, technician: 'Volvo Service Center', nextDue: '2027-07-01', status: 'In Progress', odometer: 198100 },
  { id: 'M004', vehicle: 'V003', type: 'Brake Service', description: 'Brake pads and disc replacement', date: '2026-06-01', cost: 8500, technician: 'Quick Fix Garage', nextDue: '2026-12-01', status: 'Completed', odometer: 42600 },
  { id: 'M005', vehicle: 'V005', type: 'AC Service', description: 'AC compressor gas refill and service', date: '2026-06-15', cost: 3200, technician: 'Cool Auto Center', nextDue: '2027-06-15', status: 'Completed', odometer: 18700 },
  { id: 'M006', vehicle: 'V001', type: 'Battery Replacement', description: 'Amaron 88Ah battery replacement', date: '2026-07-08', cost: 6800, technician: 'Ram Auto Works', nextDue: '2029-07-08', status: 'Scheduled', odometer: 84200 },
  { id: 'M007', vehicle: 'V007', type: 'Oil Change', description: 'Synthetic oil change 15W-40', date: '2026-05-28', cost: 4200, technician: 'Singh Motors', nextDue: '2026-08-28', status: 'Completed', odometer: 55000 },
  { id: 'M008', vehicle: 'V006', type: 'Inspection', description: 'Annual fitness certificate inspection', date: '2026-07-15', cost: 2500, technician: 'RTO Inspection Center', nextDue: '2027-07-15', status: 'Scheduled', odometer: 76500 },
];

// ─── Fuel Logs ────────────────────────────────────────────────────────────────
export const fuelLogs = [
  { id: 'F001', vehicle: 'V001', driver: 'D001', date: '2026-07-12', liters: 85.0, pricePerLiter: 93.45, total: 7943, odometer: 84200, station: 'Indian Oil, Pune', type: 'Diesel' },
  { id: 'F002', vehicle: 'V002', driver: 'D002', date: '2026-07-12', liters: 120.0, pricePerLiter: 93.45, total: 11214, odometer: 121400, station: 'HPCL, Surat', type: 'Diesel' },
  { id: 'F003', vehicle: 'V003', driver: 'D003', date: '2026-07-11', liters: 40.0, pricePerLiter: 79.20, total: 3168, odometer: 42800, station: 'Indraprastha Gas, Delhi', type: 'CNG' },
  { id: 'F004', vehicle: 'V005', driver: 'D005', date: '2026-07-11', liters: 35.0, pricePerLiter: 101.30, total: 3546, odometer: 18900, station: 'BPCL, Bengaluru', type: 'Petrol' },
  { id: 'F005', vehicle: 'V007', driver: 'D007', date: '2026-07-10', liters: 75.0, pricePerLiter: 93.45, total: 7009, odometer: 55100, station: 'Indian Oil, Jaipur', type: 'Diesel' },
  { id: 'F006', vehicle: 'V008', driver: 'D008', date: '2026-07-10', liters: 20.0, pricePerLiter: 79.20, total: 1584, odometer: 29400, station: 'Mahanagar Gas, Hyderabad', type: 'CNG' },
  { id: 'F007', vehicle: 'V001', driver: 'D001', date: '2026-07-08', liters: 90.0, pricePerLiter: 93.45, total: 8411, odometer: 83800, station: 'Indian Oil, Mumbai', type: 'Diesel' },
  { id: 'F008', vehicle: 'V002', driver: 'D002', date: '2026-07-07', liters: 110.0, pricePerLiter: 93.45, total: 10280, odometer: 120900, station: 'Essar, Vadodara', type: 'Diesel' },
  { id: 'F009', vehicle: 'V007', driver: 'D007', date: '2026-07-06', liters: 80.0, pricePerLiter: 93.45, total: 7476, odometer: 54800, station: 'Indian Oil, Ajmer', type: 'Diesel' },
  { id: 'F010', vehicle: 'V005', driver: 'D005', date: '2026-07-05', liters: 30.0, pricePerLiter: 101.30, total: 3039, odometer: 18600, station: 'BPCL, Mysore', type: 'Petrol' },
];

// ─── Dashboard KPIs ───────────────────────────────────────────────────────────
export const dashboardStats = {
  totalVehicles: 8,
  activeVehicles: 5,
  totalDrivers: 8,
  onDutyDrivers: 5,
  tripsToday: 4,
  tripsThisMonth: 142,
  totalRevenue: 284500,
  fuelCostThisMonth: 68420,
  maintenancePending: 3,
  upcomingMaintenance: 2,
};

// ─── Chart Data ────────────────────────────────────────────────────────────────
export const monthlyTrips = [
  { month: 'Jan', trips: 98, revenue: 192000 },
  { month: 'Feb', trips: 112, revenue: 218000 },
  { month: 'Mar', trips: 128, revenue: 246000 },
  { month: 'Apr', trips: 119, revenue: 231000 },
  { month: 'May', trips: 145, revenue: 278000 },
  { month: 'Jun', trips: 138, revenue: 265000 },
  { month: 'Jul', trips: 142, revenue: 284500 },
];

export const fuelConsumptionByVehicle = [
  { vehicle: 'V001', liters: 175, cost: 16354 },
  { vehicle: 'V002', liters: 230, cost: 21494 },
  { vehicle: 'V003', liters: 40, cost: 3168 },
  { vehicle: 'V005', liters: 65, cost: 6585 },
  { vehicle: 'V007', liters: 155, cost: 14485 },
  { vehicle: 'V008', liters: 20, cost: 1584 },
];

export const vehicleStatusSummary = [
  { status: 'Active', count: 5, color: '#10B981' },
  { status: 'In Transit', count: 2, color: '#0ea5e9' },
  { status: 'Maintenance', count: 1, color: '#F59E0B' },
  { status: 'Inactive', count: 1, color: '#6b7280' },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
export const getVehicleById = (id) => vehicles.find(v => v.id === id);
export const getDriverById = (id) => drivers.find(d => d.id === id);
