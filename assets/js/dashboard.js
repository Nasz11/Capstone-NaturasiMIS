/* =====================================================
   NaturasiMIS Dashboard Script - CLEANED & DEDUPLICATED
   Removed unnecessary code, merged only true duplicates
   All functionality preserved
===================================================== */

/* ===============================
   🔐 RBAC CONFIGURATION
=============================== */
const permissions = {
  "admin": {
    manageUsers: true, assignRoles: true, accessDashboard: true, manageInventory: true,
    manageProduction: true, manageBatches: true, viewReports: true, viewAuditLogs: true,
    editSystemConfig: true, deleteRecords: true, overrideErrors: true,
    pages: ["dashboard.html", "inventory.html", "production.html", "batches.html", "reports.html", "users.html", "settings.html", "logs.html"]
  },
  "inventory": {
    manageUsers: false, assignRoles: false, accessDashboard: true, manageInventory: true,
    manageProduction: false, manageBatches: false, viewReports: true, viewAuditLogs: false,
    editSystemConfig: false, deleteRecords: false, overrideErrors: false,
    pages: ["dashboard.html", "inventory.html", "reports.html"]
  },
  "production": {
    manageUsers: false, assignRoles: false, accessDashboard: true, manageInventory: false,
    manageProduction: true, manageBatches: true, viewReports: true, viewAuditLogs: false,
    editSystemConfig: false, deleteRecords: false, overrideErrors: false,
    pages: ["dashboard.html", "production.html", "batches.html", "reports.html"]
  },
  "manager": {
    manageUsers: false, assignRoles: false, accessDashboard: true, manageInventory: false,
    manageProduction: false, manageBatches: false, viewReports: true, viewAuditLogs: false,
    editSystemConfig: false, deleteRecords: false, overrideErrors: false,
    pages: ["dashboard.html", "reports.html"]
  }
};

// ======= UTILITY FUNCTIONS =======
const hasPermission = (perm) => permissions[localStorage.getItem("userRole")]?.[perm] ?? false;
const hasPageAccess = (page) => permissions[localStorage.getItem("userRole")]?.pages?.includes(page) ?? false;
const toggleElements = (sel, show = true) => document.querySelectorAll(sel).forEach(el => el.style.display = show ? "" : "none");
const disableElements = (sel) => document.querySelectorAll(sel).forEach(el => {
  el.disabled = true; el.style.opacity = "0.5"; el.style.cursor = "not-allowed";
  el.title = "You don't have permission for this action";
});
const escapeHtml = (text) => {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(text).replace(/[&<>"']/g, m => map[m]);
};

// ======= MODAL HELPERS - MERGED DUPLICATE SETUP =======
const openModal = (modal, focusEl = null) => {
  modal?.classList.add("active");
  document.body.classList.add("modal-open");
  if (focusEl) setTimeout(() => focusEl?.focus(), 120);
};

const closeModal = (modal) => {
  modal?.classList.remove("active");
  document.body.classList.remove("modal-open");
};

const setupModalClose = (modal, closeBtn) => {
  closeBtn?.addEventListener("click", () => closeModal(modal));
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(modal);
  });
};

// ======= PREVENT UNAUTHORIZED ACTION =======
const preventUnauthorizedAction = (e, perm, msg = "You don't have permission for this action") => {
  if (!hasPermission(perm)) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    showFloatingAlert(msg, "error");
    return true;
  }
  return false;
};

// ======= PAGE ACCESS CONTROL =======
const currentPage = window.location.pathname.split("/").pop();
const userRole = localStorage.getItem("userRole");
const isLoggedIn = localStorage.getItem("loggedInUser") || sessionStorage.getItem("loggedInUser");

if (!isLoggedIn) window.location.href = "/login_page.html";
const protectedPages = ["dashboard.html", "inventory.html", "production.html", "batches.html", "reports.html", "users.html", "settings.html", "logs.html"];
if (protectedPages.includes(currentPage) && (!userRole || !hasPageAccess(currentPage))) {
  alert("You don't have permission to access this page.");
  window.location.href = "/dashboard.html";
}

// ======= APPLY RBAC ON PAGE LOAD =======
function applyRBAC() {
  const username = localStorage.getItem("loggedInUser");
  const roleDisplay = userRole?.charAt(0).toUpperCase() + userRole?.slice(1);
  
  const welcomeMsg = document.getElementById("welcome-message");
  if (welcomeMsg) welcomeMsg.innerHTML = `Welcome, <span>${username}</span> (${roleDisplay})`;
  
  const userDisplayName = document.getElementById("userDisplayName");
  if (userDisplayName) userDisplayName.textContent = username;

  document.querySelectorAll(".sidebar nav ul li").forEach(li => {
    const href = li.querySelector("a")?.getAttribute("href");
    const page = href?.replace("/", "");
    if (page && !hasPageAccess(page)) li.style.display = "none";
  });

  if (!hasPermission("manageUsers")) toggleElements("#usersSection, #openAddUser, .user-actions", false);
  if (!hasPermission("manageInventory")) toggleElements("#inventorySection, .inventory-add-btn", false);
  if (!hasPermission("manageProduction")) toggleElements("#productionSection, .production-add-btn", false);
  if (!hasPermission("manageBatches")) toggleElements(".batch-manage-btn", false);
  if (!hasPermission("viewReports")) toggleElements(".report-section, .view-reports-btn", false);
  if (!hasPermission("viewAuditLogs")) toggleElements(".audit-log-section, .view-audit-btn", false);
  if (!hasPermission("editSystemConfig")) toggleElements(".system-config-btn, .settings-section", false);
  if (!hasPermission("deleteRecords")) toggleElements(".delete-btn", false);
}

// ======= FLOATING ALERT =======
window.showFloatingAlert = function(message, type = "success") {
  const alert = document.createElement("div");
  alert.className = "floating-alert";
  const icons = { error: "✖", warning: "⚠", info: "ℹ", success: "✔" };
  const colors = { error: "#c62828", warning: "#f57c00", info: "#0288d1" };
  
  alert.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><strong style="font-size:1.2rem;">${icons[type]}</strong><div>${message}</div></div>`;
  if (colors[type]) alert.style.background = colors[type];
  
  document.body.appendChild(alert);
  requestAnimationFrame(() => alert.classList.add("show"));
  setTimeout(() => {
    alert.classList.remove("show");
    setTimeout(() => alert.remove(), 300);
  }, 3300);
};

// ===============================
// 📱 DOM READY EVENT
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  applyRBAC();

  /* ===== PROFILE DROPDOWN ===== */
  const adminTrigger = document.querySelector(".admin-trigger");
  const dropdown = document.querySelector(".dropdown");

  adminTrigger?.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown?.classList.toggle("show");
    adminTrigger.classList.toggle("active");
  });

  document.addEventListener("click", (e) => {
    if (!adminTrigger?.contains(e.target) && !dropdown?.contains(e.target)) {
      dropdown?.classList.remove("show");
      adminTrigger?.classList.remove("active");
    }
  });

  /* ===== ACCOUNT SETTINGS ===== */
  const accountSettingsBtn = document.querySelector("#accountSettings");
  const accountSettingsModal = document.getElementById("accountSettingsModal");
  const closeAccountSettings = document.getElementById("closeAccountSettings");
  const accountSettingsForm = document.getElementById("accountSettingsForm");
  const profilePictureInput = document.getElementById("profilePictureInput");
  const profilePreview = document.getElementById("profilePreview");

  accountSettingsBtn?.addEventListener("click", () => {
    openModal(accountSettingsModal);
    dropdown?.classList.remove("show");
    adminTrigger?.classList.remove("active");

    const currentUser = localStorage.getItem("loggedInUser");
    const currentRole = localStorage.getItem("userRole");
    
    document.getElementById("accountUsername").textContent = currentUser || "User";
    document.getElementById("accountRole").textContent = currentRole ? currentRole.charAt(0).toUpperCase() + currentRole.slice(1) : "User";
    document.getElementById("settingsUsername").value = currentUser || "";
    document.getElementById("settingsEmail").value = localStorage.getItem("userEmail") || "";
    
    document.getElementById("settingsTheme").value = localStorage.getItem("userTheme") || "default";
    document.getElementById("settingsLanguage").value = localStorage.getItem("userLanguage") || "en";
    document.getElementById("settingsNotifications").checked = localStorage.getItem("userNotifications") !== "false";
    document.getElementById("settings2FA").checked = localStorage.getItem("user2FA") === "true";
  });

  setupModalClose(accountSettingsModal, closeAccountSettings);

  profilePictureInput?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showFloatingAlert("Image size must be less than 5MB", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      profilePreview.src = event.target.result;
      localStorage.setItem("userProfilePicture", event.target.result);
      const headerImg = document.querySelector(".admin-trigger img");
      if (headerImg) headerImg.src = event.target.result;
      showFloatingAlert("Profile picture updated", "success");
    };
    reader.readAsDataURL(file);
  });

  const savedProfilePic = localStorage.getItem("userProfilePicture");
  if (savedProfilePic) {
    if (profilePreview) profilePreview.src = savedProfilePic;
    const headerImg = document.querySelector(".admin-trigger img");
    if (headerImg) headerImg.src = savedProfilePic;
  }

  accountSettingsForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    const newUsername = document.getElementById("settingsUsername").value.trim();
    const newEmail = document.getElementById("settingsEmail").value.trim();
    const currentPassword = document.getElementById("settingsCurrentPassword").value;
    const newPassword = document.getElementById("settingsNewPassword").value;

    if (!newUsername) {
      showFloatingAlert("Username is required", "warning");
      return;
    }

    if (newEmail && !newEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      showFloatingAlert("Please enter a valid email address", "warning");
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        showFloatingAlert("Please enter current password to change password", "warning");
        return;
      }
      if (newPassword.length < 4) {
        showFloatingAlert("New password must be at least 4 characters", "warning");
        return;
      }
    }

    localStorage.setItem("loggedInUser", newUsername);
    if (newEmail) localStorage.setItem("userEmail", newEmail);
    localStorage.setItem("userTheme", document.getElementById("settingsTheme").value);
    localStorage.setItem("userLanguage", document.getElementById("settingsLanguage").value);
    localStorage.setItem("userNotifications", document.getElementById("settingsNotifications").checked);
    localStorage.setItem("user2FA", document.getElementById("settings2FA").checked);

    document.getElementById("accountUsername").textContent = newUsername;
    const userDisplayName = document.getElementById("userDisplayName");
    if (userDisplayName) userDisplayName.textContent = newUsername;
    
    const welcomeMsg = document.getElementById("welcome-message");
    if (welcomeMsg) {
      const role = localStorage.getItem("userRole");
      const roleDisplay = role ? role.charAt(0).toUpperCase() + role.slice(1) : "User";
      welcomeMsg.innerHTML = `Welcome, <span>${newUsername}</span> (${roleDisplay})`;
    }

    closeModal(accountSettingsModal);
    accountSettingsForm.reset();
    showFloatingAlert("Account settings saved successfully!", "success");
  });

  /* ===== LOGOUT MODAL & FUNCTION ===== */
  const logoutBtn = document.querySelector("#logoutBtn");
  const logoutModal = document.querySelector("#logoutModal");
  const cancelLogout = document.querySelector("#cancelLogout");
  const confirmLogout = document.querySelector("#confirmLogout");

  logoutBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(logoutModal);
    dropdown?.classList.remove("show");
  });

  cancelLogout?.addEventListener("click", () => closeModal(logoutModal));

  confirmLogout?.addEventListener("click", () => {
    // Add visual feedback
    confirmLogout.disabled = true;
    confirmLogout.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
    
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("userRole");
    sessionStorage.removeItem("loggedInUser");

    document.body.style.transition = "opacity 0.4s ease";
    document.body.style.opacity = "0";
    setTimeout(() => (window.location.href = "/login_page.html"), 400);
  });

  /* ===== PRODUCTION CHART ===== */
  const ctxProd = document.getElementById("productionChart");
  if (ctxProd) {
    new Chart(ctxProd, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Production (kg)",
          data: [400, 520, 480, 600, 550, 700, 650],
          borderColor: "#1a6b47",
          backgroundColor: "rgba(26,107,71,0.25)",
          fill: true,
          tension: 0.4,
        }],
      },
      options: { responsive: true, maintainAspectRatio: true, scales: { y: { beginAtZero: true } } }
    });
  }

  /* ===== REPORTS CHART ===== */
  const ctxReport = document.getElementById("reportChart");
  if (ctxReport) {
    const reportChart = new Chart(ctxReport, {
      type: "bar",
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          { label: "Production (kg)", data: [500, 700, 800, 900, 850, 950], backgroundColor: "rgba(26, 107, 71, 0.7)" },
          { label: "Inventory (kg)", data: [400, 650, 780, 820, 800, 870], backgroundColor: "rgba(14, 71, 45, 0.5)" }
        ],
      },
      options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: "top" } }, scales: { y: { beginAtZero: true } } }
    });

    document.querySelector("#generateReport")?.addEventListener("click", () => {
      if (!hasPermission("viewReports")) {
        showFloatingAlert("You don't have permission to generate reports", "error");
        return;
      }
      reportChart.data.datasets.forEach((dataset) => {
        dataset.data = dataset.data.map(() => Math.floor(Math.random() * 1000));
      });
      reportChart.update();
      showFloatingAlert("Report generated successfully", "success");
    });
  }

  /* ===== LOW STOCK MODAL ===== */
  const lowStockCard = document.getElementById("lowStockCard");
  const lowStockModal = document.getElementById("lowStockModal");
  const closeLowStock = document.getElementById("closeLowStock");
  const viewHistory = document.getElementById("viewHistory");

  if (lowStockCard && lowStockModal) {
    lowStockCard.addEventListener("click", () => openModal(lowStockModal));
  }

  closeLowStock?.addEventListener("click", () => closeModal(lowStockModal));

  viewHistory?.addEventListener("click", () => {
    closeModal(lowStockModal);
    const historyModal = document.getElementById("lowStockHistoryModal");
    if (historyModal) openModal(historyModal);
  });

  /* ===== MANAGE USERS ===== */
  const openAddUserBtn = document.getElementById("openAddUser");
  const addUserModal = document.getElementById("addUserModal");
  const closeAddUser = document.getElementById("closeAddUser");
  const saveAddUser = document.getElementById("saveAddUser");
  const editUserModal = document.getElementById("editUserModal");
  const closeEditUser = document.getElementById("closeEditUser");
  const saveEditUser = document.getElementById("saveEditUser");
  const resetPasswordBtn = document.getElementById("resetPasswordBtn");
  const usersTable = document.querySelector("#usersTable tbody");
  const deleteUserModal = document.getElementById("deleteUserModal");
  const cancelDeleteUser = document.getElementById("cancelDeleteUser");
  const confirmDeleteUser = document.getElementById("confirmDeleteUser");

  let currentDeleteUserRow = null;

  openAddUserBtn?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "manageUsers")) return;
    openModal(addUserModal, document.getElementById("add_username"));
  });

  closeAddUser?.addEventListener("click", () => closeModal(addUserModal));

  saveAddUser?.addEventListener("click", () => {
    if (!hasPermission("manageUsers")) {
      showFloatingAlert("You don't have permission to add users", "error");
      return;
    }

    const u = document.getElementById("add_username").value.trim();
    const r = document.getElementById("add_role").value.trim();
    const s = document.getElementById("add_status").value;

    if (!u || !r) return showFloatingAlert("Please enter username and role", "warning");

    const tr = document.createElement("tr");
    tr.dataset.username = u;
    tr.innerHTML = `
      <td class="td-username">${escapeHtml(u)}</td>
      <td class="td-role">${escapeHtml(r)}</td>
      <td class="td-status">
        <span class="status-tag ${s === "Active" ? "active" : "inactive"}">${s}</span>
      </td>
      <td class="actions-col">
        <button class="action-btn edit-btn"><i class="fas fa-pen"></i></button>
        <button class="action-btn delete-btn"><i class="fas fa-trash"></i></button>
      </td>`;
    usersTable?.appendChild(tr);
    closeModal(addUserModal);

    attachUserRowButtons();
    applyRBAC();
    showFloatingAlert("New user added successfully", "success");
    
    document.getElementById("add_username").value = "";
    document.getElementById("add_role").value = "";
  });

  function attachUserRowButtons() {
    document.querySelectorAll("#usersTable .edit-btn").forEach((btn) => {
      btn.onclick = (e) => {
        if (preventUnauthorizedAction(e, "manageUsers")) return;
        openEditModal(btn.closest("tr"));
      };
    });
    document.querySelectorAll("#usersTable .delete-btn").forEach((btn) => {
      btn.onclick = (e) => {
        if (preventUnauthorizedAction(e, "deleteRecords")) return;
        const row = btn.closest("tr");
        currentDeleteUserRow = row;
        openModal(deleteUserModal);
      };
    });
  }

  function openEditModal(row) {
    openModal(editUserModal);
    const username = row.querySelector(".td-username").textContent;
    const role = row.querySelector(".td-role").textContent;
    const statusText = row.querySelector(".td-status .status-tag").textContent;
    editUserModal.dataset.rowId = [...usersTable.querySelectorAll("tr")].indexOf(row);
    document.getElementById("edit_username").value = username;
    document.getElementById("edit_role").value = role;
    document.getElementById("edit_status").value = statusText.trim();
  }

  closeEditUser?.addEventListener("click", () => {
    closeModal(editUserModal);
    delete editUserModal.dataset.rowId;
  });

  resetPasswordBtn?.addEventListener("click", () => {
    document.getElementById("edit_password").value = "";
    showFloatingAlert("Password field cleared — enter new password", "info");
  });

  saveEditUser?.addEventListener("click", () => {
    if (!hasPermission("manageUsers")) {
      showFloatingAlert("You don't have permission to edit users", "error");
      return;
    }

    const idx = Number(editUserModal.dataset.rowId);
    const row = usersTable.rows[idx];
    const newU = document.getElementById("edit_username").value.trim();
    const newR = document.getElementById("edit_role").value.trim();
    const newS = document.getElementById("edit_status").value;
    
    if (!newU || !newR) return showFloatingAlert("Username and Role cannot be empty", "warning");

    row.dataset.username = newU;
    row.querySelector(".td-username").textContent = newU;
    row.querySelector(".td-role").textContent = newR;
    const statusEl = row.querySelector(".td-status .status-tag");
    statusEl.textContent = newS;
    statusEl.className = "status-tag " + (newS === "Active" ? "active" : "inactive");

    closeModal(editUserModal);
    showFloatingAlert("User updated successfully", "success");
  });

  if (usersTable) attachUserRowButtons();

  cancelDeleteUser?.addEventListener("click", () => {
    closeModal(deleteUserModal);
    currentDeleteUserRow = null;
  });

  deleteUserModal?.addEventListener("click", (e) => {
    if (e.target === deleteUserModal) {
      closeModal(deleteUserModal);
      currentDeleteUserRow = null;
    }
  });

  confirmDeleteUser?.addEventListener("click", () => {
    if (!hasPermission("deleteRecords")) {
      showFloatingAlert("You don't have permission to delete users", "error");
      return;
    }

    if (currentDeleteUserRow) {
      const username = currentDeleteUserRow.dataset.username || currentDeleteUserRow.querySelector(".td-username")?.textContent;
      currentDeleteUserRow.remove();
      showFloatingAlert(`User "${username}" deleted successfully`, "success");
    }

    closeModal(deleteUserModal);
    currentDeleteUserRow = null;
  });

  /* ===== ADD NEW INVENTORY ITEM ===== */
  const openAddItemBtn = document.getElementById("openAddItem");
  const addItemModal = document.getElementById("addItemModal");
  const closeAddItemBtn = document.getElementById("closeAddItem");
  const addItemForm = document.getElementById("addItemForm");

  openAddItemBtn?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "manageInventory")) return;
    openModal(addItemModal, document.getElementById("add_name"));
  });

  closeAddItemBtn?.addEventListener("click", () => closeModal(addItemModal));

  addItemForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("manageInventory")) {
      showFloatingAlert("You don't have permission to add inventory items", "error");
      return;
    }

    const name = document.getElementById("add_name").value.trim();
    const category = document.getElementById("add_category").value.trim();
    const quantity = document.getElementById("add_quantity").value;
    const unit = document.getElementById("add_unit").value;
    const reorder = document.getElementById("add_reorder").value;

    if (!name || !category || !quantity) {
      showFloatingAlert("Please fill all required fields", "warning");
      return;
    }

    const inventoryTable = document.querySelector("#inventoryTable tbody");
    if (inventoryTable) {
      const newRow = document.createElement("tr");
      const status = parseInt(quantity) <= parseInt(reorder) ? "Low Stock" : "In Stock";
      const statusClass = parseInt(quantity) <= parseInt(reorder) ? "inactive" : "active";
      const today = new Date().toISOString().split("T")[0];

      newRow.innerHTML = `
        <td>${escapeHtml(name)}</td>
        <td>${escapeHtml(category)}</td>
        <td>${escapeHtml(quantity)}</td>
        <td>${escapeHtml(unit)}</td>
        <td>${escapeHtml(reorder)}</td>
        <td><span class="status-tag ${statusClass}">${status}</span></td>
        <td>${today}</td>
        <td class="actions-col">
          <button class="action-btn edit-btn"><i class="fas fa-pen"></i></button>
          <button class="action-btn delete-btn"><i class="fas fa-trash"></i></button>
        </td>
      `;
      
      inventoryTable.appendChild(newRow);
    }

    closeModal(addItemModal);
    addItemForm.reset();
    applyRBAC();
    showFloatingAlert("Inventory item added successfully", "success");
  });

  /* ===== ADD NEW PRODUCTION BATCH ===== */
  const openAddBatchBtn = document.getElementById("openAddBatch");
  const addBatchModal = document.getElementById("addBatchModal");
  const closeAddBatchBtn = document.getElementById("closeAddBatch");
  const addBatchForm = document.getElementById("addBatchForm");

  openAddBatchBtn?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "manageProduction")) return;
    openModal(addBatchModal, document.getElementById("batchNumber"));
  });

  closeAddBatchBtn?.addEventListener("click", () => closeModal(addBatchModal));

  addBatchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("manageProduction")) {
      showFloatingAlert("You don't have permission to add production batches", "error");
      return;
    }

    const batchNum = document.getElementById("batchNumber").value.trim();
    const productType = document.getElementById("productType").value.trim();
    const quantity = document.getElementById("batchQuantity").value.trim();
    const date = document.getElementById("productionDate").value;
    const status = document.getElementById("batchStatus").value;
    const remarks = document.getElementById("batchRemarks").value.trim();

    if (!batchNum || !productType || !quantity || !date) {
      showFloatingAlert("Please fill all required fields", "warning");
      return;
    }

    const productionTable = document.querySelector("#productionTable tbody");
    if (productionTable) {
      const newRow = document.createElement("tr");
      const statusClass = status === "Completed" ? "inactive" : "active";
      const currentUser = localStorage.getItem("loggedInUser") || "Staff";

      newRow.innerHTML = `
        <td>${escapeHtml(batchNum)}</td>
        <td>${escapeHtml(productType)}</td>
        <td>${escapeHtml(quantity)} kg</td>
        <td>${escapeHtml(date)}</td>
        <td><span class="status-tag ${statusClass}">${escapeHtml(status)}</span></td>
        <td>${escapeHtml(remarks || 'N/A')}</td>
        <td>${escapeHtml(currentUser)}</td>
        <td class="actions-col">
          <button class="action-btn edit-btn"><i class="fas fa-pen"></i></button>
          <button class="action-btn delete-btn"><i class="fas fa-trash"></i></button>
        </td>
      `;
      
      productionTable.appendChild(newRow);
    }

    closeModal(addBatchModal);
    addBatchForm.reset();
    applyRBAC();
    showFloatingAlert("Production batch added successfully", "success");
  });

  /* ===== BATCHES PAGE - ADD NEW BATCH ===== */
  const openAddBatchFromBatches = document.getElementById("openAddBatchFromBatches");
  const addBatchModalBatches = document.getElementById("addBatchModalBatches");
  const closeAddBatchBatches = document.getElementById("closeAddBatchBatches");
  const addBatchFormBatches = document.getElementById("addBatchFormBatches");

  openAddBatchFromBatches?.addEventListener("click", (e) => {
    if (!hasPermission("manageBatches")) {
      e.preventDefault();
      e.stopPropagation();
      showFloatingAlert("You don't have permission to add batches", "error");
      return;
    }
    openModal(addBatchModalBatches, document.getElementById("batchIdNew"));
  });

  closeAddBatchBatches?.addEventListener("click", () => closeModal(addBatchModalBatches));

  addBatchModalBatches?.addEventListener("click", (e) => {
    if (e.target === addBatchModalBatches) closeModal(addBatchModalBatches);
  });

  addBatchFormBatches?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("manageBatches")) {
      showFloatingAlert("You don't have permission to add batches", "error");
      return;
    }

    const batchId = document.getElementById("batchIdNew")?.value.trim();
    const cheeseType = document.getElementById("cheeseTypeNew")?.value.trim();
    const quantity = document.getElementById("quantityNew")?.value.trim();
    const startDate = document.getElementById("startDateNew")?.value;
    const completionDate = document.getElementById("completionDateNew")?.value;
    const status = document.getElementById("statusNew")?.value;
    const staff = document.getElementById("staffNew")?.value.trim();
    const remarks = document.getElementById("remarksNew")?.value.trim();

    if (!batchId || !cheeseType || !quantity || !startDate || !completionDate || !staff) {
      showFloatingAlert("Please fill all required fields", "warning");
      return;
    }

    const batchesTable = document.querySelector("#batchesTable tbody");
    if (batchesTable) {
      const newRow = document.createElement("tr");
      const statusClass = status === "Completed" ? "inactive" : "active";

      newRow.innerHTML = `
        <td>${escapeHtml(batchId)}</td>
        <td>${escapeHtml(cheeseType)}</td>
        <td>${escapeHtml(quantity)} kg</td>
        <td>${escapeHtml(startDate)}</td>
        <td>${escapeHtml(completionDate)}</td>
        <td><span class="status-tag ${statusClass}">${escapeHtml(status)}</span></td>
        <td>${escapeHtml(staff)}</td>
        <td>${escapeHtml(remarks || 'N/A')}</td>
        <td class="actions-col">
          <button class="action-btn view-btn"><i class="fas fa-eye"></i></button>
          <button class="action-btn edit-btn batch-manage-btn"><i class="fas fa-pen"></i></button>
          <button class="action-btn delete-btn"><i class="fas fa-trash"></i></button>
        </td>
      `;
      
      batchesTable.appendChild(newRow);
    }

    closeModal(addBatchModalBatches);
    addBatchFormBatches.reset();
    applyRBAC();
    showFloatingAlert("Batch record added successfully", "success");
  });

  /* ===== BATCHES PAGE - VIEW BATCH DETAILS ===== */
  const viewBatchModal = document.getElementById("viewBatchModal");
  const closeViewBatch = document.getElementById("closeViewBatch");

  document.addEventListener("click", (e) => {
    if (e.target.closest(".view-btn") && e.target.closest("table#batchesTable")) {
      const row = e.target.closest("tr");
      
      document.getElementById("viewBatchId").textContent = row.children[0].textContent;
      document.getElementById("viewCheeseType").textContent = row.children[1].textContent;
      document.getElementById("viewQuantity").textContent = row.children[2].textContent;
      document.getElementById("viewStart").textContent = row.children[3].textContent;
      document.getElementById("viewEnd").textContent = row.children[4].textContent;
      document.getElementById("viewStatus").textContent = row.children[5].textContent;
      document.getElementById("viewStaff").textContent = row.children[6].textContent;
      document.getElementById("viewRemarks").textContent = row.children[7].textContent;

      openModal(viewBatchModal);
    }
  });

  closeViewBatch?.addEventListener("click", () => closeModal(viewBatchModal));

  /* ===== BATCHES PAGE - EDIT & DELETE BATCHES ===== */
  let currentEditBatchRow = null;
  let currentDeleteBatchRow = null;

  const editBatchModal2 = document.getElementById("editBatchModal");
  const deleteBatchModal2 = document.getElementById("deleteBatchModal");
  const closeEditBatch2 = document.getElementById("closeEditBatch");
  const cancelDeleteBatch2 = document.getElementById("cancelDeleteBatch");
  const confirmDeleteBatch2 = document.getElementById("confirmDeleteBatch");
  const editBatchForm2 = document.getElementById("editBatchForm");

  document.addEventListener("click", (e) => {
    if (e.target.closest(".edit-btn") && e.target.closest("table#batchesTable")) {
      if (!hasPermission("manageBatches")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to edit batches", "error");
        return;
      }

      const row = e.target.closest("tr");
      currentEditBatchRow = row;

      document.getElementById("editStatus").value = row.children[5].querySelector(".status-tag")?.textContent.trim() || row.children[5].textContent.trim();
      document.getElementById("editRemarks").value = row.children[7].textContent.trim();

      openModal(editBatchModal2);
    }

    if (e.target.closest(".delete-btn") && e.target.closest("table#batchesTable")) {
      if (!hasPermission("deleteRecords")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to delete batches", "error");
        return;
      }

      currentDeleteBatchRow = e.target.closest("tr");
      openModal(deleteBatchModal2);
    }
  });

  closeEditBatch2?.addEventListener("click", () => {
    closeModal(editBatchModal2);
    currentEditBatchRow = null;
  });

  cancelDeleteBatch2?.addEventListener("click", () => {
    closeModal(deleteBatchModal2);
    currentDeleteBatchRow = null;
  });

  editBatchForm2?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!hasPermission("manageBatches")) {
      showFloatingAlert("You don't have permission to edit batches", "error");
      return;
    }

    if (!currentEditBatchRow) return;

    const newStatus = document.getElementById("editStatus").value.trim();
    const newRemarks = document.getElementById("editRemarks").value.trim();

    const statusCell = currentEditBatchRow.children[5];
    const statusTag = statusCell.querySelector(".status-tag");
    if (statusTag) {
      statusTag.textContent = newStatus;
      statusTag.className = "status-tag " + (newStatus === "Completed" ? "inactive" : "active");
    } else {
      statusCell.innerHTML = `<span class="status-tag ${newStatus === "Completed" ? "inactive" : "active"}">${newStatus}</span>`;
    }

    currentEditBatchRow.children[7].textContent = newRemarks;

    closeModal(editBatchModal2);
    currentEditBatchRow = null;
    showFloatingAlert("Batch updated successfully", "success");
  });

  confirmDeleteBatch2?.addEventListener("click", () => {
    if (!hasPermission("deleteRecords")) {
      showFloatingAlert("You don't have permission to delete batches", "error");
      return;
    }

    if (currentDeleteBatchRow) {
      currentDeleteBatchRow.remove();
      showFloatingAlert("Batch deleted successfully", "success");
    }

    closeModal(deleteBatchModal2);
    currentDeleteBatchRow = null;
  });

  /* ===== REPORTS PAGE - REFRESH & EXPORT ===== */
  const refreshReportsBtn = document.getElementById("refreshReports");
  const exportPDFBtn = document.getElementById("exportPDF");
  const printReportBtn = document.getElementById("printReport");

  refreshReportsBtn?.addEventListener("click", () => {
    if (!hasPermission("viewReports")) {
      showFloatingAlert("You don't have permission to refresh reports", "error");
      return;
    }

    const icon = refreshReportsBtn.querySelector("i");
    icon?.classList.add("fa-spin");

    setTimeout(() => {
      icon?.classList.remove("fa-spin");
      showFloatingAlert("Reports refreshed successfully", "success");
      
      const reportChart = Chart.getChart("reportChart");
      if (reportChart) {
        reportChart.data.datasets.forEach((dataset) => {
          dataset.data = dataset.data.map(() => Math.floor(Math.random() * 1000));
        });
        reportChart.update();
      }
    }, 1000);
  });

  /* ===== REPORTS PAGE - PRINT FUNCTION ===== */
  printReportBtn?.addEventListener("click", () => {
    if (!hasPermission("viewReports")) {
      showFloatingAlert("You don't have permission to print reports", "error");
      return;
    }
    
    // Store original title
    const originalTitle = document.title;
    
    // Add print-specific styling
    const printStyles = document.createElement('style');
    printStyles.id = 'print-styles';
    printStyles.innerHTML = `
      @media print {
        /* Hide everything except report content */
        body * {
          visibility: hidden;
        }
        
        #reports, #reports * {
          visibility: visible;
        }
        
        #reports {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
        }
        
        /* Hide buttons and interactive elements */
        .module-header .actions,
        .filters,
        .actions-col,
        .btn-reset,
        .btn-primary,
        button {
          display: none !important;
        }
        
        /* Optimize table for printing */
        table {
          width: 100%;
          border-collapse: collapse;
          page-break-inside: auto;
        }
        
        tr {
          page-break-inside: avoid;
          page-break-after: auto;
        }
        
        thead {
          display: table-header-group;
        }
        
        /* Add print header */
        #reports::before {
          content: "NaturasiMIS - " attr(data-report-type) " Report";
          display: block;
          font-size: 24px;
          font-weight: bold;
          color: #0e472d;
          margin-bottom: 20px;
          text-align: center;
        }
        
        /* Add print footer with date */
        #reports::after {
          content: "Generated on: " attr(data-print-date);
          display: block;
          font-size: 12px;
          color: #666;
          margin-top: 20px;
          text-align: center;
          page-break-after: avoid;
        }
        
        /* Chart optimization */
        .chart-card canvas {
          max-height: 400px !important;
        }
      }
    `;
    document.head.appendChild(printStyles);
    
    // Set report metadata for print header/footer
    const reportsSection = document.getElementById('reports');
    const reportType = document.getElementById('reportType')?.value || 'General';
    const printDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    reportsSection?.setAttribute('data-report-type', reportType.charAt(0).toUpperCase() + reportType.slice(1));
    reportsSection?.setAttribute('data-print-date', printDate);
    
    // Change title for print
    document.title = `NaturasiMIS_${reportType}_Report_${new Date().toISOString().split('T')[0]}`;
    
    // Trigger print dialog
    setTimeout(() => {
      window.print();
      
      // Cleanup after print dialog closes
      setTimeout(() => {
        document.title = originalTitle;
        document.getElementById('print-styles')?.remove();
        reportsSection?.removeAttribute('data-report-type');
        reportsSection?.removeAttribute('data-print-date');
      }, 100);
    }, 250);
    
    showFloatingAlert("Print dialog opened", "info");
  });

  /* ===== REPORTS PAGE - EXPORT TO PDF (using jsPDF) ===== */
  exportPDFBtn?.addEventListener("click", async () => {
    if (!hasPermission("viewReports")) {
      showFloatingAlert("You don't have permission to export reports", "error");
      return;
    }
    
    showFloatingAlert("Generating PDF... Please wait", "info");
    
    // Load jsPDF library dynamically
    if (typeof jspdf === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = () => generatePDF();
      document.head.appendChild(script);
    } else {
      generatePDF();
    }
  });

  function generatePDF() {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Get report data
      const reportType = document.getElementById('reportType')?.value || 'General';
      const startDate = document.getElementById('startDate')?.value || 'N/A';
      const endDate = document.getElementById('endDate')?.value || 'N/A';
      const currentDate = new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      // PDF Header
      doc.setFontSize(20);
      doc.setTextColor(14, 71, 45);
      doc.text('NaturasiMIS', 105, 20, { align: 'center' });
      
      doc.setFontSize(16);
      doc.text(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`, 105, 30, { align: 'center' });
      
      // Report metadata
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${currentDate}`, 105, 38, { align: 'center' });
      if (startDate !== 'N/A' && endDate !== 'N/A') {
        doc.text(`Period: ${startDate} to ${endDate}`, 105, 43, { align: 'center' });
      }
      
      // Line separator
      doc.setDrawColor(232, 245, 233);
      doc.setLineWidth(0.5);
      doc.line(20, 48, 190, 48);
      
      // Table data
      let yPosition = 58;
      const reportTable = document.getElementById('reportTable');
      const headers = Array.from(reportTable.querySelectorAll('thead th')).map(th => th.textContent);
      const rows = Array.from(reportTable.querySelectorAll('tbody tr')).map(tr => 
        Array.from(tr.querySelectorAll('td')).map(td => {
          // Remove status tag styling, just get text
          const statusTag = td.querySelector('.status-tag');
          if (statusTag) return statusTag.textContent;
          return td.textContent;
        })
      );
      
      // Draw table headers
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.setFillColor(14, 71, 45);
      doc.rect(20, yPosition - 5, 170, 8, 'F');
      
      const colWidth = 170 / headers.length;
      headers.forEach((header, i) => {
        doc.text(header, 20 + (i * colWidth) + 2, yPosition, { maxWidth: colWidth - 4 });
      });
      
      yPosition += 10;
      
      // Draw table rows
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      
      rows.forEach((row, rowIndex) => {
        // Check if we need a new page
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        
        // Alternate row colors
        if (rowIndex % 2 === 0) {
          doc.setFillColor(250, 250, 250);
          doc.rect(20, yPosition - 5, 170, 8, 'F');
        }
        
        row.forEach((cell, i) => {
          doc.text(String(cell), 20 + (i * colWidth) + 2, yPosition, { maxWidth: colWidth - 4 });
        });
        
        yPosition += 8;
      });
      
      // Footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
        doc.text('NaturasiMIS © 2025 - Confidential', 20, 290);
      }
      
      // Save PDF
      const filename = `NaturasiMIS_${reportType}_Report_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
      
      showFloatingAlert("PDF exported successfully!", "success");
      
    } catch (error) {
      console.error('PDF Generation Error:', error);
      showFloatingAlert("Failed to generate PDF. Please try again.", "error");
    }
  }

  /* ===== ACTIVITY LOGS - REFRESH ===== */
  const refreshLogsBtn = document.querySelector("#activityLogs .btn-refresh");
  
  refreshLogsBtn?.addEventListener("click", () => {
    if (!hasPermission("viewAuditLogs")) {
      showFloatingAlert("You don't have permission to refresh logs", "error");
      return;
    }

    const icon = refreshLogsBtn.querySelector("i");
    icon?.classList.add("fa-spin");

    setTimeout(() => {
      icon?.classList.remove("fa-spin");
      showFloatingAlert("Activity logs refreshed", "success");
      
      const logTableBody = document.getElementById("logTableBody");
      if (logTableBody) {
        const now = new Date();
        const timeStr = now.toLocaleString('en-US', { 
          month: '2-digit', 
          day: '2-digit', 
          year: 'numeric',
          hour: '2-digit', 
          minute: '2-digit',
          hour12: true 
        });
        
        const newLog = document.createElement("tr");
        newLog.innerHTML = `
          <td>${timeStr}</td>
          <td>${localStorage.getItem("loggedInUser")}</td>
          <td>System</td>
          <td>Refreshed Logs</td>
          <td>Manual refresh triggered</td>
        `;
        logTableBody.insertBefore(newLog, logTableBody.firstChild);
      }
    }, 800);
  });

  /* ===== SYSTEM SETTINGS FUNCTIONS ===== */
  const changePasswordBtn = document.getElementById("changePasswordBtn");
  const changePasswordModal = document.getElementById("changePasswordModal");
  const closePasswordModal = document.getElementById("closePasswordModal");
  const changePasswordForm = document.getElementById("changePasswordForm");

  changePasswordBtn?.addEventListener("click", () => {
    openModal(changePasswordModal);
  });

  closePasswordModal?.addEventListener("click", () => closeModal(changePasswordModal));

  changePasswordForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const currentPwd = document.getElementById("currentPassword").value;
    const newPwd = document.getElementById("newPassword").value;
    const confirmPwd = document.getElementById("confirmPassword").value;

    if (!currentPwd || !newPwd || !confirmPwd) {
      showFloatingAlert("Please fill all password fields", "warning");
      return;
    }

    if (newPwd !== confirmPwd) {
      showFloatingAlert("New passwords do not match", "error");
      return;
    }

    if (newPwd.length < 4) {
      showFloatingAlert("Password must be at least 4 characters", "warning");
      return;
    }

    closeModal(changePasswordModal);
    changePasswordForm.reset();
    showFloatingAlert("Password changed successfully", "success");
  });

  document.getElementById("updateProfileBtn")?.addEventListener("click", () => {
    showFloatingAlert("Profile update feature coming soon", "info");
  });

  const editSystemInfoBtn = document.getElementById("editSystemInfoBtn");
  const editSystemInfoModal = document.getElementById("editSystemInfoModal");
  const closeEditSystem = document.getElementById("closeEditSystem");
  const editSystemForm = document.getElementById("editSystemForm");

  editSystemInfoBtn?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "editSystemConfig")) return;
    openModal(editSystemInfoModal);
  });

  closeEditSystem?.addEventListener("click", () => closeModal(editSystemInfoModal));

  editSystemForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("editSystemConfig")) {
      showFloatingAlert("You don't have permission to edit system settings", "error");
      return;
    }

    closeModal(editSystemInfoModal);
    showFloatingAlert("System information updated successfully", "success");
  });

  document.getElementById("uploadLogoBtn")?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "editSystemConfig")) return;
    showFloatingAlert("Logo upload feature coming soon", "info");
  });

  document.getElementById("backupBtn")?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "editSystemConfig")) return;
    showFloatingAlert("Creating backup... (Feature coming soon)", "info");
  });

  document.getElementById("restoreBtn")?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "editSystemConfig")) return;
    if (confirm("Are you sure you want to restore from backup? This will overwrite current data.")) {
      showFloatingAlert("Restore feature coming soon", "info");
    }
  });

  document.getElementById("resetSystemBtn")?.addEventListener("click", (e) => {
    if (preventUnauthorizedAction(e, "editSystemConfig")) return;
    if (confirm("⚠️ WARNING: This will reset all system data. Are you absolutely sure?")) {
      if (confirm("This action CANNOT be undone. Proceed with system reset?")) {
        showFloatingAlert("System reset feature coming soon", "info");
      }
    }
  });

  /* ===== INVENTORY EDIT & DELETE MODALS ===== */
  const editItemModal = document.getElementById("editItemModal");
  const deleteItemModal = document.getElementById("deleteItemModal");
  const closeEditItem = document.getElementById("closeEditItem");
  const cancelDelete = document.getElementById("cancelDelete");
  const confirmDelete = document.getElementById("confirmDelete");
  const editItemForm = document.getElementById("editItemForm");

  let currentEditRow = null;
  let currentDeleteRow = null;

  document.addEventListener("click", (e) => {
    if (e.target.closest(".edit-btn") && e.target.closest("table#inventoryTable")) {
      if (!hasPermission("manageInventory")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to edit inventory", "error");
        return;
      }
      
      const row = e.target.closest("tr");
      currentEditRow = row;

      document.getElementById("editName").value = row.children[0].textContent;
      document.getElementById("editCategory").value = row.children[1].textContent;
      document.getElementById("editQuantity").value = row.children[2].textContent;
      document.getElementById("editUnit").value = row.children[3].textContent;
      document.getElementById("editReorder").value = row.children[4].textContent;

      openModal(editItemModal);
    }

    if (e.target.closest(".delete-btn") && e.target.closest("table#inventoryTable")) {
      if (!hasPermission("deleteRecords")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to delete inventory items", "error");
        return;
      }
      
      currentDeleteRow = e.target.closest("tr");
      openModal(deleteItemModal);
    }
  });

  closeEditItem?.addEventListener("click", () => closeModal(editItemModal));
  cancelDelete?.addEventListener("click", () => closeModal(deleteItemModal));

  editItemForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("manageInventory")) {
      showFloatingAlert("You don't have permission to edit inventory", "error");
      return;
    }
    
    if (!currentEditRow) return;

    const newName = document.getElementById("editName").value;
    const newCat = document.getElementById("editCategory").value;
    const newQty = document.getElementById("editQuantity").value;
    const newUnit = document.getElementById("editUnit").value;
    const newReorder = document.getElementById("editReorder").value;

    currentEditRow.children[0].textContent = newName;
    currentEditRow.children[1].textContent = newCat;
    currentEditRow.children[2].textContent = newQty;
    currentEditRow.children[3].textContent = newUnit;
    currentEditRow.children[4].textContent = newReorder;

    const statusCell = currentEditRow.children[5].querySelector(".status-tag");
    if (parseInt(newQty) <= parseInt(newReorder)) {
      statusCell.textContent = "Low Stock";
      statusCell.className = "status-tag inactive";
    } else {
      statusCell.textContent = "In Stock";
      statusCell.className = "status-tag active";
    }

    currentEditRow.children[6].textContent = new Date().toISOString().split("T")[0];

    closeModal(editItemModal);
    showFloatingAlert("Inventory item updated successfully", "success");
  });

  confirmDelete?.addEventListener("click", () => {
    if (!hasPermission("deleteRecords")) {
      showFloatingAlert("You don't have permission to delete records", "error");
      return;
    }
    
    if (currentDeleteRow) currentDeleteRow.remove();
    closeModal(deleteItemModal);
    showFloatingAlert("Inventory item deleted successfully", "success");
  });

  /* ===== PRODUCTION EDIT & DELETE MODALS ===== */
  const editBatchModal = document.getElementById("editBatchModal");
  const deleteBatchModal = document.getElementById("deleteBatchModal");
  const closeEditBatch = document.getElementById("closeEditBatch");
  const cancelDeleteBatch = document.getElementById("cancelDeleteBatch");
  const confirmDeleteBatch = document.getElementById("confirmDeleteBatch");
  const editBatchForm = document.getElementById("editBatchForm");

  let currentEditBatch = null;
  let currentDeleteBatch = null;

  document.addEventListener("click", (e) => {
    if (e.target.closest(".edit-btn") && e.target.closest("table#productionTable")) {
      if (!hasPermission("manageProduction")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to edit production batches", "error");
        return;
      }
      
      const row = e.target.closest("tr");
      currentEditBatch = row;

      document.getElementById("editBatchNumber").value = row.children[0].textContent.trim();
      document.getElementById("editCheeseType").value = row.children[1].textContent.trim();
      document.getElementById("editQuantity").value = row.children[2].textContent.trim();
      document.getElementById("editDate").value = row.children[3].textContent.trim();
      document.getElementById("editStatus").value = row.children[4].textContent.trim();
      document.getElementById("editRemarks").value = row.children[5].textContent.trim();

      openModal(editBatchModal);
    }

    if (e.target.closest(".delete-btn") && e.target.closest("table#productionTable")) {
      if (!hasPermission("deleteRecords")) {
        e.preventDefault();
        e.stopPropagation();
        showFloatingAlert("You don't have permission to delete production batches", "error");
        return;
      }
      
      currentDeleteBatch = e.target.closest("tr");
      openModal(deleteBatchModal);
    }
  });

  closeEditBatch?.addEventListener("click", () => closeModal(editBatchModal));
  cancelDeleteBatch?.addEventListener("click", () => closeModal(deleteBatchModal));

  editBatchForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    
    if (!hasPermission("manageProduction")) {
      showFloatingAlert("You don't have permission to edit production batches", "error");
      return;
    }
    
    if (!currentEditBatch) return;

    const newBatchNum = document.getElementById("editBatchNumber").value.trim();
    const newCheeseType = document.getElementById("editCheeseType").value.trim();
    const newQty = document.getElementById("editQuantity").value.trim();
    const newDate = document.getElementById("editDate").value.trim();
    const newStatus = document.getElementById("editStatus").value.trim();
    const newRemarks = document.getElementById("editRemarks").value.trim();

    currentEditBatch.children[0].textContent = newBatchNum;
    currentEditBatch.children[1].textContent = newCheeseType;
    currentEditBatch.children[2].textContent = newQty;
    currentEditBatch.children[3].textContent = newDate;
    currentEditBatch.children[4].textContent = newStatus;
    currentEditBatch.children[5].textContent = newRemarks;

    closeModal(editBatchModal);
    showFloatingAlert("Batch updated successfully", "success");
  });

  confirmDeleteBatch?.addEventListener("click", () => {
    if (!hasPermission("deleteRecords")) {
      showFloatingAlert("You don't have permission to delete batches", "error");
      return;
    }
    
    if (currentDeleteBatch) currentDeleteBatch.remove();
    closeModal(deleteBatchModal);
    showFloatingAlert("Batch deleted successfully", "success");
  });

  /* ===== REFRESH BUTTON SPIN EFFECT ===== */
  document.querySelectorAll(".btn-refresh").forEach((btn) => {
    btn.addEventListener("click", () => {
      const icon = btn.querySelector("i");
      icon?.classList.add("fa-spin");
      setTimeout(() => icon?.classList.remove("fa-spin"), 1000);
    });
  });

  setTimeout(() => applyRBAC(), 100);
});