/**
 * FLEETOPTIX CORE DASHBOARD CONTROLLER
 * Handles state management, dynamic UI updates, Chart.js integrations, search, filtering, and mock operations.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // ==========================================================================
  // 1. MOCK DATA STORE & SYSTEM STATE
  // ==========================================================================
  
  const STATE = {
    currentTheme: 'dark',
    timeframe: '30d',
    fleetSector: 'all',
    searchQuery: '',
    tripSearchQuery: ''
  };

  // Mock Vehicles Database
  const VEHICLES = [
    { id: 'V-101', name: 'Volvo FH16 (Semi)', type: 'heavy', status: 'Active', fuelLevel: 82, currentOdo: 124500 },
    { id: 'V-102', name: 'Freightliner Cascadia', type: 'heavy', status: 'Active', fuelLevel: 45, currentOdo: 89300 },
    { id: 'V-103', name: 'Ford E-Transit (Electric)', type: 'ev', status: 'Available', fuelLevel: 95, currentOdo: 12100 },
    { id: 'V-104', name: 'Rivian EDV 700 (Electric)', type: 'ev', status: 'Active', fuelLevel: 32, currentOdo: 18450 },
    { id: 'V-105', name: 'Chevrolet Express Van', type: 'delivery', status: 'Maintenance', fuelLevel: 60, currentOdo: 142100 },
    { id: 'V-106', name: 'Mercedes-Benz Sprinter', type: 'delivery', status: 'Active', fuelLevel: 74, currentOdo: 65800 },
    { id: 'V-107', name: 'Kenworth T680', type: 'heavy', status: 'Active', fuelLevel: 58, currentOdo: 210600 },
    { id: 'V-108', name: 'Tesla Semi (Electric)', type: 'ev', status: 'Maintenance', fuelLevel: 15, currentOdo: 48900 },
    { id: 'V-109', name: 'Ram ProMaster 2500', type: 'delivery', status: 'Available', fuelLevel: 88, currentOdo: 34100 },
    { id: 'V-110', name: 'Ford F-150 Lightning (EV)', type: 'ev', status: 'Available', fuelLevel: 92, currentOdo: 9800 },
    { id: 'V-111', name: 'Peterbilt 579', type: 'heavy', status: 'Available', fuelLevel: 70, currentOdo: 152000 },
    { id: 'V-112', name: 'Scania R500', type: 'heavy', status: 'Maintenance', fuelLevel: 40, currentOdo: 175400 }
  ];

  // Mock Drivers Database
  const DRIVERS = [
    { id: 'D-201', name: 'Marcus Vance', status: 'On Duty', phone: '+1 (555) 019-2834' },
    { id: 'D-202', name: 'Sarah Jenkins', status: 'On Duty', phone: '+1 (555) 019-5829' },
    { id: 'D-203', name: 'Carlos Mendoza', status: 'On Duty', phone: '+1 (555) 019-4821' },
    { id: 'D-204', name: 'Aiko Tanaka', status: 'Available', phone: '+1 (555) 019-9943' },
    { id: 'D-205', name: 'David Miller', status: 'Off Duty', phone: '+1 (555) 019-3281' },
    { id: 'D-206', name: 'Elena Rostova', status: 'On Duty', phone: '+1 (555) 019-7752' },
    { id: 'D-207', name: 'John Reynolds', status: 'Available', phone: '+1 (555) 019-6612' },
    { id: 'D-208', name: 'Tyrone Briggs', status: 'On Duty', phone: '+1 (555) 019-1033' },
    { id: 'D-209', name: 'Sophie Dubois', status: 'Off Duty', phone: '+1 (555) 019-8432' }
  ];

  // Mock Active & Completed Trips Database
  const TRIPS = [
    { id: 'T-9812', vehicleId: 'V-101', driverId: 'D-201', destination: 'Denver Cargo Hub', status: 'In Transit', fuelLevel: 82, cargo: 'Heavy Equipment' },
    { id: 'T-9813', vehicleId: 'V-102', driverId: 'D-202', destination: 'Chicago distribution', status: 'In Transit', fuelLevel: 45, cargo: 'Automotive Parts' },
    { id: 'T-9814', vehicleId: 'V-104', driverId: 'D-203', destination: 'Seattle Substation', status: 'Delayed', fuelLevel: 32, cargo: 'Sensitive Electronics' },
    { id: 'T-9815', vehicleId: 'V-106', driverId: 'D-206', destination: 'Phoenix Gateway Depot', status: 'In Transit', fuelLevel: 74, cargo: 'Perishable Grocery' },
    { id: 'T-9816', vehicleId: 'V-107', driverId: 'D-208', destination: 'Houston Port Terminal', status: 'Completed', fuelLevel: 12, cargo: 'Textile Bundles' }
  ];

  // Operations Warning Logs Stream
  let ALERTS = [
    { id: 'A-1', type: 'warning', title: 'Critical Battery Level', msg: 'Rivian EDV V-104 reports 32% fuel (charge) capacity en route to Seattle.', time: '12 mins ago' },
    { id: 'A-2', type: 'success', title: 'Fleet Maintenance Completed', msg: 'Volvo Semi V-101 passed safety emission control testing and returned to service.', time: '45 mins ago' },
    { id: 'A-3', type: 'error', title: 'Route Delay Alert', msg: 'Sarah Jenkins (D-202) reports heavy traffic on I-94. Expected 25-minute ETA slip.', time: '1 hr ago' },
    { id: 'A-4', type: 'info', title: 'System Diagnostics Clean', msg: 'Ford E-Transit V-103 telemetry check ok. Battery efficiency at 98.4%.', time: '3 hrs ago' }
  ];

  // Operational cost & fuel history charts pre-configured states
  const TIME_SERIES_DATA = {
    '7d': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      fuel: {
        all: [420, 390, 450, 480, 520, 310, 290],
        heavy: [280, 260, 310, 320, 350, 190, 180],
        delivery: [100, 95, 110, 120, 130, 90, 80],
        ev: [40, 35, 30, 40, 40, 30, 30] // Equivalent energy values
      },
      cost: {
        all: { fuel: 2400, maintenance: 1800, wages: 3200, tolls: 600 },
        heavy: { fuel: 1600, maintenance: 1200, wages: 1800, tolls: 400 },
        delivery: { fuel: 600, maintenance: 400, wages: 1000, tolls: 150 },
        ev: { fuel: 200, maintenance: 200, wages: 400, tolls: 50 }
      }
    },
    '30d': {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      fuel: {
        all: [2200, 2450, 2310, 2580],
        heavy: [1500, 1680, 1550, 1790],
        delivery: [510, 560, 580, 610],
        ev: [190, 210, 180, 180]
      },
      cost: {
        all: { fuel: 14500, maintenance: 8400, wages: 18900, tolls: 3100 },
        heavy: { fuel: 9800, maintenance: 5800, wages: 11000, tolls: 2100 },
        delivery: { fuel: 3700, maintenance: 1800, wages: 6100, tolls: 800 },
        ev: { fuel: 1000, maintenance: 800, wages: 1800, tolls: 200 }
      }
    },
    '12m': {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      fuel: {
        all: [9200, 9500, 10200, 9800, 10500, 11100, 11400, 10900, 10300, 9900, 9400, 9100],
        heavy: [6500, 6700, 7200, 6900, 7400, 7800, 8000, 7600, 7200, 6900, 6600, 6400],
        delivery: [2100, 2200, 2300, 2200, 2400, 2550, 2600, 2500, 2400, 2300, 2100, 2050],
        ev: [600, 600, 700, 700, 700, 750, 800, 800, 700, 700, 700, 650]
      },
      cost: {
        all: { fuel: 165000, maintenance: 92000, wages: 218000, tolls: 34000 },
        heavy: { fuel: 112000, maintenance: 64000, wages: 132000, tolls: 24000 },
        delivery: { fuel: 41000, maintenance: 20000, wages: 68000, tolls: 8500 },
        ev: { fuel: 12000, maintenance: 8000, wages: 18000, tolls: 1500 }
      }
    }
  };

  // ==========================================================================
  // 2. DOM ELEMENT REFERENCES
  // ==========================================================================
  
  // Theme & Sidebar Elements
  const themeToggleBtn = document.getElementById('theme-toggle');
  const bodyEl = document.body;
  const menuToggleBtn = document.getElementById('menu-toggle');
  const sidebarEl = document.getElementById('sidebar');

  // Filter Elements
  const filterTimeframe = document.getElementById('filter-timeframe');
  const filterFleet = document.getElementById('filter-fleet');
  const lastUpdatedText = document.getElementById('last-updated-time');
  const manualRefreshIcon = document.getElementById('manual-refresh');

  // KPI DOM Nodes
  const valActiveVehicles = document.getElementById('val-active-vehicles');
  const progressActiveVehicles = document.getElementById('progress-active-vehicles');
  const subActiveVehicles = document.getElementById('sub-active-vehicles');
  
  const valAvailableVehicles = document.getElementById('val-available-vehicles');
  const progressAvailableVehicles = document.getElementById('progress-available-vehicles');
  const subAvailableVehicles = document.getElementById('sub-available-vehicles');
  
  const valMaintenanceVehicles = document.getElementById('val-maintenance-vehicles');
  const progressMaintenanceVehicles = document.getElementById('progress-maintenance-vehicles');
  const subMaintenanceVehicles = document.getElementById('sub-maintenance-vehicles');
  
  const valActiveTrips = document.getElementById('val-active-trips');
  const progressActiveTrips = document.getElementById('progress-active-trips');
  const subActiveTrips = document.getElementById('sub-active-trips');
  
  const valDriversDuty = document.getElementById('val-drivers-duty');
  const progressDriversDuty = document.getElementById('progress-drivers-duty');
  const subDriversDuty = document.getElementById('sub-drivers-duty');
  
  const valUtilization = document.getElementById('val-utilization');
  const progressUtilization = document.getElementById('progress-utilization');
  const subUtilization = document.getElementById('sub-utilization');

  // Trend indicator styling classes map
  const trendActiveVehicles = document.getElementById('trend-active-vehicles');
  const trendAvailableVehicles = document.getElementById('trend-available-vehicles');
  const trendMaintenanceVehicles = document.getElementById('trend-maintenance-vehicles');
  const trendActiveTrips = document.getElementById('trend-active-trips');
  const trendDriversDuty = document.getElementById('trend-drivers-duty');
  const trendUtilization = document.getElementById('trend-utilization');

  // Charts Elements
  const fuelAvgIndicator = document.getElementById('fuel-average-val');
  const costTotalIndicator = document.getElementById('cost-total-val');
  const fuelChartCtx = document.getElementById('fuelUsageChart').getContext('2d');
  const costChartCtx = document.getElementById('operationalCostChart').getContext('2d');

  // Lists & Tables
  const tripsTableBody = document.getElementById('trips-table-body');
  const alertsLogList = document.getElementById('alerts-log-list');
  const slideoverAlertsList = document.getElementById('slideover-alerts-list');
  const alertsBadge = document.getElementById('alerts-badge');
  const clearAlertsBtn = document.getElementById('clear-alerts');
  const searchInput = document.getElementById('global-search');
  const tripSearchInput = document.getElementById('trip-search');

  // Modals & Panels Overlay
  const alertsSlideover = document.getElementById('alerts-slideover');
  const toggleAlertsPanelBtn = document.getElementById('toggle-alerts-panel');
  const closeAlertsPanelBtn = document.getElementById('close-alerts-panel');
  
  const dispatchModal = document.getElementById('dispatch-modal');
  const openDispatchModalBtn = document.getElementById('open-dispatch-modal');
  const closeDispatchModalBtn = document.getElementById('close-dispatch-modal');
  const cancelDispatchBtn = document.getElementById('cancel-dispatch');
  const dispatchForm = document.getElementById('dispatch-form');
  const dispatchVehicleSelect = document.getElementById('dispatch-vehicle');
  const dispatchDriverSelect = document.getElementById('dispatch-driver');

  // Navigations hooks for rich interactivity feel
  const sidebarLinks = document.querySelectorAll('.sidebar-nav a');

  // ==========================================================================
  // 3. CHARTS SETUP (CHART.JS CONFIGURATION)
  // ==========================================================================
  
  let fuelChart = null;
  let costChart = null;

  // Generate CSS colors dynamically for charts
  function getThemeColors() {
    const isDark = bodyEl.classList.contains('dark-theme');
    return {
      text: isDark ? '#94a3b8' : '#64748b',
      grid: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)',
      cardBg: isDark ? 'rgba(30, 41, 59, 0.6)' : 'rgba(255, 255, 255, 0.8)'
    };
  }

  // Set up Gradient fill for Line Chart
  function createCyanGradient(ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.35)');
    gradient.addColorStop(1, 'rgba(6, 182, 212, 0.00)');
    return gradient;
  }

  function initCharts() {
    const themeColors = getThemeColors();

    // Line/Area Chart for Fuel Usage
    fuelChart = new Chart(fuelChartCtx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: 'Gallons Fuel Consumed',
          data: [],
          borderColor: '#06b6d4',
          borderWidth: 3,
          backgroundColor: createCyanGradient(fuelChartCtx),
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#06b6d4',
          pointBorderColor: '#090d16',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#06b6d4',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(9, 13, 22, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1,
            padding: 12,
            boxWidth: 8,
            boxHeight: 8,
            usePointStyle: true,
            titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
            bodyFont: { family: 'Inter', size: 12 }
          }
        },
        scales: {
          x: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { family: 'Inter', size: 11 } }
          },
          y: {
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { family: 'Inter', size: 11 } }
          }
        }
      }
    });

    // Stacked Bar Chart for Operational Costs
    costChart = new Chart(costChartCtx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Fuel Cost',
            data: [],
            backgroundColor: '#06b6d4',
            borderRadius: 6
          },
          {
            label: 'Maintenance',
            data: [],
            backgroundColor: '#f59e0b',
            borderRadius: 6
          },
          {
            label: 'Driver Wages',
            data: [],
            backgroundColor: '#8b5cf6',
            borderRadius: 6
          },
          {
            label: 'Tolls & Fees',
            data: [],
            backgroundColor: '#f43f5e',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: themeColors.text,
              font: { family: 'Inter', size: 11 },
              boxWidth: 10,
              boxHeight: 10,
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: 'rgba(9, 13, 22, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            borderColor: 'rgba(255,255,255,0.08)',
            borderWidth: 1,
            padding: 12,
            titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
            bodyFont: { family: 'Inter', size: 12 },
            callbacks: {
              label: function(context) {
                return `${context.dataset.label}: $${context.raw.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { family: 'Inter', size: 11 } }
          },
          y: {
            stacked: true,
            grid: { color: themeColors.grid },
            ticks: { color: themeColors.text, font: { family: 'Inter', size: 11 } }
          }
        }
      }
    });
  }

  // Update chart data based on filter settings
  function updateChartsData() {
    const timeData = TIME_SERIES_DATA[STATE.timeframe];
    const fleetSector = STATE.fleetSector;

    // 1. Update Fuel Chart
    const fuelValues = timeData.fuel[fleetSector];
    fuelChart.data.labels = timeData.labels;
    fuelChart.data.datasets[0].data = fuelValues;
    fuelChart.data.datasets[0].backgroundColor = createCyanGradient(fuelChartCtx);
    
    // Recalculate Average Fuel Consumption
    const totalFuel = fuelValues.reduce((a, b) => a + b, 0);
    const avgFuel = Math.round(totalFuel / fuelValues.length);
    fuelAvgIndicator.innerText = `Avg: ${avgFuel} gal/${STATE.timeframe === '12m' ? 'mo' : 'day'}`;
    fuelChart.update();

    // 2. Update Operational Cost Chart
    const costBreakdown = timeData.cost[fleetSector];
    const labelsCount = timeData.labels.length;

    // Distribute overall costs across chart data intervals evenly with some slight variance
    const fuelDist = generateIntervalValues(costBreakdown.fuel, labelsCount, 0.1);
    const maintDist = generateIntervalValues(costBreakdown.maintenance, labelsCount, 0.15);
    const wagesDist = generateIntervalValues(costBreakdown.wages, labelsCount, 0.05);
    const tollsDist = generateIntervalValues(costBreakdown.tolls, labelsCount, 0.2);

    costChart.data.labels = timeData.labels;
    costChart.data.datasets[0].data = fuelDist;
    costChart.data.datasets[1].data = maintDist;
    costChart.data.datasets[2].data = wagesDist;
    costChart.data.datasets[3].data = tollsDist;

    const grandTotal = costBreakdown.fuel + costBreakdown.maintenance + costBreakdown.wages + costBreakdown.tolls;
    costTotalIndicator.innerText = `Total: $${grandTotal.toLocaleString()}`;
    costChart.update();
  }

  // Generate data distribution values
  function generateIntervalValues(total, intervals, variancePercent) {
    const base = total / intervals;
    let currentSum = 0;
    const values = [];

    for (let i = 0; i < intervals - 1; i++) {
      const vFactor = 1 + (Math.random() * variancePercent * 2 - variancePercent);
      const val = Math.round(base * vFactor);
      values.push(val);
      currentSum += val;
    }
    // Anchor last value to ensure sum matches exactly
    values.push(total - currentSum);
    return values;
  }

  // ==========================================================================
  // 4. STATS & KPI CALCULATION ENGINE
  // ==========================================================================
  
  function updateKPIs() {
    // Sector-specific subset filtering
    const filteredVehicles = VEHICLES.filter(v => {
      if (STATE.fleetSector === 'all') return true;
      return v.type === STATE.fleetSector;
    });

    const totalInSector = filteredVehicles.length;

    // Calculate active vehicles (Active = currently out on a trip or engine active)
    const activeVehiclesCount = filteredVehicles.filter(v => v.status === 'Active').length;
    const availableVehiclesCount = filteredVehicles.filter(v => v.status === 'Available').length;
    const maintenanceVehiclesCount = filteredVehicles.filter(v => v.status === 'Maintenance').length;

    // Active Trips: Filter trips where the associated vehicle belongs to the active fleet sector
    const activeTripsCount = TRIPS.filter(t => {
      const veh = VEHICLES.find(v => v.id === t.vehicleId);
      return veh && (t.status === 'In Transit' || t.status === 'Delayed') && 
             (STATE.fleetSector === 'all' || veh.type === STATE.fleetSector);
    }).length;

    // Drivers on Duty
    const totalDriversOnDuty = DRIVERS.filter(d => d.status === 'On Duty' || d.status === 'Available').length;

    // Utilization Calculation: Active / (Active + Available)
    const utilizationRate = totalInSector > 0 
      ? Math.round((activeVehiclesCount / (activeVehiclesCount + availableVehiclesCount)) * 100)
      : 0;

    // Render KPI: Active Vehicles
    valActiveVehicles.innerText = activeVehiclesCount;
    progressActiveVehicles.style.width = `${(activeVehiclesCount / totalInSector) * 100}%`;
    subActiveVehicles.innerText = `${activeVehiclesCount} of ${totalInSector} in service`;

    // Render KPI: Available Vehicles
    valAvailableVehicles.innerText = availableVehiclesCount;
    progressAvailableVehicles.style.width = `${(availableVehiclesCount / totalInSector) * 100}%`;
    subAvailableVehicles.innerText = `${availableVehiclesCount} vehicles stand-by`;

    // Render KPI: Maintenance Vehicles
    valMaintenanceVehicles.innerText = maintenanceVehiclesCount;
    progressMaintenanceVehicles.style.width = `${(maintenanceVehiclesCount / totalInSector) * 100}%`;
    subMaintenanceVehicles.innerText = `${maintenanceVehiclesCount} scheduled diagnostics`;

    // Render KPI: Active Trips
    valActiveTrips.innerText = activeTripsCount;
    const maxHistoricalTrips = 15; // Benchmark ceiling reference
    progressActiveTrips.style.width = `${Math.min((activeTripsCount / maxHistoricalTrips) * 100, 100)}%`;
    subActiveTrips.innerText = `Dispatch efficiency: OK`;

    // Render KPI: Drivers on Duty
    valDriversDuty.innerText = totalDriversOnDuty;
    progressDriversDuty.style.width = `${(totalDriversOnDuty / DRIVERS.length) * 100}%`;
    subDriversDuty.innerText = `${Math.round((totalDriversOnDuty / DRIVERS.length) * 100)}% roster utilization`;

    // Render KPI: Fleet Utilization
    valUtilization.innerText = `${utilizationRate}%`;
    progressUtilization.style.width = `${utilizationRate}%`;
    subUtilization.innerText = `Engine hours optimization limit`;

    // Update dynamic trend colors based on metrics values
    updateTrendStyling(trendUtilization, utilizationRate > 75);
    updateTrendStyling(trendActiveTrips, activeTripsCount > 3);
  }

  function updateTrendStyling(element, isPositive) {
    if (!element) return;
    if (isPositive) {
      element.className = 'kpi-trend trend-up';
      element.innerText = '+2.3%';
    } else {
      element.className = 'kpi-trend trend-down';
      element.innerText = '-1.1%';
    }
  }

  // ==========================================================================
  // 5. LISTS, TABLES & SEARCH MANAGEMENT
  // ==========================================================================
  
  // Render Deployments Table
  function renderTripsTable() {
    tripsTableBody.innerHTML = '';
    
    // Match trips against search queries
    const searchLow = STATE.tripSearchQuery.toLowerCase();
    const filteredTrips = TRIPS.filter(t => {
      const vehicle = VEHICLES.find(v => v.id === t.vehicleId);
      const driver = DRIVERS.find(d => d.id === t.driverId);
      
      const vMatch = vehicle ? vehicle.name.toLowerCase().includes(searchLow) : false;
      const dMatch = driver ? driver.name.toLowerCase().includes(searchLow) : false;
      const destMatch = t.destination.toLowerCase().includes(searchLow);
      const idMatch = t.id.toLowerCase().includes(searchLow);

      // Also respect fleet sector filtering
      const sectorMatch = STATE.fleetSector === 'all' || (vehicle && vehicle.type === STATE.fleetSector);
      
      return sectorMatch && (vMatch || dMatch || destMatch || idMatch);
    });

    if (filteredTrips.length === 0) {
      tripsTableBody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No deployments found matching the criteria.
          </td>
        </tr>
      `;
      return;
    }

    filteredTrips.forEach(t => {
      const vehicle = VEHICLES.find(v => v.id === t.vehicleId) || { name: 'Unknown Vehicle' };
      const driver = DRIVERS.find(d => d.id === t.driverId) || { name: 'Unassigned' };
      
      const statusClass = t.status.toLowerCase().replace(' ', '-');
      
      // Determine Fuel Gauge Color
      let fuelFillColor = 'var(--accent-emerald)';
      if (t.fuelLevel < 25) fuelFillColor = 'var(--accent-rose)';
      else if (t.fuelLevel < 50) fuelFillColor = 'var(--accent-amber)';

      const rowHTML = `
        <tr class="table-row-item">
          <td><strong>${t.id}</strong></td>
          <td>
            <div class="tbl-cell-icon">
              <i data-lucide="${vehicle.type === 'ev' ? 'zap' : 'truck'}" class="cell-ico"></i>
              <span>${vehicle.name}</span>
            </div>
          </td>
          <td>${driver.name}</td>
          <td>${t.destination}</td>
          <td>
            <span class="status-badge ${statusClass}">
              <span class="status-dot"></span>${t.status}
            </span>
          </td>
          <td>
            <div class="fuel-gauge-container">
              <span class="fuel-level-pct">${t.fuelLevel}%</span>
              <div class="fuel-gauge-track">
                <div class="fuel-gauge-fill" style="width: ${t.fuelLevel}%; background-color: ${fuelFillColor}"></div>
              </div>
            </div>
          </td>
        </tr>
      `;
      tripsTableBody.insertAdjacentHTML('beforeend', rowHTML);
    });

    lucide.createIcons();
  }

  // Render Operational Alert Stream List
  function renderAlerts() {
    alertsLogList.innerHTML = '';
    slideoverAlertsList.innerHTML = '';

    // Update notification badge values
    const unreadAlerts = ALERTS.filter(a => a.type === 'warning' || a.type === 'error').length;
    alertsBadge.innerText = unreadAlerts;
    alertsBadge.style.display = unreadAlerts > 0 ? 'inline-block' : 'none';

    if (ALERTS.length === 0) {
      const emptyHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.8rem;">
          No operational notifications or warnings active.
        </div>
      `;
      alertsLogList.innerHTML = emptyHTML;
      slideoverAlertsList.innerHTML = emptyHTML;
      return;
    }

    ALERTS.forEach(a => {
      let iconName = 'info';
      let iconClass = 'icon-info';
      if (a.type === 'warning') { iconName = 'alert-triangle'; iconClass = 'icon-warning'; }
      else if (a.type === 'success') { iconName = 'check-circle'; iconClass = 'icon-success'; }
      else if (a.type === 'error') { iconName = 'shield-alert'; iconClass = 'icon-error'; }

      const itemHTML = `
        <div class="alert-item" data-alert-id="${a.id}">
          <div class="alert-item-icon ${iconClass}">
            <i data-lucide="${iconName}" style="width: 16px; height: 16px;"></i>
          </div>
          <div class="alert-item-content">
            <h4 class="alert-item-title">${a.title}</h4>
            <p class="alert-item-msg">${a.msg}</p>
            <p class="alert-item-time">${a.time}</p>
          </div>
        </div>
      `;
      alertsLogList.insertAdjacentHTML('beforeend', itemHTML);
      slideoverAlertsList.insertAdjacentHTML('beforeend', itemHTML);
    });

    lucide.createIcons();
  }

  // Global search filters everything (Trips, Vehicles, Drivers)
  function handleGlobalSearch() {
    const query = searchInput.value.toLowerCase().trim();
    STATE.searchQuery = query;

    // Apply query filter to trips table automatically
    STATE.tripSearchQuery = query;
    tripSearchInput.value = query;
    renderTripsTable();

    // Trigger sidebar status logs warnings depending on keywords
    if (query.includes('warning') || query.includes('error')) {
      toggleAlertsPanel(true);
    }
  }

  // ==========================================================================
  // 6. DISPATCH & MODAL OPERATIONS
  // ==========================================================================
  
  function populateDispatchSelects() {
    dispatchVehicleSelect.innerHTML = '<option value="" disabled selected>Select an available vehicle...</option>';
    dispatchDriverSelect.innerHTML = '<option value="" disabled selected>Select driver on duty...</option>';

    // Filter available vehicles
    const availableVehicles = VEHICLES.filter(v => v.status === 'Available');
    availableVehicles.forEach(v => {
      const typeLabel = v.type === 'ev' ? 'EV' : v.type.toUpperCase();
      dispatchVehicleSelect.insertAdjacentHTML('beforeend', `
        <option value="${v.id}">${v.name} (${typeLabel}) - Fuel: ${v.fuelLevel}%</option>
      `);
    });

    // Filter available drivers
    const availableDrivers = DRIVERS.filter(d => d.status === 'Available');
    availableDrivers.forEach(d => {
      dispatchDriverSelect.insertAdjacentHTML('beforeend', `
        <option value="${d.id}">${d.name}</option>
      `);
    });
  }

  function handleDispatchSubmit(e) {
    e.preventDefault();
    const vId = dispatchVehicleSelect.value;
    const dId = dispatchDriverSelect.value;
    const destination = document.getElementById('dispatch-destination').value;
    const cargo = document.getElementById('dispatch-load').value;

    const vehicle = VEHICLES.find(v => v.id === vId);
    const driver = DRIVERS.find(d => d.id === dId);

    if (!vehicle || !driver) return;

    // Update statuses
    vehicle.status = 'Active';
    driver.status = 'On Duty';

    // Create unique Trip ID
    const newTripId = `T-${Math.floor(1000 + Math.random() * 9000)}`;

    // Add trip to store
    TRIPS.unshift({
      id: newTripId,
      vehicleId: vId,
      driverId: dId,
      destination: destination,
      status: 'In Transit',
      fuelLevel: vehicle.fuelLevel,
      cargo: cargo
    });

    // Add logs warning/activity
    ALERTS.unshift({
      id: `A-${Date.now()}`,
      type: 'success',
      title: 'Dispatch Confirmed',
      msg: `Vehicle ${vehicle.name} dispatched with ${driver.name} carrying ${cargo} to ${destination}.`,
      time: 'Just now'
    });

    // Close and reset form
    toggleDispatchModal(false);
    dispatchForm.reset();

    // Trigger complete state rebuild
    updateDashboardState();
  }

  // Toggle helpers
  function toggleDispatchModal(show) {
    if (show) {
      populateDispatchSelects();
      dispatchModal.classList.add('active');
    } else {
      dispatchModal.classList.remove('active');
    }
  }

  function toggleAlertsPanel(show) {
    if (show) {
      alertsSlideover.classList.add('active');
    } else {
      alertsSlideover.classList.remove('active');
    }
  }

  // ==========================================================================
  // 7. THEME & USER INTERFACE UTILITIES
  // ==========================================================================
  
  function toggleTheme() {
    if (bodyEl.classList.contains('dark-theme')) {
      bodyEl.classList.remove('dark-theme');
      bodyEl.classList.add('light-theme');
      STATE.currentTheme = 'light';
    } else {
      bodyEl.classList.remove('light-theme');
      bodyEl.classList.add('dark-theme');
      STATE.currentTheme = 'dark';
    }
    
    // Refresh chart colors for grid compatibility
    if (fuelChart && costChart) {
      const themeColors = getThemeColors();
      
      fuelChart.options.scales.x.grid.color = themeColors.grid;
      fuelChart.options.scales.y.grid.color = themeColors.grid;
      fuelChart.options.scales.x.ticks.color = themeColors.text;
      fuelChart.options.scales.y.ticks.color = themeColors.text;

      costChart.options.scales.x.grid.color = themeColors.grid;
      costChart.options.scales.y.grid.color = themeColors.grid;
      costChart.options.scales.x.ticks.color = themeColors.text;
      costChart.options.scales.y.ticks.color = themeColors.text;
      costChart.options.plugins.legend.labels.color = themeColors.text;

      fuelChart.update();
      costChart.update();
    }
  }

  function updateDashboardState() {
    updateKPIs();
    updateChartsData();
    renderTripsTable();
    renderAlerts();
    lastUpdatedText.innerText = `Updated at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  }

  // ==========================================================================
  // 8. EVENT REGISTER SYSTEM
  // ==========================================================================
  
  // Theme Toggle Button
  themeToggleBtn.addEventListener('click', toggleTheme);

  // Mobile Menu Navigation Toggle
  menuToggleBtn.addEventListener('click', () => {
    sidebarEl.classList.toggle('active');
  });

  // Sidebar Links active toggle state
  sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      sidebarLinks.forEach(l => l.parentElement.classList.remove('active'));
      link.parentElement.classList.add('active');
      sidebarEl.classList.remove('active'); // Close mobile menu if open
    });
  });

  // Filter Changes
  filterTimeframe.addEventListener('change', (e) => {
    STATE.timeframe = e.target.value;
    updateDashboardState();
  });

  filterFleet.addEventListener('change', (e) => {
    STATE.fleetSector = e.target.value;
    updateDashboardState();
  });

  // Refresh Trigger button micro-animation rotation
  manualRefreshIcon.addEventListener('click', () => {
    manualRefreshIcon.style.transform = 'rotate(360deg)';
    setTimeout(() => {
      manualRefreshIcon.style.transform = 'none';
      updateDashboardState();
    }, 450);
  });

  // Modal open & close binds
  openDispatchModalBtn.addEventListener('click', () => toggleDispatchModal(true));
  closeDispatchModalBtn.addEventListener('click', () => toggleDispatchModal(false));
  cancelDispatchBtn.addEventListener('click', () => toggleDispatchModal(false));
  dispatchForm.addEventListener('submit', handleDispatchSubmit);

  // Outside click closes modal
  window.addEventListener('click', (e) => {
    if (e.target === dispatchModal) toggleDispatchModal(false);
    if (e.target === alertsSlideover) toggleAlertsPanel(false);
  });

  // Slideover Alert Hub controls
  toggleAlertsPanelBtn.addEventListener('click', () => toggleAlertsPanel(true));
  closeAlertsPanelBtn.addEventListener('click', () => toggleAlertsPanel(false));
  
  clearAlertsBtn.addEventListener('click', () => {
    ALERTS = [];
    renderAlerts();
  });

  // Search input listeners
  searchInput.addEventListener('input', handleGlobalSearch);
  
  tripSearchInput.addEventListener('input', (e) => {
    STATE.tripSearchQuery = e.target.value;
    renderTripsTable();
  });

  // Close modals on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleDispatchModal(false);
      toggleAlertsPanel(false);
    }
  });

  // ==========================================================================
  // 9. SYSTEM STARTUP / INITIALIZATION RUNS
  // ==========================================================================
  
  initCharts();
  updateDashboardState();
  
  // Set up random telemetry simulation triggers (every 20s) to demonstrate premium dynamic interfaces
  setInterval(() => {
    // Randomly update an active trip's fuel level slightly or complete a trip
    if (TRIPS.length > 0) {
      const activeTripsList = TRIPS.filter(t => t.status === 'In Transit');
      if (activeTripsList.length > 0) {
        const selectedTrip = activeTripsList[Math.floor(Math.random() * activeTripsList.length)];
        selectedTrip.fuelLevel = Math.max(selectedTrip.fuelLevel - Math.floor(Math.random() * 3) - 1, 3);
        
        // Push telemetry changes back to VEHICLES
        const vehicle = VEHICLES.find(v => v.id === selectedTrip.vehicleId);
        if (vehicle) vehicle.fuelLevel = selectedTrip.fuelLevel;

        if (selectedTrip.fuelLevel < 20) {
          // Send fuel warning notification alert
          const warningExists = ALERTS.some(a => a.title.includes(selectedTrip.vehicleId));
          if (!warningExists) {
            ALERTS.unshift({
              id: `A-${Date.now()}`,
              type: 'warning',
              title: `Telemetry Warning: ${selectedTrip.vehicleId}`,
              msg: `${vehicle.name} reports low fuel/charge level: ${selectedTrip.fuelLevel}%. Reach dispatch immediate destination.`,
              time: 'Just now'
            });
          }
        }
        updateDashboardState();
      }
    }
  }, 20000);
});
