import { initialVehicles, initialDrivers } from './mockData.js';

// ==========================================================================
// State Management & Persistence
// ==========================================================================

class FleetDatabase {
  constructor() {
    this.vehicles = this.load('vehicles', initialVehicles);
    this.drivers = this.load('drivers', initialDrivers);
  }

  load(key, fallback) {
    const data = localStorage.getItem(key);
    if (!data) {
      this.save(key, fallback);
      return JSON.parse(JSON.stringify(fallback)); // deep copy
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error(`Error parsing localStorage for ${key}`, e);
      return fallback;
    }
  }

  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Vehicles CRUD
  getVehicles() {
    return this.vehicles;
  }

  getVehicleById(id) {
    return this.vehicles.find(v => v.id === id);
  }

  addVehicle(vehicle) {
    vehicle.id = 'v-' + Date.now();
    this.vehicles.push(vehicle);
    this.save('vehicles', this.vehicles);
    return vehicle;
  }

  updateVehicle(id, updatedData) {
    const index = this.vehicles.findIndex(v => v.id === id);
    if (index !== -1) {
      this.vehicles[index] = { ...this.vehicles[index], ...updatedData };
      this.save('vehicles', this.vehicles);
      return this.vehicles[index];
    }
    return null;
  }

  deleteVehicle(id) {
    const initialLength = this.vehicles.length;
    this.vehicles = this.vehicles.filter(v => v.id !== id);
    this.save('vehicles', this.vehicles);
    return this.vehicles.length !== initialLength;
  }

  // Drivers CRUD
  getDrivers() {
    return this.drivers;
  }

  getDriverById(id) {
    return this.drivers.find(d => d.id === id);
  }

  addDriver(driver) {
    driver.id = 'd-' + Date.now();
    this.drivers.push(driver);
    this.save('drivers', this.drivers);
    return driver;
  }

  updateDriver(id, updatedData) {
    const index = this.drivers.findIndex(d => d.id === id);
    if (index !== -1) {
      this.drivers[index] = { ...this.drivers[index], ...updatedData };
      this.save('drivers', this.drivers);
      return this.drivers[index];
    }
    return null;
  }

  deleteDriver(id) {
    const initialLength = this.drivers.length;
    this.drivers = this.drivers.filter(d => d.id !== id);
    this.save('drivers', this.drivers);
    return this.drivers.length !== initialLength;
  }
}

const db = new FleetDatabase();

// ==========================================================================
// Theme Management
// ==========================================================================

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  const toggleBtn = document.getElementById('theme-toggle');
  toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateChartThemes(newTheme);
  });
}

// ==========================================================================
// Router & Page Navigation
// ==========================================================================

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const viewPanes = document.querySelectorAll('.view-pane');
  const pageTitle = document.getElementById('page-title');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetView = item.getAttribute('data-target');
      
      // Update sidebar nav states
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Toggle view pane visibility
      viewPanes.forEach(pane => {
        if (pane.id === targetView) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });

      // Update Page Title in Header
      if (targetView === 'dashboard-view') {
        pageTitle.textContent = 'Dashboard Overview';
        renderDashboard();
      } else if (targetView === 'vehicles-view') {
        pageTitle.textContent = 'Vehicle Fleet Management';
        renderVehiclesTable();
      } else if (targetView === 'drivers-view') {
        pageTitle.textContent = 'Driver Management';
        renderDriversTable();
      }
    });
  });

  // Set current date in header
  const headerTime = document.getElementById('header-time');
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  headerTime.textContent = new Date().toLocaleDateString('en-US', options);
}

// ==========================================================================
// Toast Notification Engine
// ==========================================================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconName = 'check-circle';
  if (type === 'warning') iconName = 'alert-triangle';
  if (type === 'danger') iconName = 'x-circle';

  toast.innerHTML = `
    <div class="toast-icon">
      <i data-lucide="${iconName}"></i>
    </div>
    <span class="toast-message">${message}</span>
  `;
  
  container.appendChild(toast);
  lucide.createIcons();

  // Remove toast after animation
  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

// ==========================================================================
// Modal Window Engine (Form / Details / Delete Confirm)
// ==========================================================================

let activeConfirmCallback = null;

function openModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.add('active');
  }
}

function closeModal(modalId) {
  const overlay = document.getElementById(modalId);
  if (overlay) {
    overlay.classList.remove('active');
  }
}

function showConfirmModal(title, message, onConfirm) {
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-message').textContent = message;
  
  activeConfirmCallback = onConfirm;
  openModal('confirm-modal');
}

function initModalHandlers() {
  // Setup overlay click to close modals (except confirmation modal)
  document.querySelectorAll('.modal-overlay:not(.confirm-overlay)').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  // Vehicle Modal Close triggers
  document.getElementById('close-vehicle-modal').addEventListener('click', () => closeModal('vehicle-modal'));
  document.getElementById('btn-cancel-vehicle').addEventListener('click', () => closeModal('vehicle-modal'));

  // Driver Modal Close triggers
  document.getElementById('close-driver-modal').addEventListener('click', () => closeModal('driver-modal'));
  document.getElementById('btn-cancel-driver').addEventListener('click', () => closeModal('driver-modal'));

  // Details Modal Close triggers
  document.getElementById('close-details-modal').addEventListener('click', () => closeModal('details-modal'));
  document.getElementById('btn-close-details').addEventListener('click', () => closeModal('details-modal'));

  // Confirm Modal triggers
  document.getElementById('btn-confirm-cancel').addEventListener('click', () => {
    closeModal('confirm-modal');
    activeConfirmCallback = null;
  });
  document.getElementById('btn-confirm-ok').addEventListener('click', () => {
    if (activeConfirmCallback) {
      activeConfirmCallback();
    }
    closeModal('confirm-modal');
    activeConfirmCallback = null;
  });
}

// ==========================================================================
// Form Validations
// ==========================================================================

function validateField(inputElement, validationFn, errorId) {
  const isValid = validationFn(inputElement.value);
  const formGroup = inputElement.closest('.form-group');
  if (isValid) {
    formGroup.classList.remove('invalid');
  } else {
    formGroup.classList.add('invalid');
  }
  return isValid;
}

function initFormValidations() {
  // Clear error highlight on input
  document.querySelectorAll('.form-group input, .form-group select').forEach(element => {
    element.addEventListener('input', () => {
      element.closest('.form-group').classList.remove('invalid');
    });
    element.addEventListener('change', () => {
      element.closest('.form-group').classList.remove('invalid');
    });
  });
}

// ==========================================================================
// Dashboard Calculations & Charts Rendering
// ==========================================================================

let vehicleStatusChartInstance = null;
let driverSafetyChartInstance = null;

function getChartColors(theme) {
  if (theme === 'dark') {
    return {
      text: '#9ca3af',
      grid: '#374151',
      bg: '#1f2937'
    };
  } else {
    return {
      text: '#4b5563',
      grid: '#e5e7eb',
      bg: '#ffffff'
    };
  }
}

function updateChartThemes(theme) {
  const chartColors = getChartColors(theme);
  Chart.defaults.color = chartColors.text;
  
  if (vehicleStatusChartInstance) {
    vehicleStatusChartInstance.options.plugins.legend.labels.color = chartColors.text;
    vehicleStatusChartInstance.update();
  }
  
  if (driverSafetyChartInstance) {
    driverSafetyChartInstance.options.scales.x.grid.color = chartColors.grid;
    driverSafetyChartInstance.options.scales.x.ticks.color = chartColors.text;
    driverSafetyChartInstance.options.scales.y.grid.color = chartColors.grid;
    driverSafetyChartInstance.options.scales.y.ticks.color = chartColors.text;
    driverSafetyChartInstance.options.plugins.legend.labels.color = chartColors.text;
    driverSafetyChartInstance.update();
  }
}

function renderDashboard() {
  const vehicles = db.getVehicles();
  const drivers = db.getDrivers();

  // Summary Metrics calculations
  const totalVehicles = vehicles.length;
  const activeVehicles = vehicles.filter(v => v.status === 'Active').length;
  const totalDrivers = drivers.length;
  
  const avgSafetyScore = drivers.length > 0
    ? Math.round(drivers.reduce((acc, curr) => acc + Number(curr.safetyScore), 0) / drivers.length)
    : 0;

  // Render text metrics
  document.getElementById('stat-total-vehicles').textContent = totalVehicles;
  document.getElementById('stat-active-vehicles').textContent = activeVehicles;
  document.getElementById('stat-total-drivers').textContent = totalDrivers;
  document.getElementById('stat-avg-safety').textContent = `${avgSafetyScore}%`;

  // Draw or update charts
  renderVehicleStatusChart(vehicles);
  renderDriverSafetyChart(drivers);

  // Maintenance alerts (Odometer > 100k OR In Maintenance / Out of Service)
  renderMaintenanceAlerts(vehicles);

  // Driver License Expiry warnings (expired or expiring within 180 days)
  renderLicenseExpiryAlerts(drivers);
}

function renderVehicleStatusChart(vehicles) {
  const canvas = document.getElementById('vehicleStatusChart');
  if (!canvas) return;

  const active = vehicles.filter(v => v.status === 'Active').length;
  const maintenance = vehicles.filter(v => v.status === 'In Maintenance').length;
  const oos = vehicles.filter(v => v.status === 'Out of Service').length;

  const currentTheme = document.documentElement.getAttribute('data-theme');
  const chartColors = getChartColors(currentTheme);

  if (vehicleStatusChartInstance) {
    vehicleStatusChartInstance.data.datasets[0].data = [active, maintenance, oos];
    vehicleStatusChartInstance.update();
  } else {
    vehicleStatusChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Active', 'In Maintenance', 'Out of Service'],
        datasets: [{
          data: [active, maintenance, oos],
          backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
          borderColor: chartColors.bg,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: chartColors.text,
              font: { family: 'Plus Jakarta Sans', size: 12 }
            }
          }
        }
      }
    });
  }
}

function renderDriverSafetyChart(drivers) {
  const canvas = document.getElementById('driverSafetyChart');
  if (!canvas) return;

  const excellent = drivers.filter(d => d.safetyScore >= 90).length;
  const good = drivers.filter(d => d.safetyScore >= 75 && d.safetyScore < 90).length;
  const risk = drivers.filter(d => d.safetyScore < 75).length;

  const currentTheme = document.documentElement.getAttribute('data-theme');
  const chartColors = getChartColors(currentTheme);

  if (driverSafetyChartInstance) {
    driverSafetyChartInstance.data.datasets[0].data = [excellent, good, risk];
    driverSafetyChartInstance.update();
  } else {
    driverSafetyChartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Excellent (90-100)', 'Good (75-89)', 'Needs Attention (<75)'],
        datasets: [{
          label: 'Number of Drivers',
          data: [excellent, good, risk],
          backgroundColor: ['#10b981', '#3b82f6', '#ef4444'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { color: chartColors.grid },
            ticks: { color: chartColors.text, font: { family: 'Plus Jakarta Sans' } }
          },
          y: {
            grid: { color: chartColors.grid },
            ticks: { color: chartColors.text, precision: 0, font: { family: 'Plus Jakarta Sans' } }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }
}

function renderMaintenanceAlerts(vehicles) {
  const container = document.getElementById('maintenance-alerts-list');
  container.innerHTML = '';

  const flagged = vehicles.filter(v => 
    v.status === 'In Maintenance' || 
    v.status === 'Out of Service' || 
    v.odometer >= 100000
  );

  if (flagged.length === 0) {
    container.innerHTML = '<div class="alert-item"><span style="color: var(--text-muted)">All vehicles cleared for operations.</span></div>';
    return;
  }

  flagged.forEach(v => {
    let alertClass = 'warning';
    let iconName = 'alert-circle';
    let label = 'Attention';

    if (v.status === 'Out of Service') {
      alertClass = 'danger';
      iconName = 'x-octagon';
      label = 'Grounded';
    } else if (v.status === 'In Maintenance') {
      alertClass = 'warning';
      iconName = 'wrench';
      label = 'In Shop';
    } else if (v.odometer >= 100000) {
      alertClass = 'warning';
      iconName = 'milestone';
      label = 'High Mileage';
    }

    const item = document.createElement('div');
    item.className = 'alert-item';
    item.innerHTML = `
      <div class="alert-left ${alertClass}">
        <i data-lucide="${iconName}"></i>
        <div class="alert-desc">
          <strong>${v.registrationNumber} (${v.model})</strong>
          <span class="alert-meta">${v.type} • Odo: ${v.odometer.toLocaleString()} km</span>
        </div>
      </div>
      <span class="badge ${v.status === 'Out of Service' ? 'badge-danger' : 'badge-warning'}">${label}</span>
    `;
    container.appendChild(item);
  });
  lucide.createIcons();
}

function renderLicenseExpiryAlerts(drivers) {
  const container = document.getElementById('license-expiry-list');
  container.innerHTML = '';

  const referenceDate = new Date('2026-07-12'); // Simulation date matching local time
  const alertThreshold = 180 * 24 * 60 * 60 * 1000; // 180 days in ms

  const flagged = drivers.map(d => {
    const expDate = new Date(d.expiryDate);
    const diffTime = expDate - referenceDate;
    const isExpired = diffTime < 0;
    const isNear = diffTime >= 0 && diffTime <= alertThreshold;
    return { ...d, isExpired, isNear, diffDays: Math.ceil(diffTime / (24 * 60 * 60 * 1000)) };
  }).filter(d => d.isExpired || d.isNear);

  if (flagged.length === 0) {
    container.innerHTML = '<div class="alert-item"><span style="color: var(--text-muted)">All driver licenses up to date.</span></div>';
    return;
  }

  flagged.sort((a, b) => a.diffDays - b.diffDays).forEach(d => {
    const alertClass = d.isExpired ? 'danger' : 'warning';
    const iconName = d.isExpired ? 'user-x' : 'user-check';
    const relativeText = d.isExpired ? 'EXPIRED' : `Expires in ${d.diffDays} days`;

    const item = document.createElement('div');
    item.className = 'alert-item';
    item.innerHTML = `
      <div class="alert-left ${alertClass}">
        <i data-lucide="${iconName}"></i>
        <div class="alert-desc">
          <strong>${d.name}</strong>
          <span class="alert-meta">License: ${d.licenseNumber} • Expiry: ${d.expiryDate}</span>
        </div>
      </div>
      <span class="badge ${d.isExpired ? 'badge-danger' : 'badge-warning'}">${relativeText}</span>
    `;
    container.appendChild(item);
  });
  lucide.createIcons();
}

// ==========================================================================
// Vehicle Management: CRUD & Filters
// ==========================================================================

let currentVehicleSortField = 'registrationNumber';
let currentVehicleSortAsc = true;

function initVehicleControls() {
  document.getElementById('btn-add-vehicle').addEventListener('click', () => {
    document.getElementById('vehicle-form').reset();
    document.getElementById('vehicle-id').value = '';
    document.getElementById('vehicle-modal-title').textContent = 'Add Vehicle';
    document.querySelectorAll('.form-group').forEach(fg => fg.classList.remove('invalid'));
    openModal('vehicle-modal');
  });

  // Search input event
  document.getElementById('vehicle-search').addEventListener('input', renderVehiclesTable);
  
  // Filter selects events
  document.getElementById('vehicle-filter-type').addEventListener('change', renderVehiclesTable);
  document.getElementById('vehicle-filter-status').addEventListener('change', renderVehiclesTable);

  // Sorting header triggers
  document.querySelectorAll('#vehicles-view th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (currentVehicleSortField === field) {
        currentVehicleSortAsc = !currentVehicleSortAsc;
      } else {
        currentVehicleSortField = field;
        currentVehicleSortAsc = true;
      }
      
      // Update header arrow symbols visual
      updateSortHeaders('#vehicles-view th.sortable', field, currentVehicleSortAsc);
      renderVehiclesTable();
    });
  });

  // Submit handler
  document.getElementById('vehicle-form').addEventListener('submit', handleVehicleFormSubmit);
}

function updateSortHeaders(selector, field, asc) {
  document.querySelectorAll(selector).forEach(th => {
    const isCurrent = th.getAttribute('data-sort') === field;
    const icon = th.querySelector('i');
    if (icon) {
      if (isCurrent) {
        icon.setAttribute('data-lucide', asc ? 'chevron-up' : 'chevron-down');
      } else {
        icon.setAttribute('data-lucide', 'chevrons-up-down');
      }
    }
  });
  lucide.createIcons();
}

function handleVehicleFormSubmit(e) {
  e.preventDefault();
  
  const idEl = document.getElementById('vehicle-id');
  const regEl = document.getElementById('v-reg');
  const modelEl = document.getElementById('v-model');
  const typeEl = document.getElementById('v-type');
  const capacityEl = document.getElementById('v-capacity');
  const odoEl = document.getElementById('v-odometer');
  const statusEl = document.getElementById('v-status');

  // Perform validations
  const isRegValid = validateField(regEl, val => val.trim().length > 0);
  const isModelValid = validateField(modelEl, val => val.trim().length > 0);
  const isTypeValid = validateField(typeEl, val => val !== '');
  const isCapacityValid = validateField(capacityEl, val => val.trim().length > 0);
  const isOdoValid = validateField(odoEl, val => val !== '' && !isNaN(Number(val)) && Number(val) >= 0);

  if (!isRegValid || !isModelValid || !isTypeValid || !isCapacityValid || !isOdoValid) {
    showToast('Please correct form errors.', 'warning');
    return;
  }

  const formData = {
    registrationNumber: regEl.value.trim().toUpperCase(),
    model: modelEl.value.trim(),
    type: typeEl.value,
    capacity: capacityEl.value.trim(),
    odometer: Number(odoEl.value),
    status: statusEl.value
  };

  const existingId = idEl.value;
  if (existingId) {
    // Edit mode
    db.updateVehicle(existingId, formData);
    showToast(`Vehicle ${formData.registrationNumber} updated successfully.`);
  } else {
    // Add mode
    db.addVehicle(formData);
    showToast(`Vehicle ${formData.registrationNumber} added successfully.`);
  }

  closeModal('vehicle-modal');
  renderVehiclesTable();
}

function renderVehiclesTable() {
  const tbody = document.getElementById('vehicles-table-body');
  const emptyState = document.getElementById('vehicles-empty');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('vehicle-search').value.toLowerCase().trim();
  const filterType = document.getElementById('vehicle-filter-type').value;
  const filterStatus = document.getElementById('vehicle-filter-status').value;

  let list = [...db.getVehicles()];

  // Search filter
  if (searchVal) {
    list = list.filter(v => 
      v.registrationNumber.toLowerCase().includes(searchVal) ||
      v.model.toLowerCase().includes(searchVal)
    );
  }

  // Type filter
  if (filterType) {
    list = list.filter(v => v.type === filterType);
  }

  // Status filter
  if (filterStatus) {
    list = list.filter(v => v.status === filterStatus);
  }

  // Sorting
  list.sort((a, b) => {
    let valA = a[currentVehicleSortField];
    let valB = b[currentVehicleSortField];

    if (typeof valA === 'string') {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return currentVehicleSortAsc ? -1 : 1;
    if (valA > valB) return currentVehicleSortAsc ? 1 : -1;
    return 0;
  });

  if (list.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  list.forEach(v => {
    let statusClass = 'badge-neutral';
    if (v.status === 'Active') statusClass = 'badge-active';
    else if (v.status === 'In Maintenance') statusClass = 'badge-warning';
    else if (v.status === 'Out of Service') statusClass = 'badge-danger';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${v.registrationNumber}</strong></td>
      <td>${v.model}</td>
      <td>${v.type}</td>
      <td>${v.capacity}</td>
      <td>${v.odometer.toLocaleString()} km</td>
      <td><span class="badge ${statusClass}">${v.status}</span></td>
      <td class="actions-cell">
        <button class="btn-icon view-btn" data-id="${v.id}" title="View Details"><i data-lucide="eye"></i></button>
        <button class="btn-icon edit-btn" data-id="${v.id}" title="Edit"><i data-lucide="edit-3"></i></button>
        <button class="btn-icon delete-btn" data-id="${v.id}" title="Delete"><i data-lucide="trash-2"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  lucide.createIcons();
  attachVehicleRowActionHandlers();
}

function attachVehicleRowActionHandlers() {
  // View Details trigger
  document.querySelectorAll('#vehicles-view .view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = db.getVehicleById(btn.getAttribute('data-id'));
      if (v) {
        document.getElementById('details-modal-title').textContent = 'Vehicle Details';
        document.getElementById('details-modal-body').innerHTML = `
          <div class="details-grid-item">
            <span class="details-label">Registration Number</span>
            <span class="details-value">${v.registrationNumber}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Model Name</span>
            <span class="details-value">${v.model}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Body Type</span>
            <span class="details-value">${v.type}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Payload/Passenger Capacity</span>
            <span class="details-value">${v.capacity}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Odometer Reading</span>
            <span class="details-value">${v.odometer.toLocaleString()} km</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Operational Status</span>
            <span class="details-value">${v.status}</span>
          </div>
        `;
        openModal('details-modal');
      }
    });
  });

  // Edit triggers
  document.querySelectorAll('#vehicles-view .edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = db.getVehicleById(btn.getAttribute('data-id'));
      if (v) {
        document.getElementById('vehicle-id').value = v.id;
        document.getElementById('v-reg').value = v.registrationNumber;
        document.getElementById('v-model').value = v.model;
        document.getElementById('v-type').value = v.type;
        document.getElementById('v-capacity').value = v.capacity;
        document.getElementById('v-odometer').value = v.odometer;
        document.getElementById('v-status').value = v.status;
        
        document.getElementById('vehicle-modal-title').textContent = 'Edit Vehicle';
        document.querySelectorAll('.form-group').forEach(fg => fg.classList.remove('invalid'));
        openModal('vehicle-modal');
      }
    });
  });

  // Delete triggers
  document.querySelectorAll('#vehicles-view .delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const v = db.getVehicleById(btn.getAttribute('data-id'));
      if (v) {
        showConfirmModal(
          'Delete Vehicle',
          `Are you sure you want to remove ${v.registrationNumber} (${v.model})?`,
          () => {
            db.deleteVehicle(v.id);
            showToast(`Vehicle ${v.registrationNumber} was deleted.`, 'danger');
            renderVehiclesTable();
          }
        );
      }
    });
  });
}

// ==========================================================================
// Driver Management: CRUD & Filters
// ==========================================================================

let currentDriverSortField = 'name';
let currentDriverSortAsc = true;

function initDriverControls() {
  document.getElementById('btn-add-driver').addEventListener('click', () => {
    document.getElementById('driver-form').reset();
    document.getElementById('driver-id').value = '';
    document.getElementById('driver-modal-title').textContent = 'Add Driver';
    document.querySelectorAll('.form-group').forEach(fg => fg.classList.remove('invalid'));
    openModal('driver-modal');
  });

  // Search input event
  document.getElementById('driver-search').addEventListener('input', renderDriversTable);
  
  // Filter selects events
  document.getElementById('driver-filter-status').addEventListener('change', renderDriversTable);
  document.getElementById('driver-filter-score').addEventListener('change', renderDriversTable);

  // Sorting header triggers
  document.querySelectorAll('#drivers-view th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.getAttribute('data-sort');
      if (currentDriverSortField === field) {
        currentDriverSortAsc = !currentDriverSortAsc;
      } else {
        currentDriverSortField = field;
        currentDriverSortAsc = true;
      }
      
      // Update header arrow symbols visual
      updateSortHeaders('#drivers-view th.sortable', field, currentDriverSortAsc);
      renderDriversTable();
    });
  });

  // Submit handler
  document.getElementById('driver-form').addEventListener('submit', handleDriverFormSubmit);
}

function handleDriverFormSubmit(e) {
  e.preventDefault();
  
  const idEl = document.getElementById('driver-id');
  const nameEl = document.getElementById('d-name');
  const licenseEl = document.getElementById('d-license');
  const expiryEl = document.getElementById('d-expiry');
  const safetyEl = document.getElementById('d-safety');
  const statusEl = document.getElementById('d-status');

  // Perform validations
  const isNameValid = validateField(nameEl, val => val.trim().length > 0);
  const isLicenseValid = validateField(licenseEl, val => val.trim().length > 0);
  const isExpiryValid = validateField(expiryEl, val => val !== '');
  const isSafetyValid = validateField(safetyEl, val => val !== '' && !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100);

  if (!isNameValid || !isLicenseValid || !isExpiryValid || !isSafetyValid) {
    showToast('Please correct form errors.', 'warning');
    return;
  }

  const formData = {
    name: nameEl.value.trim(),
    licenseNumber: licenseEl.value.trim().toUpperCase(),
    expiryDate: expiryEl.value,
    safetyScore: Number(safetyEl.value),
    status: statusEl.value
  };

  const existingId = idEl.value;
  if (existingId) {
    // Edit mode
    db.updateDriver(existingId, formData);
    showToast(`Driver ${formData.name} updated successfully.`);
  } else {
    // Add mode
    db.addDriver(formData);
    showToast(`Driver ${formData.name} added successfully.`);
  }

  closeModal('driver-modal');
  renderDriversTable();
}

function renderDriversTable() {
  const tbody = document.getElementById('drivers-table-body');
  const emptyState = document.getElementById('drivers-empty');
  tbody.innerHTML = '';

  const searchVal = document.getElementById('driver-search').value.toLowerCase().trim();
  const filterStatus = document.getElementById('driver-filter-status').value;
  const filterScore = document.getElementById('driver-filter-score').value;

  let list = [...db.getDrivers()];

  // Search filter
  if (searchVal) {
    list = list.filter(d => 
      d.name.toLowerCase().includes(searchVal) ||
      d.licenseNumber.toLowerCase().includes(searchVal)
    );
  }

  // Status filter
  if (filterStatus) {
    list = list.filter(d => d.status === filterStatus);
  }

  // Safety Score tier filter
  if (filterScore) {
    if (filterScore === 'excellent') {
      list = list.filter(d => d.safetyScore >= 90);
    } else if (filterScore === 'good') {
      list = list.filter(d => d.safetyScore >= 75 && d.safetyScore < 90);
    } else if (filterScore === 'risk') {
      list = list.filter(d => d.safetyScore < 75);
    }
  }

  // Sorting
  list.sort((a, b) => {
    let valA = a[currentDriverSortField];
    let valB = b[currentDriverSortField];

    if (typeof valA === 'string') {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return currentDriverSortAsc ? -1 : 1;
    if (valA > valB) return currentDriverSortAsc ? 1 : -1;
    return 0;
  });

  if (list.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }

  list.forEach(d => {
    let statusClass = 'badge-neutral';
    if (d.status === 'Active') statusClass = 'badge-active';
    else if (d.status === 'Off Duty') statusClass = 'badge-neutral';
    else if (d.status === 'Suspended') statusClass = 'badge-danger';

    // Safety score color
    let scoreClass = 'badge-neutral';
    if (d.safetyScore >= 90) scoreClass = 'badge-active';
    else if (d.safetyScore >= 75) scoreClass = 'badge-warning';
    else scoreClass = 'badge-danger';

    // Format Expiry alert
    const referenceDate = new Date('2026-07-12');
    const expDate = new Date(d.expiryDate);
    const isExpired = expDate < referenceDate;
    let dateColor = '';
    if (isExpired) {
      dateColor = 'style="color: var(--color-danger); font-weight: bold;"';
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${d.name}</strong></td>
      <td>${d.licenseNumber}</td>
      <td ${dateColor}>${d.expiryDate} ${isExpired ? '(Expired)' : ''}</td>
      <td><span class="badge ${scoreClass}">${d.safetyScore}%</span></td>
      <td><span class="badge ${statusClass}">${d.status}</span></td>
      <td class="actions-cell">
        <button class="btn-icon view-btn" data-id="${d.id}" title="View Details"><i data-lucide="eye"></i></button>
        <button class="btn-icon edit-btn" data-id="${d.id}" title="Edit"><i data-lucide="edit-3"></i></button>
        <button class="btn-icon delete-btn" data-id="${d.id}" title="Delete"><i data-lucide="trash-2"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  lucide.createIcons();
  attachDriverRowActionHandlers();
}

function attachDriverRowActionHandlers() {
  // View Details trigger
  document.querySelectorAll('#drivers-view .view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = db.getDriverById(btn.getAttribute('data-id'));
      if (d) {
        document.getElementById('details-modal-title').textContent = 'Driver Details';
        document.getElementById('details-modal-body').innerHTML = `
          <div class="details-grid-item">
            <span class="details-label">Driver Name</span>
            <span class="details-value">${d.name}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Driver License No.</span>
            <span class="details-value">${d.licenseNumber}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">License Expiry Date</span>
            <span class="details-value">${d.expiryDate}</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Safety Score Performance</span>
            <span class="details-value">${d.safetyScore}%</span>
          </div>
          <div class="details-grid-item">
            <span class="details-label">Active Status</span>
            <span class="details-value">${d.status}</span>
          </div>
        `;
        openModal('details-modal');
      }
    });
  });

  // Edit triggers
  document.querySelectorAll('#drivers-view .edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = db.getDriverById(btn.getAttribute('data-id'));
      if (d) {
        document.getElementById('driver-id').value = d.id;
        document.getElementById('d-name').value = d.name;
        document.getElementById('d-license').value = d.licenseNumber;
        document.getElementById('d-expiry').value = d.expiryDate;
        document.getElementById('d-safety').value = d.safetyScore;
        document.getElementById('d-status').value = d.status;
        
        document.getElementById('driver-modal-title').textContent = 'Edit Driver';
        document.querySelectorAll('.form-group').forEach(fg => fg.classList.remove('invalid'));
        openModal('driver-modal');
      }
    });
  });

  // Delete triggers
  document.querySelectorAll('#drivers-view .delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = db.getDriverById(btn.getAttribute('data-id'));
      if (d) {
        showConfirmModal(
          'Delete Driver',
          `Are you sure you want to remove ${d.name}?`,
          () => {
            db.deleteDriver(d.id);
            showToast(`Driver ${d.name} was deleted.`, 'danger');
            renderDriversTable();
          }
        );
      }
    });
  });
}

// ==========================================================================
// Initialization
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initModalHandlers();
  initFormValidations();
  
  initVehicleControls();
  initDriverControls();

  // Load dashboard view initially
  renderDashboard();

  // Render initial icons
  lucide.createIcons();
});
