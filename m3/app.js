// Default Seed Data
const DEFAULT_VEHICLES = [
  { id: 'V001', name: 'Volvo FH16', capacity: 25000, status: 'Available' },
  { id: 'V002', name: 'Scania R500', capacity: 20000, status: 'On Trip' },
  { id: 'V003', name: 'Mercedes Actros', capacity: 18000, status: 'In Shop' },
  { id: 'V004', name: 'MAN TGX', capacity: 22000, status: 'Available' }
];

const DEFAULT_DRIVERS = [
  { id: 'D001', name: 'John Doe', status: 'Available' },
  { id: 'D002', name: 'Jane Smith', status: 'On Trip' },
  { id: 'D003', name: 'Michael Johnson', status: 'Available' },
  { id: 'D004', name: 'Sarah Davis', status: 'Available' }
];

const DEFAULT_TRIPS = [
  { id: 'T001', source: 'New York Hub', destination: 'Boston Terminal', vehicleId: 'V002', driverId: 'D002', weight: 15000, status: 'Active' },
  { id: 'T002', source: 'Chicago Depot', destination: 'Houston Facility', vehicleId: 'V004', driverId: 'D001', weight: 10000, status: 'Completed' }
];

const DEFAULT_MAINTENANCE = [
  { id: 'M001', vehicleId: 'V003', date: '2026-07-10', description: 'Engine cooling system overhaul', status: 'Active' }
];

class FleetApp {
  constructor() {
    this.initData();
    this.initElements();
    this.initEventListeners();
    this.render();
  }

  // --- LOCAL STORAGE STATE MANAGEMENT ---
  initData() {
    if (!localStorage.getItem('fl_vehicles')) {
      localStorage.setItem('fl_vehicles', JSON.stringify(DEFAULT_VEHICLES));
    }
    if (!localStorage.getItem('fl_drivers')) {
      localStorage.setItem('fl_drivers', JSON.stringify(DEFAULT_DRIVERS));
    }
    if (!localStorage.getItem('fl_trips')) {
      localStorage.setItem('fl_trips', JSON.stringify(DEFAULT_TRIPS));
    }
    if (!localStorage.getItem('fl_maintenance')) {
      localStorage.setItem('fl_maintenance', JSON.stringify(DEFAULT_MAINTENANCE));
    }

    this.state = {
      vehicles: JSON.parse(localStorage.getItem('fl_vehicles')),
      drivers: JSON.parse(localStorage.getItem('fl_drivers')),
      trips: JSON.parse(localStorage.getItem('fl_trips')),
      maintenance: JSON.parse(localStorage.getItem('fl_maintenance')),
      activeTab: 'overview'
    };
  }

  saveState() {
    localStorage.setItem('fl_vehicles', JSON.stringify(this.state.vehicles));
    localStorage.setItem('fl_drivers', JSON.stringify(this.state.drivers));
    localStorage.setItem('fl_trips', JSON.stringify(this.state.trips));
    localStorage.setItem('fl_maintenance', JSON.stringify(this.state.maintenance));
  }

  // --- ELEMENT SELECTORS ---
  initElements() {
    // Navigation & Tabs
    this.navLinks = document.querySelectorAll('.nav-link');
    this.tabPanels = document.querySelectorAll('.tab-panel');
    this.tabTitle = document.getElementById('current-tab-title');
    this.tabSubtitle = document.getElementById('current-tab-subtitle');

    // Drawers & Overlays
    this.drawerTrip = document.getElementById('drawer-trip');
    this.drawerMaintenance = document.getElementById('drawer-maintenance');

    // Forms
    this.formTrip = document.getElementById('form-create-trip');
    this.formMaintenance = document.getElementById('form-log-maintenance');

    // Dashboard Quick Actions
    this.btnQuickTrip = document.getElementById('btn-quick-trip');
    this.btnQuickMaintenance = document.getElementById('btn-quick-maintenance');
    this.btnCreateTripTab = document.getElementById('btn-create-trip-tab');
    this.btnLogMaintenanceTab = document.getElementById('btn-log-maintenance-tab');

    // Drawer Close Buttons
    this.btnCloseTripDrawer = document.getElementById('btn-close-trip-drawer');
    this.btnCancelTripDrawer = document.getElementById('btn-cancel-trip-drawer');
    this.btnCloseMaintDrawer = document.getElementById('btn-close-maintenance-drawer');
    this.btnCancelMaintDrawer = document.getElementById('btn-cancel-maintenance-drawer');

    // Dropdown Elements
    this.selectTripVehicle = document.getElementById('trip-vehicle');
    this.selectTripDriver = document.getElementById('trip-driver');
    this.selectMaintVehicle = document.getElementById('maint-vehicle');

    // Form inputs and dynamic labels
    this.lblVehicleCapacityHint = document.getElementById('selected-vehicle-capacity-hint');
    this.alertTripValidationError = document.getElementById('trip-validation-error');
    this.lblTripValidationErrorText = document.getElementById('trip-validation-error-text');

    // Stat Elements
    this.statActiveTrips = document.getElementById('stat-active-trips');
    this.statAvailVehicles = document.getElementById('stat-avail-vehicles');
    this.statInShop = document.getElementById('stat-in-shop');
    this.statActiveDrivers = document.getElementById('stat-active-drivers');
  }

  // --- EVENT LISTENERS ---
  initEventListeners() {
    // Tab switching
    this.navLinks.forEach(link => {
      link.addEventListener('click', () => {
        const tabName = link.getAttribute('data-tab');
        this.switchTab(tabName);
      });
    });

    // Opening Drawers
    const openTripDrawer = () => {
      this.populateTripDropdowns();
      this.drawerTrip.classList.add('active');
    };
    this.btnQuickTrip.addEventListener('click', openTripDrawer);
    this.btnCreateTripTab.addEventListener('click', openTripDrawer);

    const openMaintDrawer = () => {
      this.populateMaintenanceDropdowns();
      this.drawerMaintenance.classList.add('active');
    };
    this.btnQuickMaintenance.addEventListener('click', openMaintDrawer);
    this.btnLogMaintenanceTab.addEventListener('click', openMaintDrawer);

    // Closing Drawers
    const closeTripDrawer = () => {
      this.drawerTrip.classList.remove('active');
      this.formTrip.reset();
      this.lblVehicleCapacityHint.innerText = 'Capacity: Select a vehicle';
      this.alertTripValidationError.classList.add('hidden');
    };
    this.btnCloseTripDrawer.addEventListener('click', closeTripDrawer);
    this.btnCancelTripDrawer.addEventListener('click', closeTripDrawer);

    const closeMaintDrawer = () => {
      this.drawerMaintenance.classList.remove('active');
      this.formMaintenance.reset();
    };
    this.btnCloseMaintDrawer.addEventListener('click', closeMaintDrawer);
    this.btnCancelMaintDrawer.addEventListener('click', closeMaintDrawer);

    // Dynamic Form Handlers
    this.selectTripVehicle.addEventListener('change', () => this.handleVehicleSelectionChange());

    // Click outside to close drawers
    window.addEventListener('click', (e) => {
      if (e.target === this.drawerTrip) closeTripDrawer();
      if (e.target === this.drawerMaintenance) closeMaintDrawer();
    });
  }

  // --- TAB ROUTING ---
  switchTab(tabName) {
    this.state.activeTab = tabName;

    // Toggle active link
    this.navLinks.forEach(link => {
      if (link.getAttribute('data-tab') === tabName) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Toggle active panel
    this.tabPanels.forEach(panel => {
      if (panel.id === `tab-${tabName}`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Update Headers
    const meta = {
      overview: { title: 'Dashboard Overview', subtitle: 'Real-time operations summary and quick actions' },
      trips: { title: 'Trip Management', subtitle: 'Dispatch and monitor carrier assignments' },
      fleet: { title: 'Fleet & Drivers', subtitle: 'Monitor carrier availability and capacities' },
      maintenance: { title: 'Maintenance Portal', subtitle: 'Manage out-of-service vehicles and logs' }
    }[tabName];

    this.tabTitle.innerText = meta.title;
    this.tabSubtitle.innerText = meta.subtitle;

    this.render();
  }

  // --- DROPDOWN POPULATION ---
  populateTripDropdowns() {
    // Populate Vehicles
    this.selectTripVehicle.innerHTML = '<option value="" disabled selected>Select an available vehicle...</option>';
    this.state.vehicles.forEach(v => {
      if (v.status === 'Available') {
        const option = document.createElement('option');
        option.value = v.id;
        option.textContent = `${v.name} (Max: ${v.capacity.toLocaleString()} kg)`;
        this.selectTripVehicle.appendChild(option);
      }
    });

    // Populate Drivers
    this.selectTripDriver.innerHTML = '<option value="" disabled selected>Select an available driver...</option>';
    this.state.drivers.forEach(d => {
      if (d.status === 'Available') {
        const option = document.createElement('option');
        option.value = d.id;
        option.textContent = d.name;
        this.selectTripDriver.appendChild(option);
      }
    });
  }

  populateMaintenanceDropdowns() {
    // Populate Vehicles (must not be 'In Shop')
    this.selectMaintVehicle.innerHTML = '<option value="" disabled selected>Select vehicle...</option>';
    this.state.vehicles.forEach(v => {
      if (v.status !== 'In Shop') {
        const option = document.createElement('option');
        option.value = v.id;
        // Indicate status in label if occupied
        const suffix = v.status !== 'Available' ? ` - Currently ${v.status}` : '';
        option.textContent = `${v.name} [Capacity: ${v.capacity.toLocaleString()} kg]${suffix}`;
        this.selectMaintVehicle.appendChild(option);
      }
    });
  }

  handleVehicleSelectionChange() {
    const vehicleId = this.selectTripVehicle.value;
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (vehicle) {
      this.lblVehicleCapacityHint.innerText = `Capacity Limit: ${vehicle.capacity.toLocaleString()} kg`;
      this.lblVehicleCapacityHint.style.color = 'var(--accent-secondary)';
    } else {
      this.lblVehicleCapacityHint.innerText = 'Capacity: Select a vehicle';
      this.lblVehicleCapacityHint.style.color = 'var(--text-dark)';
    }
    // Re-validate cargo live if weight already entered
    this.validateCargoWeight();
  }

  validateCargoWeight() {
    const vehicleId = this.selectTripVehicle.value;
    const cargoWeight = parseFloat(document.getElementById('trip-weight').value);
    
    if (!vehicleId || isNaN(cargoWeight)) {
      this.alertTripValidationError.classList.add('hidden');
      return true;
    }

    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (vehicle && cargoWeight > vehicle.capacity) {
      this.lblTripValidationErrorText.innerText = `Cargo weight (${cargoWeight.toLocaleString()} kg) exceeds ${vehicle.name} maximum capacity of ${vehicle.capacity.toLocaleString()} kg!`;
      this.alertTripValidationError.classList.remove('hidden');
      return false;
    } else {
      this.alertTripValidationError.classList.add('hidden');
      return true;
    }
  }

  // --- CREATE TRIP SUBMIT ---
  handleTripSubmit(e) {
    e.preventDefault();

    const source = document.getElementById('trip-source').value.trim();
    const destination = document.getElementById('trip-destination').value.trim();
    const vehicleId = this.selectTripVehicle.value;
    const driverId = this.selectTripDriver.value;
    const cargoWeight = parseFloat(document.getElementById('trip-weight').value);

    // 1. Cargo weight check
    if (!this.validateCargoWeight()) {
      return;
    }

    // 2. Extra verification for driver/vehicle availability (prevent hacking options)
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    const driver = this.state.drivers.find(d => d.id === driverId);

    if (!vehicle || vehicle.status !== 'Available') {
      this.showToast('Vehicle is no longer available.', 'error');
      return;
    }

    if (!driver || driver.status !== 'Available') {
      this.showToast('Driver is no longer available.', 'error');
      return;
    }

    // Allocate resources and create trip
    vehicle.status = 'On Trip';
    driver.status = 'On Trip';

    const newTrip = {
      id: `T${String(this.state.trips.length + 1).padStart(3, '0')}`,
      source,
      destination,
      vehicleId,
      driverId,
      weight: cargoWeight,
      status: 'Active'
    };

    this.state.trips.unshift(newTrip);
    this.saveState();
    
    // UI update
    this.drawerTrip.classList.remove('active');
    this.formTrip.reset();
    this.lblVehicleCapacityHint.innerText = 'Capacity: Select a vehicle';
    this.showToast(`Trip ${newTrip.id} successfully dispatched to ${destination}!`, 'success');

    this.render();
  }

  // --- TRIP ACTION HANDLERS ---
  completeTrip(tripId) {
    const trip = this.state.trips.find(t => t.id === tripId);
    if (!trip || trip.status !== 'Active') return;

    const vehicle = this.state.vehicles.find(v => v.id === trip.vehicleId);
    const driver = this.state.drivers.find(d => d.id === trip.driverId);

    if (vehicle) vehicle.status = 'Available';
    if (driver) driver.status = 'Available';
    trip.status = 'Completed';

    this.saveState();
    this.showToast(`Trip ${tripId} marked as Completed. Vehicle & driver are now Available.`, 'success');
    this.render();
  }

  cancelTrip(tripId) {
    const trip = this.state.trips.find(t => t.id === tripId);
    if (!trip || trip.status !== 'Active') return;

    const vehicle = this.state.vehicles.find(v => v.id === trip.vehicleId);
    const driver = this.state.drivers.find(d => d.id === trip.driverId);

    if (vehicle) vehicle.status = 'Available';
    if (driver) driver.status = 'Available';
    trip.status = 'Cancelled';

    this.saveState();
    this.showToast(`Trip ${tripId} Cancelled. Resources released.`, 'info');
    this.render();
  }

  // --- MAINTENANCE SUBMIT ---
  handleMaintenanceSubmit(e) {
    e.preventDefault();

    const vehicleId = this.selectMaintVehicle.value;
    const date = document.getElementById('maint-date').value;
    const description = document.getElementById('maint-description').value.trim();

    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);

    if (!vehicle || vehicle.status === 'In Shop') {
      this.showToast('Vehicle is already in shop or invalid.', 'error');
      return;
    }

    // If vehicle was on trip, we complete/cancel the trip? Or is it blocked?
    // Let's assume a trip cannot be started with it. If it was active on a trip, we change its trip to "Completed" or "Cancelled"?
    // In real life, putting a vehicle in maintenance blocks it. If it's currently "On Trip", putting it in maintenance might be allowed after it returns,
    // but here we automatically force the vehicle status to "In Shop". If it had an active trip, let's complete/cancel the trip so the driver is freed!
    const activeTrip = this.state.trips.find(t => t.vehicleId === vehicle.id && t.status === 'Active');
    if (activeTrip) {
      const driver = this.state.drivers.find(d => d.id === activeTrip.driverId);
      if (driver) driver.status = 'Available';
      activeTrip.status = 'Cancelled';
      this.showToast(`Active Trip ${activeTrip.id} was cancelled because vehicle was put into maintenance. Driver was released.`, 'info');
    }

    // Set status to In Shop
    vehicle.status = 'In Shop';

    const newMaint = {
      id: `M${String(this.state.maintenance.length + 1).padStart(3, '0')}`,
      vehicleId,
      date,
      description,
      status: 'Active'
    };

    this.state.maintenance.unshift(newMaint);
    this.saveState();

    this.drawerMaintenance.classList.remove('active');
    this.formMaintenance.reset();
    this.showToast(`Vehicle ${vehicle.name} is now In Shop for maintenance.`, 'warning');

    this.render();
  }

  resolveMaintenance(maintId) {
    const record = this.state.maintenance.find(m => m.id === maintId);
    if (!record || record.status !== 'Active') return;

    const vehicle = this.state.vehicles.find(v => v.id === record.vehicleId);
    if (vehicle) {
      vehicle.status = 'Available';
    }
    record.status = 'Completed';

    this.saveState();
    this.showToast(`Maintenance ${maintId} completed. Vehicle ${vehicle ? vehicle.name : ''} is now Available.`, 'success');
    this.render();
  }

  // --- RENDER ROUTINES ---
  render() {
    this.updateStats();
    
    if (this.state.activeTab === 'overview') {
      this.renderOverview();
    } else if (this.state.activeTab === 'trips') {
      this.renderTrips();
    } else if (this.state.activeTab === 'fleet') {
      this.renderFleet();
    } else if (this.state.activeTab === 'maintenance') {
      this.renderMaintenance();
    }

    // Update weight live validation trigger
    const inputWeight = document.getElementById('trip-weight');
    if (inputWeight) {
      inputWeight.oninput = () => this.validateCargoWeight();
    }

    // Render icons
    setTimeout(() => {
      if (window.lucide) {
        window.lucide.createIcons();
      }
    }, 50);
  }

  updateStats() {
    const activeTripsCount = this.state.trips.filter(t => t.status === 'Active').length;
    const availVehiclesCount = this.state.vehicles.filter(v => v.status === 'Available').length;
    const inShopCount = this.state.vehicles.filter(v => v.status === 'In Shop').length;
    const activeDriversCount = this.state.drivers.filter(d => d.status === 'On Trip').length;

    this.statActiveTrips.innerText = activeTripsCount;
    this.statAvailVehicles.innerText = availVehiclesCount;
    this.statInShop.innerText = inShopCount;
    this.statActiveDrivers.innerText = activeDriversCount;

    // Update Fleet Chart
    const totalVehicles = this.state.vehicles.length;
    const availablePct = totalVehicles ? (availVehiclesCount / totalVehicles) * 100 : 0;
    const onTripPct = totalVehicles ? (this.state.vehicles.filter(v => v.status === 'On Trip').length / totalVehicles) * 100 : 0;
    const inShopPct = totalVehicles ? (inShopCount / totalVehicles) * 100 : 0;

    const barAvail = document.getElementById('chart-bar-available');
    const barOnTrip = document.getElementById('chart-bar-ontrip');
    const barInShop = document.getElementById('chart-bar-inshop');

    if (barAvail) barAvail.style.width = `${availablePct}%`;
    if (barOnTrip) barOnTrip.style.width = `${onTripPct}%`;
    if (barInShop) barInShop.style.width = `${inShopPct}%`;

    document.getElementById('chart-val-available').innerText = availVehiclesCount;
    document.getElementById('chart-val-ontrip').innerText = this.state.vehicles.filter(v => v.status === 'On Trip').length;
    document.getElementById('chart-val-inshop').innerText = inShopCount;
  }

  renderOverview() {
    const listContainer = document.getElementById('widget-active-trips');
    if (!listContainer) return;

    const activeTrips = this.state.trips.filter(t => t.status === 'Active');
    if (activeTrips.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state" style="text-align: center; padding: 2rem; color: var(--text-dark);">
          <i data-lucide="check-circle" style="width: 40px; height: 40px; margin-bottom: 0.5rem; display: inline-block;"></i>
          <p>No active trips dispatching right now.</p>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = '';
    activeTrips.slice(0, 5).forEach(trip => {
      const vehicle = this.state.vehicles.find(v => v.id === trip.vehicleId);
      const driver = this.state.drivers.find(d => d.id === trip.driverId);

      const div = document.createElement('div');
      div.className = 'activity-item';
      div.innerHTML = `
        <div class="activity-route">
          <div class="route-dot pulsing"></div>
          <div class="route-text">
            <span class="route-path">${trip.source} &rarr; ${trip.destination}</span>
            <span class="route-meta">Driver: ${driver ? driver.name : 'Unknown'} • Carrier: ${vehicle ? vehicle.name : 'Unknown'}</span>
          </div>
        </div>
        <div class="activity-badge-cargo">
          ${trip.weight.toLocaleString()} kg
        </div>
      `;
      listContainer.appendChild(div);
    });
  }

  renderTrips() {
    this.filterTrips();
  }

  filterTrips() {
    const query = document.getElementById('trip-search').value.toLowerCase();
    const statusFilter = document.getElementById('trip-filter-status').value;
    const tbody = document.getElementById('trips-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    const filtered = this.state.trips.filter(trip => {
      const matchQuery = trip.source.toLowerCase().includes(query) || 
                         trip.destination.toLowerCase().includes(query) ||
                         trip.id.toLowerCase().includes(query);
      const matchStatus = statusFilter === 'all' || trip.status === statusFilter;
      return matchQuery && matchStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">
            No trips match your search criteria.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(trip => {
      const vehicle = this.state.vehicles.find(v => v.id === trip.vehicleId);
      const driver = this.state.drivers.find(d => d.id === trip.driverId);

      const tr = document.createElement('tr');
      
      let actionButtons = '';
      if (trip.status === 'Active') {
        actionButtons = `
          <button class="btn btn-secondary btn-small" onclick="app.completeTrip('${trip.id}')">
            <i data-lucide="check"></i> Complete
          </button>
          <button class="btn btn-danger btn-small" onclick="app.cancelTrip('${trip.id}')">
            <i data-lucide="x"></i> Cancel
          </button>
        `;
      } else {
        actionButtons = `<span style="color: var(--text-dark); font-size: 0.85rem;">Completed Lifecycle</span>`;
      }

      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--accent-secondary);">${trip.id}</td>
        <td>
          <div style="font-weight: 600;">${trip.source} &rarr; ${trip.destination}</div>
        </td>
        <td>
          <div>${vehicle ? vehicle.name : 'Unknown'}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">Cap: ${vehicle ? vehicle.capacity.toLocaleString() : 'N/A'} kg</div>
        </td>
        <td>${driver ? driver.name : 'Unknown'}</td>
        <td style="font-weight: 600;">${trip.weight.toLocaleString()} kg</td>
        <td>
          <span class="badge ${trip.status.toLowerCase()}">${trip.status}</span>
        </td>
        <td>
          <div style="display: flex; gap: 0.5rem;">
            ${actionButtons}
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  renderFleet() {
    const vGrid = document.getElementById('vehicles-grid');
    const dGrid = document.getElementById('drivers-grid');
    if (!vGrid || !dGrid) return;

    vGrid.innerHTML = '';
    dGrid.innerHTML = '';

    // Render vehicles
    document.getElementById('count-vehicles').innerText = this.state.vehicles.length;
    this.state.vehicles.forEach(v => {
      const activeTrip = this.state.trips.find(t => t.vehicleId === v.id && t.status === 'Active');
      const routeText = activeTrip ? `<br><span style="font-size: 0.75rem; color: var(--text-muted);">${activeTrip.source} &rarr; ${activeTrip.destination}</span>` : '';

      const div = document.createElement('div');
      div.className = 'fleet-card';
      
      let badgeClass = v.status.toLowerCase().replace(' ', '-');
      let maintBtn = '';
      if (v.status !== 'In Shop') {
        maintBtn = `
          <button class="btn btn-secondary btn-small" onclick="app.quickPutInMaintenance('${v.id}')">
            <i data-lucide="wrench"></i> Shop
          </button>
        `;
      }

      div.innerHTML = `
        <div class="fleet-info">
          <span class="fleet-name">${v.name}</span>
          <span class="fleet-meta">
            Capacity: ${v.capacity.toLocaleString()} kg
            ${routeText}
          </span>
          <div class="fleet-capacity-bar">
            <div class="fleet-capacity-fill" style="width: ${Math.min((v.capacity / 25000) * 100, 100)}%;"></div>
          </div>
        </div>
        <div class="fleet-actions">
          <span class="badge ${badgeClass}">${v.status}</span>
          ${maintBtn}
        </div>
      `;
      vGrid.appendChild(div);
    });

    // Render drivers
    document.getElementById('count-drivers').innerText = this.state.drivers.length;
    this.state.drivers.forEach(d => {
      const activeTrip = this.state.trips.find(t => t.driverId === d.id && t.status === 'Active');
      const routeText = activeTrip ? `<br><span style="font-size: 0.75rem; color: var(--text-muted);">${activeTrip.source} &rarr; ${activeTrip.destination}</span>` : '';

      const div = document.createElement('div');
      div.className = 'fleet-card';
      
      let badgeClass = d.status.toLowerCase().replace(' ', '-');
      div.innerHTML = `
        <div class="fleet-info">
          <span class="fleet-name">${d.name}</span>
          <span class="fleet-meta">ID: ${d.id}${routeText}</span>
        </div>
        <div class="fleet-actions">
          <span class="badge ${badgeClass}">${d.status}</span>
        </div>
      `;
      dGrid.appendChild(div);
    });
  }

  quickPutInMaintenance(vehicleId) {
    const vehicle = this.state.vehicles.find(v => v.id === vehicleId);
    if (!vehicle || vehicle.status === 'In Shop') return;

    // Set values in drawer form and submit
    this.populateMaintenanceDropdowns();
    this.selectMaintVehicle.value = vehicleId;
    document.getElementById('maint-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('maint-description').value = 'Quick maintenance dispatched from Fleet view.';
    
    // Trigger submission logic
    this.drawerMaintenance.classList.add('active');
  }

  renderMaintenance() {
    this.filterMaintenance();
  }

  filterMaintenance() {
    const query = document.getElementById('maintenance-search').value.toLowerCase();
    const statusFilter = document.getElementById('maintenance-filter-status').value;
    const tbody = document.getElementById('maintenance-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    const filtered = this.state.maintenance.filter(m => {
      const vehicle = this.state.vehicles.find(v => v.id === m.vehicleId);
      const vehicleName = vehicle ? vehicle.name.toLowerCase() : '';
      const matchQuery = vehicleName.includes(query) || 
                         m.description.toLowerCase().includes(query) ||
                         m.id.toLowerCase().includes(query);
      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchQuery && matchStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">
            No maintenance records match your search criteria.
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(m => {
      const vehicle = this.state.vehicles.find(v => v.id === m.vehicleId);
      const tr = document.createElement('tr');

      let actionButtons = '';
      if (m.status === 'Active') {
        actionButtons = `
          <button class="btn btn-primary btn-small" onclick="app.resolveMaintenance('${m.id}')">
            <i data-lucide="check-circle-2"></i> Complete
          </button>
        `;
      } else {
        actionButtons = `<span style="color: var(--text-dark); font-size: 0.85rem;">Completed</span>`;
      }

      tr.innerHTML = `
        <td style="font-weight: 700; color: var(--accent-secondary);">${m.id}</td>
        <td>
          <div style="font-weight: 600;">${vehicle ? vehicle.name : 'Unknown'}</div>
          <span style="font-size: 0.75rem; color: var(--text-muted);">Cap Limit: ${vehicle ? vehicle.capacity.toLocaleString() : 'N/A'} kg</span>
        </td>
        <td>${m.date}</td>
        <td>
          <div style="max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${m.description}">
            ${m.description}
          </div>
        </td>
        <td>
          <span class="badge ${m.status === 'Active' ? 'in-shop' : 'completed'}">
            ${m.status === 'Active' ? 'In Shop' : 'Completed'}
          </span>
        </td>
        <td>
          ${actionButtons}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // --- TOAST NOTIFICATION SYSTEM ---
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const iconName = {
      success: 'check-circle',
      error: 'alert-circle',
      info: 'info',
      warning: 'wrench'
    }[type] || 'info';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <div class="toast-content">${message}</div>
    `;

    container.appendChild(toast);
    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Auto-remove after 4 seconds
    setTimeout(() => {
      toast.classList.add('toast-fadeout');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 4000);
  }
}

// Instantiate and attach globally
window.app = new FleetApp();
