(function () {
  const ROLE_LABELS = {
    SYSTEM_ADMIN: "System admin",
    ORGANIZATION_ADMIN: "Organization admin",
    DISPATCHER: "Dispatcher",
    PARTNER: "Partner",
  };
  // One status dictionary for trips and deliveries. Colour families:
  // amber = waiting, blue = on the move, green = done, red = needs a person, gray = closed or canceled.
  const STATUS = {
    requested: ["Requested", "amber"],
    request_pending: ["Request pending", "amber"],
    pending: ["Pending", "amber"],
    initiated: ["Pending", "amber"],
    waiting: ["Waiting", "amber"],
    paused: ["Paused", "amber"],
    degraded: ["Degraded", "amber"],
    accepted: ["Accepted", "blue"],
    assigned: ["Assigned", "blue"],
    trip_created: ["Trip created", "blue"],
    arriving: ["Driver arriving", "blue"],
    arrived: ["Driver arrived", "blue"],
    pickup: ["At pickup", "blue"],
    picked_up: ["Picked up", "blue"],
    in_progress: ["In progress", "blue"],
    running: ["Running", "blue"],
    completed: ["Completed", "green"],
    processed: ["Processed", "green"],
    partially_completed: ["Partially completed", "green"],
    delivered: ["Delivered", "green"],
    active: ["Active", "green"],
    operational: ["Operational", "green"],
    actionable_trips: ["Needs action", "red"],
    failed: ["Failed", "red"],
    delayed: ["Delayed", "red"],
    not_accepted: ["Not accepted", "red"],
    canceled: ["Canceled", "gray"],
    cancelled: ["Canceled", "gray"],
    auto_cancel: ["Auto canceled", "gray"],
    declined: ["Declined", "gray"],
    returned: ["Returned", "gray"],
    inactive: ["Inactive", "gray"],
  };
  const STATUS_GROUPS = {
    open: { label: "All open", statuses: ["requested", "request_pending", "pending", "initiated", "waiting", "actionable_trips", "not_accepted", "declined"] },
    active: { label: "All active", statuses: ["accepted", "assigned", "trip_created", "arriving", "arrived", "pickup", "picked_up", "in_progress"] },
    closed: { label: "All closed", statuses: ["completed", "processed", "partially_completed", "delivered", "canceled", "cancelled", "auto_cancel", "returned", "failed"] },
  };
  const KPI_GROUPS = {
    pending: ["requested", "request_pending", "waiting"],
    progress: ["accepted", "arriving", "arrived", "pickup", "picked_up", "in_progress"],
    action: ["actionable_trips"],
    processed: ["completed", "processed", "partially_completed"],
  };
  const PAGE_ROLES = {
    dashboard: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER", "PARTNER"],
    alerts: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER", "PARTNER"],
    settings: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER", "PARTNER"],
    trips: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    trip: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    deliveries: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    drivers: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    driver: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    "driver-new": ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN", "DISPATCHER"],
    organizations: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN"],
    organization: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN"],
    "organization-new": ["SYSTEM_ADMIN"],
    users: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN"],
    user: ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN"],
    "user-new": ["SYSTEM_ADMIN", "ORGANIZATION_ADMIN"],
  };
  const TONE = {
    amber: "bg-amber-50 text-amber-700 ring-amber-200/70",
    blue: "bg-sky-50 text-sky-700 ring-sky-200/70",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
    orange: "bg-orange-50 text-orange-700 ring-orange-200/70",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    red: "bg-rose-50 text-rose-700 ring-rose-200/70",
    purple: "bg-violet-50 text-violet-700 ring-violet-200/70",
    gray: "bg-slate-100 text-slate-600 ring-slate-200/70",
  };
  const DOT = {
    amber: "bg-amber-500",
    blue: "bg-sky-500",
    indigo: "bg-indigo-500",
    orange: "bg-orange-500",
    green: "bg-emerald-500",
    red: "bg-rose-500",
    purple: "bg-violet-500",
    gray: "bg-slate-400",
  };

  const DATE_PRESETS = [
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday" },
    { key: "thisWeek", label: "This week" },
    { key: "lastWeek", label: "Last week" },
    { key: "thisMonth", label: "This month" },
    { key: "lastMonth", label: "Last month" },
    { key: "thisYear", label: "This year" },
    { key: "lastYear", label: "Last year" },
    { key: "all", label: "All time" },
    { key: "custom", label: "Custom range" },
  ];

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function session() {
    try {
      return JSON.parse(sessionStorage.getItem("boons.export.user") || "null");
    } catch {
      return null;
    }
  }

  function role() {
    return session()?.role || "SYSTEM_ADMIN";
  }

  function toast(message) {
    let host = document.getElementById("toast");
    if (!host) {
      host = document.createElement("div");
      host.id = "toast";
      host.className = "boons-toasts";
      document.body.appendChild(host);
    }
    const item = document.createElement("div");
    item.className = "boons-toast pointer-events-auto";
    item.textContent = message;
    host.appendChild(item);
    setTimeout(() => item.remove(), 2800);
  }

  let confirmHandler = null;

  function closeConfirm() {
    const dialog = document.getElementById("confirm-dialog");
    if (!dialog) return;
    dialog.classList.add("hidden");
    dialog.classList.remove("flex");
    confirmHandler = null;
  }

  function openConfirm({ title, description, confirmLabel, onConfirm }) {
    const dialog = document.getElementById("confirm-dialog");
    if (!dialog) {
      if (window.confirm(description || title)) onConfirm?.();
      return;
    }
    const titleNode = document.getElementById("confirm-title");
    const descriptionNode = document.getElementById("confirm-description");
    const okNode = document.getElementById("confirm-ok");
    if (titleNode) titleNode.textContent = title || "Remove this record?";
    if (descriptionNode) descriptionNode.textContent = description || "This cannot be undone.";
    if (okNode) okNode.textContent = confirmLabel || "Remove";
    confirmHandler = onConfirm;
    dialog.classList.remove("hidden");
    dialog.classList.add("flex");
  }

  function bindConfirmDialog() {
    const dialog = document.getElementById("confirm-dialog");
    if (!dialog) return;
    document.getElementById("confirm-cancel")?.addEventListener("click", closeConfirm);
    document.getElementById("confirm-backdrop")?.addEventListener("click", closeConfirm);
    document.getElementById("confirm-ok")?.addEventListener("click", () => {
      const action = confirmHandler;
      closeConfirm();
      action?.();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dialog.classList.contains("hidden")) closeConfirm();
    });
  }

  function formatWhen(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      ...(date.getFullYear() !== previewNow().getFullYear() ? { year: "numeric" } : {}),
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    });
  }

  function startOfDay(date) {
    const next = new Date(date);
    next.setHours(0, 0, 0, 0);
    return next;
  }

  function endOfDay(date) {
    const next = new Date(date);
    next.setHours(23, 59, 59, 999);
    return next;
  }

  function startOfWeek(date) {
    const next = startOfDay(date);
    next.setDate(next.getDate() - next.getDay());
    return next;
  }

  function endOfWeek(date) {
    const next = startOfWeek(date);
    next.setDate(next.getDate() + 6);
    return endOfDay(next);
  }

  function startOfMonth(date) {
    return startOfDay(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  function endOfMonth(date) {
    return endOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 0));
  }

  function startOfYear(date) {
    return startOfDay(new Date(date.getFullYear(), 0, 1));
  }

  function endOfYear(date) {
    return endOfDay(new Date(date.getFullYear(), 11, 31));
  }

  function previewNow() {
    const raw = window.BOONS?.previewToday;
    const date = raw ? new Date(raw) : new Date();
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }

  function presetRange(key, now = previewNow()) {
    switch (key) {
      case "today":
        return { from: startOfDay(now), to: endOfDay(now) };
      case "yesterday": {
        const day = new Date(now);
        day.setDate(day.getDate() - 1);
        return { from: startOfDay(day), to: endOfDay(day) };
      }
      case "thisWeek":
        return { from: startOfWeek(now), to: endOfWeek(now) };
      case "lastWeek": {
        const day = new Date(now);
        day.setDate(day.getDate() - 7);
        return { from: startOfWeek(day), to: endOfWeek(day) };
      }
      case "thisMonth":
        return { from: startOfMonth(now), to: endOfMonth(now) };
      case "lastMonth": {
        const day = new Date(now.getFullYear(), now.getMonth() - 1, 15);
        return { from: startOfMonth(day), to: endOfMonth(day) };
      }
      case "thisYear":
        return { from: startOfYear(now), to: endOfYear(now) };
      case "lastYear": {
        const day = new Date(now.getFullYear() - 1, 6, 1);
        return { from: startOfYear(day), to: endOfYear(day) };
      }
      default:
        return { from: null, to: null };
    }
  }

  function formatShort(date) {
    return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }

  function rangeLabel(selection) {
    if (!selection || !selection.from) return "All time";
    if (selection.preset !== "custom") {
      const named = DATE_PRESETS.find((preset) => preset.key === selection.preset);
      if (named) return named.label;
    }
    if (!selection.to) return formatShort(selection.from);
    return `${formatShort(selection.from)} – ${formatShort(selection.to)}`;
  }

  function sameDay(a, b) {
    return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  window.boonsPill = function boonsPill(status) {
    const meta = STATUS[status] || [String(status || "Not set").replace(/_/g, " "), "gray"];
    const tone = TONE[meta[1]] || TONE.gray;
    const dot = DOT[meta[1]] || DOT.gray;
    return `<span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 ring-inset ${tone}"><span class="h-1.5 w-1.5 rounded-full ${dot}"></span>${meta[0]}</span>`;
  };

  window.boonsWhen = formatWhen;

  function currentPage() {
    const name = location.pathname.split("/").pop().replace(/\.html$/, "");
    return name || "index";
  }

  function userRecord() {
    const user = session();
    if (!user) return null;
    return (window.BOONS?.users || []).find((item) => item.email === user.email) || null;
  }

  // null = every organization; otherwise the organization ids this sign-in may see.
  function scopedOrgIds() {
    if (role() === "SYSTEM_ADMIN") return null;
    const names = String(userRecord()?.orgs || "").split(",").map((name) => name.trim()).filter(Boolean);
    if (names.some((name) => /^all\b/i.test(name))) return null;
    const orgs = window.BOONS?.orgs || [];
    return names.map((name) => orgs.find((org) => org.name === name)?.id).filter(Boolean);
  }

  function inScope(orgId) {
    const ids = scopedOrgIds();
    if (!ids || !orgId) return true;
    return ids.includes(orgId);
  }

  function noAccessMarkup(reason) {
    const detail = reason === "record" ? "This record belongs to an organization outside your access." : "This page is not available for that role.";
    return `<div class="boons-no-access">
      <span class="boons-no-access-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
      <h1 class="font-heading text-[19px] font-semibold text-[#202B49]">You do not have access</h1>
      <p class="mt-2 text-[13px] leading-relaxed text-[#6b7280]">You are signed in as <strong class="text-[#202B49]">${escapeHtml(ROLE_LABELS[role()] || role())}</strong>. ${detail}</p>
      <a href="dashboard.html" class="mt-5 inline-flex h-10 items-center rounded-xl bg-[#202B49] px-4 text-[13px] font-medium text-white">Back to dashboard</a>
    </div>`;
  }

  function showNoAccess(reason) {
    const body = document.getElementById("page-body");
    if (body) body.innerHTML = noAccessMarkup(reason);
    document.body.setAttribute("data-no-access", "");
  }

  function scopeSelectOptions(select) {
    const ids = scopedOrgIds();
    if (!ids || !select) return;
    Array.from(select.options).forEach((option) => {
      if (/^org_/.test(option.value) && !ids.includes(option.value)) option.remove();
    });
  }

  function applyRole() {
    const current = role();
    document.querySelectorAll("[data-roles]").forEach((node) => {
      const allowed = node.getAttribute("data-roles").split(/\s+/);
      const isAllowed = allowed.includes(current);
      node.classList.toggle("hidden", !isAllowed);
      if (!isAllowed && node.closest("[data-nav-children]")) node.remove();
    });
    if (current === "DISPATCHER") {
      document.querySelectorAll('#app-sidebar a[href="deliveries.html"], #mobile-nav a[href="deliveries.html"]').forEach((link) => {
        link.setAttribute("href", "deliveries.html?status=pending");
      });
    }

    const ids = scopedOrgIds();
    const orgSwitch = document.getElementById("org-switch");
    if (orgSwitch && ids) {
      scopeSelectOptions(orgSwitch);
      const allOption = Array.from(orgSwitch.options).find((option) => option.value === "all");
      const own = Array.from(orgSwitch.options).filter((option) => option.value !== "all");
      if (own.length <= 1) {
        allOption?.remove();
        if (own[0]) orgSwitch.value = own[0].value;
      } else if (allOption) {
        allOption.textContent = "All my organizations";
      }
    }
    if (ids) {
      document.querySelectorAll("[data-delivery-org], select[name='organization_id'], select[name='parent_org']").forEach(scopeSelectOptions);
      const deliveryOrg = document.querySelector("[data-delivery-org]");
      if (deliveryOrg && ids.length === 1) deliveryOrg.value = ids[0];
      document.querySelectorAll('[data-multi-select][data-name="organization_ids"] [data-multi-option]').forEach((option) => {
        const value = option.getAttribute("data-multi-option");
        if (/^org_/.test(value) && !ids.includes(value)) option.remove();
      });
    }
    if (current !== "SYSTEM_ADMIN") {
      document.querySelectorAll('[data-user-role] option[value="SYSTEM_ADMIN"]').forEach((option) => option.remove());
      document.querySelectorAll('tr[data-user-role="SYSTEM_ADMIN"] [data-delete]').forEach((button) => button.remove());
    }

    const allowed = (document.body.getAttribute("data-allow") || "").split(/\s+/).filter(Boolean);
    const pageRoles = allowed.length ? allowed : PAGE_ROLES[currentPage()];
    if (document.getElementById("app-sidebar") && pageRoles && !pageRoles.includes(current)) showNoAccess();

    document.querySelectorAll("[data-role-text]").forEach((node) => {
      node.textContent = ROLE_LABELS[current] || current;
    });
    const user = session();
    const record = userRecord();
    const name = user?.name || [record?.first, record?.last].filter(Boolean).join(" ") || "";
    const email = user?.email || "";
    const nameNode = document.getElementById("user-name");
    const menuName = document.getElementById("user-name-menu");
    const emailNode = document.getElementById("user-email");
    const avatar = document.getElementById("user-avatar");
    if (nameNode) nameNode.textContent = name;
    if (menuName) menuName.textContent = name;
    if (emailNode) emailNode.textContent = email;
    if (avatar) avatar.textContent = (name || "?").slice(0, 1).toUpperCase();
  }

  function alertsForRole() {
    const current = role();
    return (window.BOONS?.alerts || []).filter((alert) => {
      if (alert.scope === "platform") return current === "SYSTEM_ADMIN";
      return inScope(alert.orgId);
    });
  }

  function readAlerts() {
    try {
      return JSON.parse(sessionStorage.getItem("boons.alerts.read") || "[]");
    } catch {
      return [];
    }
  }

  function alertItemMarkup(alert, read) {
    return `<div class="boons-alert-item${read ? " is-read" : ""}"><span class="boons-alert-dot ${escapeHtml(alert.tone || "bg-slate-400")}"></span><div class="min-w-0"><p class="boons-alert-title">${escapeHtml(alert.title)}</p><p class="boons-alert-meta">${escapeHtml(alert.meta || "")}</p></div></div>`;
  }

  function renderAlerts() {
    const alerts = alertsForRole();
    const read = readAlerts();
    const unread = alerts.filter((alert) => !read.includes(alert.title)).length;
    const button = document.getElementById("alerts-button");
    const badge = button?.querySelector("span");
    if (badge) badge.hidden = unread === 0;
    if (button) button.setAttribute("aria-label", unread ? `Notifications, ${unread} unread` : "Notifications");
    const menu = document.getElementById("alerts-menu");
    if (menu) {
      const items = alerts.slice(0, 3).map((alert) => alertItemMarkup(alert, read.includes(alert.title))).join("");
      menu.innerHTML = `<div class="boons-alerts-head"><p>Alerts</p>${alerts.length ? `<button type="button" data-alerts-mark-read${unread ? "" : " disabled"}>Mark all as read</button>` : ""}</div>
        ${items || '<p class="boons-alerts-empty">No alerts for your organizations.</p>'}
        <a href="alerts.html" class="boons-alerts-all">View all alerts</a>`;
    }
    const page = document.getElementById("alerts-page-list");
    if (page) {
      page.innerHTML = alerts.length
        ? alerts.map((alert) => alertItemMarkup(alert, read.includes(alert.title))).join("")
        : '<p class="boons-alerts-empty">No alerts for your organizations.</p>';
      const summary = document.querySelector("[data-alerts-summary]");
      if (summary) summary.textContent = `${alerts.length} alert${alerts.length === 1 ? "" : "s"}, ${unread} unread`;
      document.querySelectorAll("main [data-alerts-mark-read]").forEach((node) => { node.disabled = unread === 0; });
    }
  }

  function bindAlerts() {
    renderAlerts();
    document.addEventListener("click", (event) => {
      const mark = event.target.closest("[data-alerts-mark-read]");
      if (!mark) return;
      event.stopPropagation();
      try {
        sessionStorage.setItem("boons.alerts.read", JSON.stringify(alertsForRole().map((alert) => alert.title)));
      } catch {
        /* ignore */
      }
      renderAlerts();
      toast("All alerts marked as read");
    });
  }

  function sidebarCollapsed() {
    return document.body.classList.contains("sidebar-collapsed");
  }

  function setSidebarCollapsed(collapsed) {
    document.body.classList.toggle("sidebar-collapsed", collapsed);
    const sidebar = document.getElementById("app-sidebar");
    const content = document.getElementById("app-content");
    const brand = document.getElementById("sidebar-brand");
    if (sidebar) {
      sidebar.classList.toggle("w-[260px]", !collapsed);
      sidebar.classList.toggle("w-[76px]", collapsed);
    }
    if (content) {
      content.classList.toggle("lg:pl-[260px]", !collapsed);
      content.classList.toggle("lg:pl-[76px]", collapsed);
    }
    if (brand) {
      brand.classList.toggle("px-5", !collapsed);
      brand.classList.toggle("justify-center", collapsed);
      brand.classList.toggle("px-2", collapsed);
    }
    document.querySelectorAll("[data-sidebar-logo]").forEach((node) => node.classList.toggle("hidden", collapsed));
    document.querySelectorAll("[data-sidebar-mark]").forEach((node) => node.classList.toggle("hidden", !collapsed));
    document.querySelectorAll("[data-sidebar-note]").forEach((node) => node.classList.toggle("hidden", collapsed));
    document.querySelectorAll("[data-collapse-label]").forEach((node) => node.classList.toggle("hidden", collapsed));
    document.querySelectorAll("[data-collapse-icon-close]").forEach((node) => node.classList.toggle("hidden", collapsed));
    document.querySelectorAll("[data-collapse-icon-open]").forEach((node) => node.classList.toggle("hidden", !collapsed));
    document.querySelectorAll("#app-sidebar [data-nav-label], #app-sidebar [data-nav-chevron]").forEach((node) => {
      node.classList.toggle("hidden", collapsed);
    });
    document.querySelectorAll("#app-sidebar [data-nav-children]").forEach((node) => {
      if (collapsed) node.classList.add("hidden");
    });
    document.querySelectorAll("#app-sidebar a, #app-sidebar [data-nav-toggle]").forEach((node) => {
      node.classList.toggle("justify-center", collapsed);
      node.classList.toggle("px-0", collapsed);
      node.classList.toggle("px-3", !collapsed);
    });
    const collapseBtn = document.getElementById("sidebar-collapse");
    if (collapseBtn) {
      collapseBtn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
      collapseBtn.classList.toggle("justify-center", collapsed);
      collapseBtn.classList.toggle("px-0", collapsed);
      collapseBtn.classList.toggle("px-3", !collapsed);
    }
    try {
      localStorage.setItem("boons.sidebar.collapsed", collapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }

  function bindSidebarCollapse() {
    const button = document.getElementById("sidebar-collapse");
    if (!button) return;
    let collapsed = false;
    try {
      collapsed = localStorage.getItem("boons.sidebar.collapsed") === "1";
    } catch {
      collapsed = false;
    }
    setSidebarCollapsed(collapsed);
    button.addEventListener("click", () => setSidebarCollapsed(!sidebarCollapsed()));
  }

  function bindNavBranches() {
    document.querySelectorAll("[data-nav-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        if (sidebarCollapsed()) {
          const href = button.getAttribute("data-nav-href");
          if (href) location.href = href;
          return;
        }
        const branch = button.closest("[data-nav-branch]");
        if (!branch) return;
        const children = branch.querySelector("[data-nav-children]");
        const chevron = branch.querySelector("[data-nav-chevron]");
        if (!children) return;
        const open = children.classList.contains("hidden");
        children.classList.toggle("hidden", !open);
        button.setAttribute("aria-expanded", open ? "true" : "false");
        chevron?.classList.toggle("rotate-180", open);
      });
    });
  }

  function bindChrome() {
    bindNavBranches();
    bindSidebarCollapse();
    const menu = document.getElementById("mobile-nav");
    const open = document.getElementById("open-nav");
    const close = document.getElementById("close-nav");
    if (open && menu) open.addEventListener("click", () => menu.classList.remove("hidden"));
    if (close && menu) close.addEventListener("click", () => menu.classList.add("hidden"));
    if (menu) {
      menu.addEventListener("click", (event) => {
        if (event.target === menu) menu.classList.add("hidden");
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !menu.classList.contains("hidden")) menu.classList.add("hidden");
      });
    }

    const account = document.getElementById("account-menu");
    const accountBtn = document.getElementById("account-button");
    if (accountBtn && account) {
      accountBtn.addEventListener("click", () => {
        account.classList.toggle("hidden");
        document.getElementById("alerts-menu")?.classList.add("hidden");
      });
      document.addEventListener("click", (event) => {
        if (!accountBtn.contains(event.target) && !account.contains(event.target)) account.classList.add("hidden");
      });
    }

    const signOut = document.getElementById("sign-out");
    if (signOut) {
      signOut.addEventListener("click", () => {
        sessionStorage.removeItem("boons.export.user");
        location.href = "index.html";
      });
    }

    const alertsBtn = document.getElementById("alerts-button");
    const alertsMenu = document.getElementById("alerts-menu");
    if (alertsBtn && alertsMenu) {
      alertsBtn.addEventListener("click", () => {
        alertsMenu.classList.toggle("hidden");
        account?.classList.add("hidden");
      });
      document.addEventListener("click", (event) => {
        if (!event.target.isConnected) return;
        if (!alertsBtn.contains(event.target) && !alertsMenu.contains(event.target)) {
          alertsMenu.classList.add("hidden");
        }
      });
    }

    const org = document.getElementById("org-switch");
    if (org) {
      org.addEventListener("change", () => {
        applyTableFilters();
        const name = org.options[org.selectedIndex]?.textContent || "";
        toast(org.value === "all" ? `Showing ${name.toLowerCase()}` : `Showing ${name}`);
      });
      mirrorOrgSwitchInDrawer(org);
    }
  }

  function mirrorOrgSwitchInDrawer(org) {
    const nav = document.querySelector("#mobile-nav nav");
    if (!nav || document.getElementById("org-switch-mobile")) return;
    const wrap = document.createElement("div");
    wrap.className = "boons-drawer-org";
    const label = document.createElement("label");
    label.setAttribute("for", "org-switch-mobile");
    label.textContent = "Organization";
    const copy = org.cloneNode(true);
    copy.id = "org-switch-mobile";
    copy.removeAttribute("data-boons-select");
    copy.className = "w-full";
    copy.value = org.value;
    copy.setAttribute("aria-label", "Organization");
    copy.addEventListener("change", () => {
      org.value = copy.value;
      org._boonsSyncLabel?.();
      org.dispatchEvent(new Event("change"));
    });
    org.addEventListener("change", () => {
      if (copy.value !== org.value) {
        copy.value = org.value;
        copy._boonsSyncLabel?.();
      }
    });
    wrap.append(label, copy);
    nav.parentElement.insertBefore(wrap, nav);
  }

  function rowMatchesOrg(row) {
    const value = row.getAttribute("data-org");
    if (!value) return true;
    if (!inScope(value)) return false;
    const org = document.getElementById("org-switch");
    if (!org || org.value === "all") return true;
    return value === org.value;
  }

  function rowMatchesSearch(row, term) {
    if (!term) return true;
    return row.textContent.toLowerCase().includes(term);
  }

  function rowMatchesSelect(row, attr, value) {
    if (!value || value === "all") return true;
    if (attr === "data-status" && value.startsWith("group:")) {
      const group = STATUS_GROUPS[value.slice(6)];
      return Boolean(group && group.statuses.includes(row.getAttribute(attr)));
    }
    return row.getAttribute(attr) === value;
  }

  function rowMatchesNativeDates(row, fromValue, toValue) {
    const createdRaw = row.getAttribute("data-created");
    if (!createdRaw) return true;
    const created = new Date(createdRaw);
    if (Number.isNaN(created.getTime())) return true;
    if (fromValue && created < new Date(`${fromValue}T00:00:00`)) return false;
    if (toValue && created > new Date(`${toValue}T23:59:59`)) return false;
    return true;
  }

  function rowMatchesRange(row, range) {
    if (!range || (!range.from && range.preset === "all")) return true;
    if (!range.from) return true;
    const createdRaw = row.getAttribute("data-created");
    if (!createdRaw) {
      const bucket = row.getAttribute("data-bucket");
      if (!bucket) return true;
      if (range.preset === "today") return bucket === "today";
      if (range.preset === "thisWeek" || range.preset === "yesterday") return bucket === "today" || bucket === "week";
      if (range.preset === "thisMonth" || range.preset === "lastWeek") return true;
      return true;
    }
    const created = new Date(createdRaw);
    if (Number.isNaN(created.getTime())) return true;
    if (created < range.from) return false;
    if (range.to && created > range.to) return false;
    return true;
  }

  function rowMatchesKpi(row) {
    const current = document.body.getAttribute("data-kpi");
    if (!current) return true;
    return (KPI_GROUPS[current] || []).includes(row.getAttribute("data-status"));
  }

  function selectedBucketRange() {
    const selected = Array.from(document.querySelectorAll("[data-range]")).find((button) =>
      button.classList.contains("text-white")
    );
    return selected?.getAttribute("data-range") || "today";
  }

  function rowMatchesBucket(row) {
    const buttons = document.querySelectorAll("[data-range]");
    if (!buttons.length) return true;
    const range = selectedBucketRange();
    const order = { today: 0, week: 1, month: 2 };
    const bucket = row.getAttribute("data-bucket");
    if (!bucket || order[bucket] == null || order[range] == null) return true;
    return order[bucket] <= order[range];
  }

  function getDateFilterState(host) {
    if (!host) return null;
    return host._boonsRange || {
      preset: host.getAttribute("data-default-preset") || "today",
      ...presetRange(host.getAttribute("data-default-preset") || "today"),
    };
  }

  function filterContextForTable(table) {
    const card = table.closest(".overflow-hidden") || table.parentElement;
    const byAttr = (name) =>
      card?.querySelector(`[${name}]`) ||
      (table.id ? document.querySelector(`[${name}][data-table="#${table.id}"]`) : null);
    return {
      term: (() => {
        const input = document.querySelector(`[data-search="#${table.id}"]`) || card?.querySelector("[data-search]");
        return input?.value.trim().toLowerCase() || "";
      })(),
      status: byAttr("data-filter-status")?.value || "all",
      partner: byAttr("data-filter-partner")?.value || "all",
      fulfillment: byAttr("data-filter-fulfillment")?.value || "all",
      fromValue: byAttr("data-filter-from")?.value || "",
      toValue: byAttr("data-filter-to")?.value || "",
      rangeHost: byAttr("data-date-filter"),
    };
  }

  const TABLE_PAGE_SIZES = [10, 25, 50];
  const tablePageState = new WeakMap();

  function tablePageStateFor(table) {
    let state = tablePageState.get(table);
    if (!state) {
      state = { page: 1, pageSize: 25, sortIndex: null, sortDir: "desc" };
      tablePageState.set(table, state);
    }
    return state;
  }

  function isPagedTable(table) {
    if (!table.tHead || !table.tBodies.length) return false;
    if (table.querySelector("tbody tr[data-org], tbody tr[data-status], tbody tr[data-created], tbody tr[data-bucket], tbody tr[data-partner], tbody tr[data-fulfillment]")) return true;
    return Boolean(table.id && document.querySelector(`[data-search="#${table.id}"]`));
  }

  function visiblePageNumbers(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
    if (current <= 4) return [1, 2, 3, 4, 5];
    if (current >= total - 3) return [total - 4, total - 3, total - 2, total - 1, total];
    return [current - 2, current - 1, current, current + 1, current + 2];
  }

  function sortIconMarkup(direction) {
    if (direction === "asc") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
    }
    if (direction === "desc") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>';
  }

  function cellSortValue(row, index) {
    const cell = row.cells[index];
    if (!cell) return "";
    const header = row.closest("table").tHead.rows[0].cells[index];
    const label = (header && header.getAttribute("data-sort-label")) || "";
    if (label === "created") {
      const time = Date.parse(row.getAttribute("data-created") || cell.textContent);
      if (!Number.isNaN(time)) return time;
    }
    const text = cell.textContent.replace(/\s+/g, " ").trim();
    const numeric = text.replace(/,/g, "");
    if (/^-?\d+(\.\d+)?$/.test(numeric)) return Number(numeric);
    return text.toLowerCase();
  }

  function sortTableRows(table) {
    const state = tablePageStateFor(table);
    if (state.sortIndex == null) return;
    const body = table.tBodies[0];
    const rows = Array.from(body.rows).filter((row) => !row.hasAttribute("data-empty-page"));
    const direction = state.sortDir === "asc" ? 1 : -1;
    const index = state.sortIndex;
    rows.sort((left, right) => {
      const leftValue = cellSortValue(left, index);
      const rightValue = cellSortValue(right, index);
      let compared = 0;
      if (typeof leftValue === "number" && typeof rightValue === "number") compared = leftValue - rightValue;
      else compared = String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true, sensitivity: "base" });
      if (compared === 0) compared = (left._sortOrder || 0) - (right._sortOrder || 0);
      return compared * direction;
    });
    const empty = body.querySelector("tr[data-empty-page]");
    rows.forEach((row) => body.appendChild(row));
    if (empty) body.appendChild(empty);
  }

  function ensureSortHeaders(table) {
    if (table.hasAttribute("data-sort-wired")) return;
    Array.from(table.tHead.rows[0].cells).forEach((header, index) => {
      const label = header.textContent.replace(/\s+/g, " ").trim();
      if (!label || header.getAttribute("data-sort") === "false") return;
      header.setAttribute("data-sort-label", label.toLowerCase());
      header.classList.add("boons-sortable");
      header.setAttribute("aria-sort", "none");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "boons-sort-btn";
      button.innerHTML = `<span>${label}</span><span class="boons-sort-icon" data-sort-icon>${sortIconMarkup()}</span>`;
      header.textContent = "";
      header.appendChild(button);
      header.addEventListener("click", () => {
        const state = tablePageStateFor(table);
        if (state.sortIndex === index) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
        else {
          state.sortIndex = index;
          state.sortDir = "desc";
        }
        state.page = 1;
        sortTableRows(table);
        renderTablePage(table);
      });
    });
    Array.from(table.tBodies[0].rows).forEach((row, index) => {
      row._sortOrder = index;
    });
    table.setAttribute("data-sort-wired", "");
  }

  function ensureTablePager(table) {
    if (table._boonsPager) return table._boonsPager;
    const pager = document.createElement("div");
    pager.className = "boons-pager";
    const host = table.parentElement;
    if (host && host.parentElement) host.parentElement.insertBefore(pager, host.nextSibling);
    else table.insertAdjacentElement("afterend", pager);
    table._boonsPager = pager;
    return pager;
  }

  function renderTablePage(table) {
    const state = tablePageStateFor(table);
    const body = table.tBodies[0];
    const rows = Array.from(body.rows).filter((row) => !row.hasAttribute("data-empty-page") && !row.classList.contains("hidden"));
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize) || 1);
    if (state.page > totalPages) state.page = totalPages;
    if (state.page < 1) state.page = 1;
    const startIndex = total === 0 ? 0 : (state.page - 1) * state.pageSize;
    const endIndex = total === 0 ? 0 : Math.min(startIndex + state.pageSize, total);
    Array.from(body.rows).forEach((row) => {
      if (row.hasAttribute("data-empty-page") || row.classList.contains("hidden")) {
        row.removeAttribute("data-page-hidden");
        row.classList.remove("boons-row-stripe");
      }
    });
    rows.forEach((row, index) => {
      const onPage = index >= startIndex && index < endIndex;
      if (onPage) row.removeAttribute("data-page-hidden");
      else row.setAttribute("data-page-hidden", "");
      row.classList.toggle("boons-row-stripe", onPage && (index - startIndex) % 2 === 1);
    });

    let empty = body.querySelector("tr[data-empty-page]");
    if (!empty) {
      empty = document.createElement("tr");
      empty.setAttribute("data-empty-page", "");
      empty.innerHTML = `<td class="boons-empty-cell" colspan="${table.tHead.rows[0].cells.length}"></td>`;
      body.appendChild(empty);
    }
    const dataCount = Array.from(body.rows).filter((row) => !row.hasAttribute("data-empty-page")).length;
    const emptyCell = empty.querySelector("td");
    emptyCell.colSpan = table.tHead.rows[0].cells.length;
    const emptyKind = dataCount === 0 ? "none" : "filtered";
    if (emptyCell.getAttribute("data-empty-kind") !== emptyKind) {
      emptyCell.setAttribute("data-empty-kind", emptyKind);
      emptyCell.innerHTML = dataCount === 0
        ? '<div class="boons-empty"><p class="boons-empty-title">No records yet.</p></div>'
        : `<div class="boons-empty"><span class="boons-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8.5 11h5"/></svg></span><p class="boons-empty-title">No rows match your filters.</p><p class="boons-empty-copy">Try a different search, status or date range.</p><button type="button" class="boons-empty-clear" data-empty-clear>Clear filters</button></div>`;
      emptyCell.querySelector("[data-empty-clear]")?.addEventListener("click", () => clearFiltersFor(table));
    }
    empty.classList.toggle("hidden", total !== 0);

    const pager = ensureTablePager(table);
    const pages = visiblePageNumbers(state.page, totalPages);
    const prevDisabled = state.page <= 1;
    const nextDisabled = total === 0 || state.page >= totalPages;
    pager.innerHTML = `<div class="boons-pager-show"><span>Show</span><select aria-label="Rows per page">${TABLE_PAGE_SIZES.map((size) => `<option value="${size}"${size === state.pageSize ? " selected" : ""}>${size}</option>`).join("")}</select><span>entries</span></div><p class="boons-pager-range">Showing ${total === 0 ? 0 : startIndex + 1}-${endIndex} of ${total}</p><div class="boons-pager-nav"><button type="button" class="boons-pager-btn is-icon" data-page-step="-1" aria-label="Previous page"${prevDisabled ? " disabled" : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>${pages.map((page) => `<button type="button" class="boons-pager-btn${page === state.page ? " is-active" : ""}" data-page="${page}" aria-label="Go to page ${page}"${page === state.page ? ' aria-current="page"' : ""}>${page}</button>`).join("")}<button type="button" class="boons-pager-btn is-icon" data-page-step="1" aria-label="Next page"${nextDisabled ? " disabled" : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>`;
    pager.querySelector("select").addEventListener("change", (event) => {
      state.pageSize = Number(event.target.value);
      state.page = 1;
      renderTablePage(table);
    });
    pager.querySelectorAll("[data-page]").forEach((button) => {
      button.addEventListener("click", () => {
        state.page = Number(button.getAttribute("data-page"));
        renderTablePage(table);
      });
    });
    pager.querySelectorAll("[data-page-step]").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.disabled) return;
        state.page += Number(button.getAttribute("data-page-step"));
        renderTablePage(table);
      });
    });

    table.querySelectorAll("thead th[data-sort-label]").forEach((header) => {
      const index = Array.prototype.indexOf.call(header.parentElement.children, header);
      const active = state.sortIndex === index;
      header.setAttribute("aria-sort", active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none");
      const icon = header.querySelector("[data-sort-icon]");
      const button = header.querySelector(".boons-sort-btn");
      const name = button?.querySelector("span")?.textContent || "column";
      if (button) {
        button.setAttribute(
          "aria-label",
          active ? `${name}, sorted ${state.sortDir === "asc" ? "ascending" : "descending"}` : `Sort by ${name}`
        );
      }
      if (!icon) return;
      icon.classList.toggle("is-active", active);
      icon.innerHTML = sortIconMarkup(active ? state.sortDir : null);
    });
    enhanceDropdowns(pager);
  }

  function syncPagedTables(resetPage) {
    document.querySelectorAll("table").forEach((table) => {
      if (!isPagedTable(table)) return;
      ensureSortHeaders(table);
      const state = tablePageStateFor(table);
      if (resetPage) state.page = 1;
      if (state.sortIndex != null) sortTableRows(table);
      renderTablePage(table);
    });
  }

  function applyTableFilters() {
    const kpiCounts = { pending: 0, progress: 0, action: 0, processed: 0 };
    const kpiTable = document.querySelector("[data-kpi-count]") ? document.getElementById("dashboard-trips-table") : null;
    document.querySelectorAll("table").forEach((table) => {
      if (!isPagedTable(table)) return;
      const ctx = filterContextForTable(table);
      const range = getDateFilterState(ctx.rangeHost);
      const useBucket = Boolean(table.querySelector("[data-bucket]")) && !ctx.rangeHost && document.querySelector("[data-range]");

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.hasAttribute("data-empty-page")) return;
        let visible = true;
        visible = visible && rowMatchesOrg(row);
        visible = visible && rowMatchesSearch(row, ctx.term);
        visible = visible && rowMatchesSelect(row, "data-status", ctx.status);
        visible = visible && rowMatchesSelect(row, "data-partner", ctx.partner);
        visible = visible && rowMatchesSelect(row, "data-fulfillment", ctx.fulfillment);
        visible = visible && rowMatchesNativeDates(row, ctx.fromValue, ctx.toValue);
        if (ctx.rangeHost) visible = visible && rowMatchesRange(row, range);
        else if (useBucket) visible = visible && rowMatchesBucket(row);
        if (visible && table === kpiTable) {
          const status = row.getAttribute("data-status");
          Object.keys(KPI_GROUPS).forEach((key) => {
            if (KPI_GROUPS[key].includes(status)) kpiCounts[key] += 1;
          });
        }
        if (document.body.hasAttribute("data-kpi") && row.hasAttribute("data-status")) {
          visible = visible && rowMatchesKpi(row);
        }
        row.classList.toggle("hidden", !visible);
      });
    });
    if (kpiTable) {
      document.querySelectorAll("[data-kpi]").forEach((card) => {
        const count = card.querySelector("[data-kpi-count]");
        if (count) count.textContent = String(kpiCounts[card.getAttribute("data-kpi")] || 0);
      });
    }
    syncPagedTables(true);
    document.getElementById("deliveries-table")?._boonsBulkSync?.();
  }

  function createMonthCalendar(monthDate, selected, onPick, opts = {}) {
    const wrap = document.createElement("div");
    wrap.className = "p-3";
    const header = document.createElement("div");
    header.className = "relative flex items-center justify-center pt-1";
    if (!opts.hidePrev) {
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "absolute left-1 inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E3E6EB] bg-transparent opacity-50 hover:opacity-100";
      prev.setAttribute("aria-label", "Previous month");
      prev.innerHTML = `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m15 18-6-6 6-6"/></svg>`;
      prev.addEventListener("click", () => opts.onMonthChange?.(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1)));
      header.appendChild(prev);
    }
    const title = document.createElement("p");
    title.className = "text-sm font-medium text-[#202B49]";
    title.textContent = `${MONTHS[monthDate.getMonth()]} ${monthDate.getFullYear()}`;
    header.appendChild(title);
    if (!opts.hideNext) {
      const next = document.createElement("button");
      next.type = "button";
      next.className = "absolute right-1 inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E3E6EB] bg-transparent opacity-50 hover:opacity-100";
      next.setAttribute("aria-label", "Next month");
      next.innerHTML = `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m9 18 6-6-6-6"/></svg>`;
      next.addEventListener("click", () => opts.onMonthChange?.(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1)));
      header.appendChild(next);
    }
    wrap.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "mt-4 space-y-1";
    const weekdays = document.createElement("div");
    weekdays.className = "flex";
    ["S", "M", "T", "W", "T", "F", "S"].forEach((label) => {
      const cell = document.createElement("div");
      cell.className = "w-8 rounded-md text-center text-[0.8rem] font-normal text-[#8A93A0]";
      cell.textContent = label;
      weekdays.appendChild(cell);
    });
    grid.appendChild(weekdays);

    const first = startOfMonth(monthDate);
    const start = startOfWeek(first);
    const days = [];
    for (let i = 0; i < 42; i += 1) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day);
    }

    const from = selected?.from ? startOfDay(selected.from) : null;
    const to = selected?.to ? startOfDay(selected.to) : null;

    for (let week = 0; week < 6; week += 1) {
      const row = document.createElement("div");
      row.className = "mt-2 flex w-full";
      days.slice(week * 7, week * 7 + 7).forEach((day) => {
        const current = startOfDay(day);
        const inMonth = current.getMonth() === monthDate.getMonth();
        const isStart = from ? sameDay(current, from) : false;
        const isEnd = to ? sameDay(current, to) : false;
        const inRange = from && to ? current >= from && current <= to : false;
        const isMiddle = inRange && !isStart && !isEnd;
        const isToday = sameDay(current, startOfDay(previewNow()));

        const cell = document.createElement("div");
        cell.className = `relative p-0 text-center text-sm${inRange ? " bg-[#FFF1E8]" : ""}${isStart ? " rounded-l-md" : ""}${isEnd ? " rounded-r-md" : ""}${isStart && !to ? " rounded-md" : ""}`;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(current.getDate());
        button.className = [
          "inline-flex h-8 w-8 items-center justify-center rounded-md p-0 text-[13px] font-normal transition-colors",
          !inMonth ? "text-[#A2A9B4] opacity-50" : "",
          isToday && !isStart && !isEnd ? "bg-[#F4F5F7] text-[#202B49]" : "",
          isStart || isEnd ? "bg-[#202B49] text-white hover:bg-[#202B49]" : "",
          isMiddle ? "text-[#C2450F]" : "",
          inMonth && !isStart && !isEnd ? "hover:bg-[#F7F8FA]" : "",
        ].filter(Boolean).join(" ");
        button.addEventListener("click", () => onPick(current));
        cell.appendChild(button);
        row.appendChild(cell);
      });
      grid.appendChild(row);
    }

    wrap.appendChild(grid);
    return wrap;
  }

  function bindDateFilter(host) {
    const defaultPreset = host.getAttribute("data-default-preset") || "today";
    let selection = { preset: defaultPreset, ...presetRange(defaultPreset) };
    let open = false;
    let custom = false;
    let draftStart = null;
    let draftEnd = null;
    let month = startOfMonth(previewNow());
    let panel = null;

    host._boonsRange = selection;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "boons-menu-trigger";
    trigger.innerHTML = `<svg class="boons-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg><span data-label class="truncate">${rangeLabel(selection)}</span><span class="boons-select-caret">${selectCaretIcon()}</span>`;
    host.appendChild(trigger);

    const label = trigger.querySelector("[data-label]");

    function setSelection(next) {
      selection = next;
      host._boonsRange = selection;
      label.textContent = rangeLabel(selection);
      applyTableFilters();
    }

    function closePanel() {
      open = false;
      panel?.remove();
      panel = null;
    }

    function positionPanel() {
      if (!panel) return;
      const rect = trigger.getBoundingClientRect();
      const panelWidth = panel.offsetWidth || (custom ? 520 : 168);
      const panelHeight = panel.offsetHeight || 280;
      const gap = 6;
      const padding = 12;
      let left = rect.right - panelWidth;
      left = Math.max(padding, Math.min(left, window.innerWidth - panelWidth - padding));
      let top = rect.bottom + gap;
      if (top + panelHeight > window.innerHeight - padding) {
        top = Math.max(padding, rect.top - gap - panelHeight);
      }
      panel.style.top = `${top}px`;
      panel.style.left = `${left}px`;
    }

    function renderCustom(panelBody) {
      const customWrap = document.createElement("div");
      customWrap.className = "border-t border-[#EFF1F4] sm:border-l sm:border-t-0";
      const fields = document.createElement("div");
      fields.className = "flex flex-col gap-1 p-1.5 sm:flex-row";

      const selected = { from: draftStart, to: draftEnd };
      const left = document.createElement("div");
      left.innerHTML = `<p class="px-3 pt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#8A93A0]">Start date</p>`;
      left.appendChild(
        createMonthCalendar(month, selected, pickDate, {
          hideNext: true,
          onMonthChange: (next) => {
            month = startOfMonth(next);
            openPanel();
          },
        })
      );

      const right = document.createElement("div");
      right.className = "border-t border-[#EFF1F4] sm:border-l sm:border-t-0";
      right.innerHTML = `<p class="px-3 pt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#8A93A0]">End date</p>`;
      right.appendChild(
        createMonthCalendar(new Date(month.getFullYear(), month.getMonth() + 1, 1), selected, pickDate, {
          hidePrev: true,
          onMonthChange: (next) => {
            month = startOfMonth(new Date(next.getFullYear(), next.getMonth() - 1, 1));
            openPanel();
          },
        })
      );

      fields.appendChild(left);
      fields.appendChild(right);
      customWrap.appendChild(fields);
      panelBody.appendChild(customWrap);
    }

    function pickDate(day) {
      const next = startOfDay(day);
      if (!draftStart || draftEnd) {
        draftStart = next;
        draftEnd = null;
        openPanel();
        return;
      }
      if (next < draftStart) {
        draftEnd = draftStart;
        draftStart = next;
      } else {
        draftEnd = next;
      }
      setSelection({ preset: "custom", from: draftStart, to: endOfDay(draftEnd) });
      closePanel();
    }

    function openPanel() {
      closeOpenDropdowns();
      closePanel();
      open = true;
      panel = document.createElement("div");
      panel.className = "boons-popover boons-date-popover";
      panel.style.position = "fixed";
      panel.style.visibility = "hidden";

      const body = document.createElement("div");
      body.className = "flex flex-col sm:flex-row";

      const list = document.createElement("div");
      list.className = `border-b border-[#EFF1F4] p-1.5 sm:w-[152px] sm:shrink-0 sm:border-b-0${custom ? " sm:border-r" : ""}`;
      DATE_PRESETS.forEach((preset) => {
        const button = document.createElement("button");
        button.type = "button";
        const activeKey = custom ? "custom" : selection.preset;
        const selectedPreset = activeKey === preset.key;
        button.className = `boons-menu-item${selectedPreset ? " is-selected" : ""}`;
        button.innerHTML = `<span>${preset.label}</span><span class="boons-select-check">${selectCheckIcon()}</span>`;
        button.addEventListener("click", () => {
          if (preset.key === "custom") {
            custom = true;
            draftStart = selection.preset === "custom" ? selection.from : null;
            draftEnd = selection.preset === "custom" ? selection.to : null;
            openPanel();
            return;
          }
          custom = false;
          setSelection({ preset: preset.key, ...presetRange(preset.key) });
          closePanel();
        });
        list.appendChild(button);
      });
      body.appendChild(list);
      if (custom) renderCustom(body);
      panel.appendChild(body);
      document.body.appendChild(panel);
      positionPanel();
      panel.style.visibility = "visible";
    }

    trigger.addEventListener("click", () => {
      if (open) {
        closePanel();
        return;
      }
      custom = selection.preset === "custom";
      openPanel();
    });

    document.addEventListener("mousedown", (event) => {
      if (!open) return;
      if (trigger.contains(event.target) || panel?.contains(event.target)) return;
      closePanel();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closePanel();
    });
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, true);

    host._boonsReset = () => {
      custom = false;
      setSelection({ preset: defaultPreset, ...presetRange(defaultPreset) });
      closePanel();
    };

    registerDropdown({
      contains(target) {
        return trigger.contains(target) || Boolean(panel && panel.contains(target));
      },
      close() {
        closePanel();
      },
      reposition() {
        positionPanel();
      },
    });
  }

  function clearFiltersFor(scope) {
    const root = (scope instanceof HTMLTableElement ? scope.closest(".overflow-hidden, .rounded-2xl, main") : scope) || document;
    root.querySelectorAll("[data-filter-status], [data-filter-partner], [data-filter-fulfillment]").forEach((select) => {
      select.value = "all";
      select._boonsSyncLabel?.();
    });
    root.querySelectorAll("[data-filter-from], [data-filter-to]").forEach((input) => {
      input.value = "";
      input._boonsSyncLabel?.();
    });
    root.querySelectorAll("[data-search]").forEach((input) => {
      input.value = "";
      input.dispatchEvent(new Event("boons:search-sync"));
    });
    root.querySelectorAll("[data-date-filter]").forEach((host) => host._boonsReset?.());
    if (document.body.hasAttribute("data-kpi")) document.querySelector(`[data-kpi="${document.body.getAttribute("data-kpi")}"]`)?.click();
    applyTableFilters();
    toast("Filters cleared");
  }

  function bindSearchClear(input) {
    const host = input.parentElement;
    if (!host || host.querySelector("[data-search-clear]")) return;
    host.classList.add("boons-search-host");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "boons-search-clear";
    button.setAttribute("data-search-clear", "");
    button.setAttribute("aria-label", "Clear search");
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    const sync = () => { button.hidden = !input.value; };
    button.addEventListener("click", () => {
      input.value = "";
      sync();
      applyTableFilters();
      input.focus();
    });
    input.addEventListener("input", sync);
    input.addEventListener("boons:search-sync", sync);
    host.appendChild(button);
    sync();
  }

  function addStatusGroups(select) {
    if (select.querySelector('option[value^="group:"]')) return;
    const present = new Set(Array.from(select.options).map((option) => option.value));
    const anchor = Array.from(select.options).find((option) => option.value === "all");
    let after = anchor;
    Object.entries(STATUS_GROUPS).forEach(([key, group]) => {
      if (!group.statuses.some((status) => present.has(status))) return;
      const option = document.createElement("option");
      option.value = `group:${key}`;
      option.textContent = group.label;
      if (after) after.insertAdjacentElement("afterend", option);
      else select.prepend(option);
      after = option;
    });
  }

  function bindFilters() {
    document.querySelectorAll("[data-date-filter]").forEach((host) => bindDateFilter(host));

    document.querySelectorAll("[data-filter-status]").forEach(addStatusGroups);
    const statusParam = new URLSearchParams(location.search).get("status");
    if (statusParam) {
      document.querySelectorAll("[data-filter-status]").forEach((select) => {
        if (Array.from(select.options).some((option) => option.value === statusParam)) select.value = statusParam;
      });
    }

    document.querySelectorAll("[data-search]").forEach((input) => {
      input.addEventListener("input", applyTableFilters);
      bindSearchClear(input);
    });

    document.querySelectorAll("[data-refresh-table]").forEach((button) => {
      button.addEventListener("click", () => {
        applyTableFilters();
        const label = button.getAttribute("aria-label") || "Refresh";
        toast(`${label.replace(/^Refresh\s*/i, "").replace(/^./, (c) => c.toUpperCase()) || "List"} refreshed`);
      });
    });

    document.querySelectorAll("[data-filter-status], [data-filter-partner], [data-filter-fulfillment], [data-filter-from], [data-filter-to]").forEach((node) => {
      node.addEventListener("change", applyTableFilters);
      node.addEventListener("input", applyTableFilters);
    });

    document.querySelectorAll("[data-range]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-range]").forEach((item) => {
          item.classList.toggle("bg-[#202B49]", item === button);
          item.classList.toggle("text-white", item === button);
          item.classList.toggle("bg-white", item !== button);
          item.classList.toggle("text-[#5A6472]", item !== button);
        });
        const map = { today: "today", week: "thisWeek", month: "thisMonth" };
        const preset = map[button.getAttribute("data-range")] || "today";
        const host = button.closest(".overflow-hidden")?.querySelector("[data-date-filter]");
        if (host) {
          host._boonsRange = { preset, ...presetRange(preset) };
          const label = host.querySelector("[data-label]");
          if (label) {
            const named = DATE_PRESETS.find((item) => item.key === preset);
            label.textContent = named?.label || "Today";
          }
        }
        applyTableFilters();
      });
    });

    document.querySelectorAll("[data-kpi]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.getAttribute("data-kpi");
        const current = document.body.getAttribute("data-kpi") === key ? "" : key;
        if (current) document.body.setAttribute("data-kpi", current);
        else document.body.removeAttribute("data-kpi");
        document.querySelectorAll("[data-kpi]").forEach((item) => {
          const on = item.getAttribute("data-kpi") === current;
          item.classList.toggle("ring-1", on);
          item.classList.toggle("ring-[#F45C1D]/30", on);
          item.querySelector("[data-card]")?.classList.toggle("border-[#F45C1D]", on);
          item.querySelector("[data-card]")?.classList.toggle("bg-[#FFFBF8]", on);
        });
        const title = document.getElementById("trip-title");
        const names = { pending: "Requested trips", progress: "In-progress trips", action: "Actionable trips", processed: "Processed trips" };
        if (title) title.textContent = names[current] || "All trips";
        applyTableFilters();
      });
    });

    document.querySelectorAll("[data-clear-filters]").forEach((button) => {
      button.addEventListener("click", () => {
        clearFiltersFor(button.closest(".overflow-hidden, .rounded-2xl, main") || document);
      });
    });

    document.querySelectorAll("[data-export-table]").forEach((button) => {
      button.addEventListener("click", () => {
        const selector = button.getAttribute("data-export-table");
        const table = document.querySelector(selector);
        if (!table) return;
        const name = button.getAttribute("data-export-name") || "records";
        const rows = Array.from(table.querySelectorAll("tbody tr")).filter((row) => !row.classList.contains("hidden") && !row.hasAttribute("data-empty-page"));
        const columns = Array.from(table.tHead.rows[0].cells)
          .map((th, index) => ({ index, label: th.textContent.replace(/\s+/g, " ").trim(), skip: th.getAttribute("data-sort") === "false" }))
          .filter((column) => column.label && !column.skip);
        const csv = (text) => `"${String(text).replace(/\s+/g, " ").trim().replace(/"/g, '""')}"`;
        const lines = [columns.map((column) => csv(column.label)).join(",")];
        rows.forEach((row) => {
          lines.push(columns.map((column) => csv(row.cells[column.index]?.textContent || "")).join(","));
        });
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${name}-export.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast(`Exported ${rows.length} ${name}`);
      });
    });

    bindBulkSelection();

    applyTableFilters();
  }

  function bindBulkSelection() {
    const bar = document.getElementById("delivery-bulk-bar");
    const table = document.getElementById("deliveries-table");
    if (!bar || !table) return;
    const all = table.querySelector("[data-select-all]");
    const boxes = () => Array.from(table.querySelectorAll("tbody [data-select-row]"));
    const visibleBoxes = () => boxes().filter((box) => {
      const row = box.closest("tr");
      return !row.classList.contains("hidden") && !row.hasAttribute("data-page-hidden");
    });
    const selected = () => boxes().filter((box) => box.checked && !box.closest("tr").classList.contains("hidden"));
    const sync = () => {
      const count = selected().length;
      bar.hidden = count === 0;
      const label = bar.querySelector("[data-bulk-count]");
      if (label) label.textContent = `${count} selected`;
      const visible = visibleBoxes();
      const checked = visible.filter((box) => box.checked).length;
      if (all) {
        all.checked = visible.length > 0 && checked === visible.length;
        all.indeterminate = checked > 0 && checked < visible.length;
      }
      boxes().forEach((box) => box.closest("tr").classList.toggle("is-selected", box.checked));
    };
    const clear = () => {
      boxes().forEach((box) => { box.checked = false; });
      sync();
    };
    table._boonsBulkSync = sync;
    all?.addEventListener("change", () => {
      visibleBoxes().forEach((box) => { box.checked = all.checked; });
      sync();
    });
    table.addEventListener("change", (event) => {
      if (event.target.matches("[data-select-row]")) sync();
    });
    table.addEventListener("click", (event) => {
      if (event.target.closest("[data-select-row], [data-select-all]")) event.stopPropagation();
    });
    bar.querySelector("[data-bulk-clear]")?.addEventListener("click", clear);
    bar.querySelectorAll("[data-bulk-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const count = selected().length;
        if (!count) return;
        const noun = `${count} deliver${count === 1 ? "y" : "ies"}`;
        const messages = {
          create_trip: `Trip created from ${noun}`,
          add_to_trip: `${noun.charAt(0).toUpperCase()}${noun.slice(1)} added to the trip`,
          assign_driver: `Driver assigned to ${noun}`,
        };
        toast(messages[button.getAttribute("data-bulk-action")] || "Done");
        clear();
      });
    });
    sync();
  }

  const CLIP_COLUMNS = ["organization", "driver", "customer", "name", "drop-off address", "address", "route"];

  function enhanceTables() {
    document.querySelectorAll("table").forEach((table) => {
      if (!table.tHead || !table.tBodies.length || table.classList.contains("trip-table")) return;
      const headers = Array.from(table.tHead.rows[0].cells);
      const labels = headers.map((th) => th.textContent.replace(/\s+/g, " ").trim().toLowerCase());
      const keyIndex = labels.findIndex((label, index) => label && !headers[index].querySelector("[data-select-all]"));
      const statusIndex = labels.indexOf("status");
      const actionsIndex = headers.findIndex((th) => th.getAttribute("data-sort") === "false" && !th.querySelector("[data-select-all]"));
      const selectIndex = headers.findIndex((th) => th.querySelector("[data-select-all]"));
      table.classList.add("boons-mobile-table");
      const mark = (index, cls) => {
        if (index < 0) return;
        headers[index]?.classList.add(cls);
        Array.from(table.tBodies[0].rows).forEach((row) => row.cells[index]?.classList.add(cls));
      };
      mark(keyIndex, "is-key-col");
      mark(statusIndex, "is-status-col");
      mark(actionsIndex, "is-actions-col");
      mark(selectIndex, "is-select-col");
      labels.forEach((label, index) => {
        if (!CLIP_COLUMNS.includes(label)) return;
        Array.from(table.tBodies[0].rows).forEach((row) => {
          const cell = row.cells[index];
          if (!cell) return;
          const target = cell.querySelector("a") || cell;
          const text = target.textContent.replace(/\s+/g, " ").trim();
          if (!text) return;
          cell.classList.add("boons-clip");
          target.setAttribute("title", text);
        });
      });
      Array.from(table.tBodies[0].rows).forEach((row) => {
        const status = row.getAttribute("data-status");
        if (!status) return;
        const pill = row.querySelector("span.ring-inset");
        if (pill) pill.outerHTML = window.boonsPill(status);
      });
    });
  }

  function renderFooter() {
    if (document.querySelector(".boons-footer")) return;
    const powered = (cls) => `<span class="boons-footer-powered ${cls}">Powered by <a href="https://boons.io" target="_blank" rel="noopener" class="boons-footer-brand">boons.io</a></span>`;
    const footer = document.createElement("footer");
    footer.className = "boons-footer";
    footer.innerHTML = `
      <div class="boons-footer-inner">
        <a href="https://www.boons.io/terms-of-service" target="_blank" rel="noopener"><span class="boons-footer-long">Terms of Service</span><span class="boons-footer-short">Terms</span></a>
        <a href="https://www.boons.io/privacy-policy" target="_blank" rel="noopener"><span class="boons-footer-long">Privacy Policy</span><span class="boons-footer-short">Privacy</span></a>
        ${powered("boons-footer-wide")}
        <a href="https://www.boons.io/accessibility-statement" target="_blank" rel="noopener">Accessibility</a>
        <a href="https://www.boons.io/contact" target="_blank" rel="noopener">Contact</a>
      </div>
      ${powered("boons-footer-narrow")}`;
    const content = document.getElementById("app-content");
    if (content) {
      content.classList.add("has-boons-footer");
      content.appendChild(footer);
    } else {
      document.body.classList.add("has-boons-footer");
      document.body.appendChild(footer);
    }
  }

  function bindPasswordToggles() {
    document.querySelectorAll("[data-password-toggle]").forEach((button) => {
      const input = button.parentElement.querySelector("input");
      if (!input) return;
      button.addEventListener("click", () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute("aria-label", show ? "Hide password" : "Show password");
        button.querySelector("[data-eye-open]")?.toggleAttribute("hidden", !show);
        button.querySelector("[data-eye-closed]")?.toggleAttribute("hidden", show);
      });
    });
  }

  function bindForms() {
    bindPasswordToggles();
    const login = document.getElementById("login-form");
    if (login) {
      login.addEventListener("submit", (event) => {
        event.preventDefault();
        const email = login.email.value.trim().toLowerCase();
        const password = login.password.value;
        const error = document.getElementById("login-error");
        const account = (window.BOONS.accounts || []).find((item) => item.email === email);
        if (!account || account.password !== password) {
          if (error) {
            error.textContent = "Invalid email or password";
            error.classList.remove("hidden");
          }
          return;
        }
        sessionStorage.setItem("boons.export.user", JSON.stringify({ email: account.email, name: account.name, role: account.role }));
        location.href = "dashboard.html";
      });
    }

    document.querySelectorAll("form[data-mock]").forEach((form) => {
      form.noValidate = true;
      bindLiveValidation(form);
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!validateForm(form, { focus: true })) return;
        toast(form.getAttribute("data-mock") || "Saved");
        if (form.id === "delivery-form") {
          const deliveryDialog = document.getElementById("delivery-dialog");
          if (deliveryDialog) {
            deliveryDialog.classList.add("hidden");
            deliveryDialog.classList.remove("flex");
            document.body.style.overflow = "";
          }
          form.reset();
          resetValidation(form);
          syncDeliveryForm(form);
        }
        const next = form.getAttribute("data-next");
        if (next) setTimeout(() => { location.href = next; }, 600);
      });
    });

    const DELETE_EFFECTS = {
      organization: "Its users and drivers will lose access.",
      user: "They will no longer be able to sign in to the console.",
      driver: "They will be removed from the fleet and stop receiving trips.",
    };
    document.querySelectorAll("[data-delete]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        const kind = button.getAttribute("data-delete-kind") || "";
        const name = button.getAttribute("data-delete-name") || "";
        const title = name ? `Remove ${name}?` : button.getAttribute("data-delete-title") || "Remove this record?";
        const description = name && DELETE_EFFECTS[kind]
          ? `${DELETE_EFFECTS[kind]} This cannot be undone.`
          : button.getAttribute("data-delete-description") || "This cannot be undone.";
        openConfirm({
          title,
          description,
          confirmLabel: "Remove",
          onConfirm: () => {
            const row = button.closest("tr");
            const redirect = button.getAttribute("data-delete-redirect");
            if (row) row.remove();
            syncPagedTables(false);
            toast(name ? `${name} removed` : "Removed");
            if (redirect) setTimeout(() => { location.href = redirect; }, 500);
          },
        });
      });
    });

    const delivery = document.getElementById("new-delivery");
    const dialog = document.getElementById("delivery-dialog");
    const deliveryForm = document.getElementById("delivery-form");
    if (deliveryForm) {
      deliveryForm.querySelector("[data-delivery-org]")?.addEventListener("change", () => syncDeliveryForm(deliveryForm, "org"));
      deliveryForm.querySelector("[data-delivery-fulfillment]")?.addEventListener("change", () => syncDeliveryForm(deliveryForm));
      syncDeliveryForm(deliveryForm, "org");
    }
    const openDeliveryDialog = () => {
      if (!dialog) return;
      dialog.classList.remove("hidden");
      dialog.classList.add("flex");
      document.body.style.overflow = "hidden";
      dialog.querySelector(".boons-dialog-body")?.scrollTo(0, 0);
    };
    const closeDeliveryDialog = () => {
      if (!dialog) return;
      dialog.classList.add("hidden");
      dialog.classList.remove("flex");
      document.body.style.overflow = "";
      if (deliveryForm) resetValidation(deliveryForm);
    };
    if (delivery && dialog) {
      delivery.addEventListener("click", openDeliveryDialog);
      dialog.querySelector("[data-close]")?.addEventListener("click", closeDeliveryDialog);
      document.getElementById("delivery-backdrop")?.addEventListener("click", closeDeliveryDialog);
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !dialog.classList.contains("hidden")) closeDeliveryDialog();
      });
    }
  }

  function syncDeliveryForm(form, changed) {
    const orgSelect = form.querySelector("[data-delivery-org]");
    const pickup = form.querySelector("[data-delivery-pickup]");
    if (changed === "org" && orgSelect && pickup) {
      const org = (window.BOONS?.orgs || []).find((item) => item.id === orgSelect.value);
      if (org && (!pickup.value || pickup.dataset.autofilled === "true")) {
        pickup.value = org.address || "";
        pickup.dataset.autofilled = "true";
        if (pickup.value) clearFieldError(pickup);
      }
    }
    if (pickup && !pickup.dataset.autofillBound) {
      pickup.dataset.autofillBound = "true";
      pickup.addEventListener("input", () => { pickup.dataset.autofilled = "false"; });
    }
    const scheduled = form.querySelector("[data-delivery-fulfillment]")?.value === "scheduled";
    form.querySelectorAll("[data-delivery-scheduled]").forEach((node) => {
      node.hidden = !scheduled;
      if (!scheduled) node.querySelectorAll("input, select").forEach(clearFieldError);
    });
  }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function isFieldHidden(field) {
    for (let node = field; node && node !== document.body; node = node.parentElement) {
      if (node.hidden) return true;
      if (node.classList?.contains("hidden") && !node.matches("[data-org-panel], [data-driver-panel]")) return true;
    }
    return false;
  }

  function fieldLabel(field) {
    const aria = field.getAttribute("aria-label");
    if (aria) return aria;
    const byFor = field.id ? document.querySelector(`label[for="${field.id}"]`) : null;
    const container = fieldBox(field).parentElement;
    const host = byFor || field.closest("label") || container?.querySelector(":scope > p, :scope > span, :scope > label");
    let text = "";
    if (host) {
      const clone = host.cloneNode(true);
      clone.querySelectorAll("input, select, textarea, .boons-select, button").forEach((node) => node.remove());
      text = clone.textContent;
    }
    text = String(text || field.name || "This field").replace(/\*/g, "").replace(/\s+/g, " ").trim();
    return text || "This field";
  }

  function validPhone(value) {
    const digits = value.replace(/\D/g, "");
    return /^\+?[\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }

  function fieldProblem(field, form) {
    if (field.disabled || field.type === "hidden" || isFieldHidden(field)) return "";
    const value = String(field.value || "").trim();
    const label = fieldLabel(field);
    const noun = /^[A-Z][a-z]/.test(label) ? label.charAt(0).toLowerCase() + label.slice(1) : label;
    if (field.required && !value) return field.tagName === "SELECT" ? `Select ${noun}` : `Enter ${noun}`;
    if (!value) return "";
    if (field.type === "email" && !EMAIL_RE.test(value)) return "Enter a valid email address, like name@example.com";
    if (field.type === "tel" && !validPhone(value)) return "Enter a valid phone number (7 to 15 digits)";
    if (field.type === "number") {
      const number = Number(value);
      if (Number.isNaN(number)) return "Enter a number";
      if (field.min !== "" && number < Number(field.min)) return `Enter ${field.min} or more`;
      if (field.max !== "" && number > Number(field.max)) return `Enter ${field.max} or less`;
    }
    if (field.minLength > 0 && value.length < field.minLength) return `Use at least ${field.minLength} characters`;
    if (field.type === "url" && !/^https?:\/\/\S+$/i.test(value)) return "Enter a full URL starting with https://";
    if (field.hasAttribute("data-password-confirm")) {
      const other = form?.querySelector("[data-password-new]");
      if (other && other.value !== field.value) return "Passwords do not match";
    }
    return "";
  }

  function fieldBox(field) {
    return field.closest(".boons-select, .boons-affix, .boons-key-row") || (field.parentElement?.classList.contains("items-stretch") ? field.parentElement : field);
  }

  function clearFieldError(field) {
    const box = fieldBox(field);
    box.classList.remove("is-invalid");
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    const message = box.nextElementSibling;
    if (message?.hasAttribute("data-field-error")) message.remove();
  }

  function setFieldError(field, message) {
    clearFieldError(field);
    if (!message) return;
    const box = fieldBox(field);
    box.classList.add("is-invalid");
    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    const note = document.createElement("p");
    note.className = "boons-field-error";
    note.setAttribute("data-field-error", "");
    note.id = `${field.name || "field"}-error-${Math.random().toString(36).slice(2, 7)}`;
    note.textContent = message;
    field.setAttribute("aria-describedby", note.id);
    box.insertAdjacentElement("afterend", note);
  }

  function formFields(form) {
    return Array.from(form.querySelectorAll("input, select, textarea")).filter((field) => field.name && !field.closest("[data-multi-select]"));
  }

  function panelOf(field) {
    return field.closest("[data-org-panel], [data-driver-panel]");
  }

  function tabFor(panel) {
    if (!panel) return null;
    const key = panel.getAttribute("data-org-panel") || panel.getAttribute("data-driver-panel");
    return document.querySelector(`[data-org-tab="${key}"], [data-driver-tab="${key}"]`);
  }

  function updateTabStates(form, attempted) {
    form.querySelectorAll("[data-org-panel], [data-driver-panel]").forEach((panel) => {
      const tab = tabFor(panel);
      const state = tab?.querySelector("[data-tab-state]");
      if (!state) return;
      const fields = formFields(form).filter((field) => panelOf(field) === panel && !field.disabled && !isFieldHidden(field));
      const required = fields.filter((field) => field.required);
      const problems = fields.filter((field) => fieldProblem(field, form)).length;
      state.className = "boons-tab-state";
      state.removeAttribute("title");
      tab.removeAttribute("aria-description");
      if (problems && (attempted || form._boonsAttempted)) {
        state.classList.add("is-error");
        state.setAttribute("title", `${problems} field${problems === 1 ? "" : "s"} to fix`);
        tab.setAttribute("aria-description", `${problems} field${problems === 1 ? "" : "s"} to fix`);
      } else if (problems && required.length) {
        state.classList.add("is-pending");
        state.setAttribute("title", "Has required fields");
      } else if (required.length || form._boonsAttempted) {
        state.classList.add("is-done");
        state.setAttribute("title", "Complete");
      }
    });
  }

  function resetValidation(form) {
    form._boonsAttempted = false;
    formFields(form).forEach(clearFieldError);
    const summary = form.querySelector("[data-form-summary]");
    if (summary) {
      summary.hidden = true;
      summary.classList.add("hidden");
      summary.textContent = "";
    }
    updateTabStates(form);
  }

  function validateForm(form, { focus } = {}) {
    form._boonsAttempted = true;
    const problems = [];
    formFields(form).forEach((field) => {
      const message = fieldProblem(field, form);
      setFieldError(field, message);
      if (message) problems.push(field);
    });
    updateTabStates(form, true);
    const summary = form.querySelector("[data-form-summary]");
    if (summary) {
      if (problems.length) {
        const byTab = new Map();
        problems.forEach((field) => {
          const tab = tabFor(panelOf(field));
          const name = tab ? tab.querySelector("span")?.textContent.trim() || tab.textContent.trim() : "This form";
          byTab.set(name, (byTab.get(name) || 0) + 1);
        });
        summary.hidden = false;
        summary.classList.remove("hidden");
        summary.textContent = `Fix ${problems.length} field${problems.length === 1 ? "" : "s"} before saving: ${Array.from(byTab, ([name, count]) => `${name} (${count})`).join(", ")}.`;
      } else {
        summary.hidden = true;
        summary.classList.add("hidden");
        summary.textContent = "";
      }
    }
    if (problems.length && focus) {
      const first = problems[0];
      const tab = tabFor(panelOf(first));
      if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
      const target = first.closest(".boons-select")?.querySelector(".boons-select-trigger") || first;
      requestAnimationFrame(() => {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "center", behavior: "smooth" });
      });
    }
    return problems.length === 0;
  }

  function bindLiveValidation(form) {
    if (form._boonsLive) return;
    form._boonsLive = true;
    const check = (event) => {
      const field = event.target;
      if (!(field instanceof HTMLElement) || !field.name || field.closest("[data-multi-select]")) return;
      const typed = ["email", "tel", "number", "url"].includes(field.type) || field.hasAttribute("data-password-confirm");
      const flagged = fieldBox(field).classList.contains("is-invalid");
      if (event.type === "input" && !typed && !flagged) return;
      const message = fieldProblem(field, form);
      if (event.type === "input" && message && !flagged && !(typed && String(field.value).trim())) return;
      if (event.type === "input" && field.required && !String(field.value).trim() && !form._boonsAttempted) {
        clearFieldError(field);
        return;
      }
      setFieldError(field, message);
      updateTabStates(form);
    };
    form.addEventListener("input", check);
    form.addEventListener("change", check);
    form.addEventListener("focusout", (event) => {
      const field = event.target;
      if (!(field instanceof HTMLElement) || !field.name || !String(field.value || "").trim()) return;
      setFieldError(field, fieldProblem(field, form));
      updateTabStates(form);
    });
    updateTabStates(form);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function prettyLabel(value) {
    if (value == null || value === "") return "";
    const text = String(value).replace(/_/g, " ").trim();
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function tripIdDisplay(code) {
    const body = String(code || "").replace(/^TRP-/i, "");
    return body ? body.slice(-8).toUpperCase() : "";
  }

  const TRIP_ICONS = {
    clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  };

  function tripField(label, value, wide) {
    const empty = value == null || String(value).trim() === "";
    const body = empty ? '<span class="trip-empty">—</span>' : escapeHtml(value);
    return `<div class="trip-field${wide ? " trip-field-wide" : ""}"><p class="trip-label">${escapeHtml(label)}</p><div class="trip-value">${body}</div></div>`;
  }

  function tripHtmlField(label, html, wide) {
    return `<div class="trip-field${wide ? " trip-field-wide" : ""}"><p class="trip-label">${escapeHtml(label)}</p><div class="trip-value">${html}</div></div>`;
  }

  function tripSection({ icon, title, description, body, open, locked, extra }) {
    const head = locked
      ? `<div class="trip-section-trigger trip-section-static">`
      : `<button type="button" class="trip-section-trigger" data-trip-toggle aria-expanded="${open ? "true" : "false"}" aria-label="${escapeHtml(title)}, ${open ? "collapse" : "expand"} section" data-section-title="${escapeHtml(title)}">`;
    const headEnd = locked ? "</div>" : "</button>";
    const chevron = locked
      ? ""
      : `<svg class="trip-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
    return `<section class="trip-section" data-open="${locked || open ? "true" : "false"}"${locked ? ' data-locked="true"' : ""}>
      ${head}
        <span class="trip-icon" aria-hidden="true">${icon}</span>
        <span class="trip-section-copy"><span class="trip-section-title">${escapeHtml(title)}</span><span class="trip-section-desc">${escapeHtml(description)}</span></span>
        ${extra || ""}${chevron}
      ${headEnd}
      <div class="trip-panel"><div class="trip-panel-inner">${body}</div></div>
    </section>`;
  }

  function tripAction(label, icon) {
    return `<button type="button" class="trip-icon-btn" data-trip-action aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${icon}</button>`;
  }

  function tripTable(headers, bodyHtml, minWidth) {
    const head = headers.map((header) => {
      const classes = [header.center ? "trip-actions" : "", header.wrap ? "trip-wrap" : "", header.pinned ? "trip-pinned" : ""].filter(Boolean).join(" ");
      return `<th${classes ? ` class="${classes}"` : ""}>${escapeHtml(header.label)}</th>`;
    }).join("");
    return `<div class="overflow-x-auto"><table class="trip-table" style="min-width:${minWidth || 980}px"><thead><tr>${head}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
  }

  function renderTripDetail(record, requestedId) {
    const host = document.getElementById("trip-sections");
    const title = document.getElementById("trip-title");
    const subtitle = document.getElementById("trip-subtitle");
    const crumb = document.querySelector("header .truncate.font-medium");
    if (!host) return;
    if (!record) {
      if (title) title.textContent = "Trip";
      if (subtitle) subtitle.textContent = "Open a trip from the list to see its record.";
      if (crumb) crumb.textContent = "Trip";
      const message = requestedId ? "This trip is not in the console data." : "Open a trip from the list to see its record.";
      host.innerHTML = `<section class="trip-section" data-open="true"><div class="trip-panel-inner" style="border-top:0;margin-top:16px"><p class="trip-empty-copy" style="margin-top:0">${escapeHtml(message)}</p></div></section>`;
      return;
    }

    const driver = record.driver && record.driver !== "Unassigned"
      ? (window.BOONS.drivers || []).find((item) => `${item.first} ${item.last}` === record.driver) || null
      : null;
    const deliveries = (window.BOONS.deliveries || []).filter((item) => item.trip && item.trip === record.code);
    const driverPhone = driver && driver.phone ? driver.phone : "";
    const tripId = tripIdDisplay(record.code);
    if (!inScope(record.orgId)) {
      showNoAccess("record");
      return;
    }
    const orgRecord = (window.BOONS.orgs || []).find((item) => item.id === record.orgId) || null;
    const driverName = record.driver && record.driver !== "Unassigned" ? record.driver : "No driver assigned";
    if (title) title.innerHTML = `<span>Trip ${escapeHtml(tripId)}</span>${window.boonsPill(record.status)}`;
    if (subtitle) {
      subtitle.innerHTML = `<span>${escapeHtml(orgRecord?.name || record.org || "")}</span><span aria-hidden="true">·</span><span>Driver: ${escapeHtml(driverName)}</span><span aria-hidden="true">·</span><span>Created ${escapeHtml(formatWhen(record.created))}</span>`;
    }
    if (crumb) crumb.textContent = `Trip ${tripId}`;
    document.title = `Trip ${tripId} · boons`;
    const headActions = document.getElementById("trip-head-actions");
    if (headActions && !headActions.querySelector("[data-trip-redelivery]")) {
      headActions.insertAdjacentHTML("afterbegin", `<button type="button" class="trip-redelivery" data-trip-redelivery="${escapeHtml(tripId)}">Re-delivery</button>`);
    }

    const refreshIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 12a9 9 0 1 1-2.2-5.8"/><path d="M21 3v6h-6"/></svg>';
    const eyeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
    const historyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>';

    const deliveryHeaders = [
      { label: "Order", wrap: true },
      { label: "Customer", wrap: true },
      { label: "Pickup and drop-off", wrap: true },
      { label: "Status" },
      { label: "Charged / partner fee" },
      { label: "Distance" },
      { label: "Actions", center: true, pinned: true },
    ];
    const deliveryBody = deliveries.length
      ? deliveries.map((delivery) => `<tr>
          <td class="trip-wrap"><b>${escapeHtml(delivery.code || "—")}</b><br><span class="trip-sub">${escapeHtml(delivery.created ? formatWhen(delivery.created) : "—")}</span></td>
          <td class="trip-wrap">${escapeHtml(delivery.customer || "—")}</td>
          <td class="trip-wrap"><span class="trip-sub">From</span> ${escapeHtml(orgRecord?.address || "—")}<br><span class="trip-sub">To</span> ${escapeHtml(delivery.address || "—")}</td>
          <td>${window.boonsPill(delivery.status)}</td>
          <td>—</td>
          <td>—</td>
          <td class="trip-actions trip-pinned"><span class="trip-action-group">${tripAction("Delivery history", historyIcon)}${tripAction("View delivery", eyeIcon)}</span></td>
        </tr>`).join("")
      : `<tr><td colspan="7" class="trip-empty-copy">No deliveries to display</td></tr>`;
    const historyEntries = [];
    if (record.created) historyEntries.push({ html: `<span class="boons-timeline-label">Trip created</span>`, meta: formatWhen(record.created) });
    if (record.status) historyEntries.push({ html: window.boonsPill(record.status), meta: "Current status", current: true });
    const historyTimeline = historyEntries.length
      ? `<ol class="boons-timeline">${historyEntries.map((entry) => `<li class="boons-timeline-step${entry.current ? " is-current" : ""}"><span class="boons-timeline-dot" aria-hidden="true"></span><div class="boons-timeline-body">${entry.html}<span class="boons-timeline-meta">${escapeHtml(entry.meta)}</span></div></li>`).join("")}</ol>`
      : '<p class="trip-empty-copy">No status record found</p>';
    const requestedHeaders = [
      { label: "Driver name" },
      { label: "Requested at" },
      { label: "Status" },
    ];
    const fulfillmentValue = record.fulfillment === "catering" ? "catering" : "standard";
    const pickupChoices = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60]
      .map((minutes) => `<option value="${minutes}">${minutes} mins</option>`)
      .join("");
    const org = (window.BOONS.orgs || []).find((item) => item.id === record.orgId) || null;
    const partnerNames = { boons: "boons", doordash: "DoorDash", uber_eats: "Uber Eats", postmates: "Postmates", other: "Uber Eats" };
    const requestType = record.fulfillment === "scheduled" ? "Scheduled" : "Real-time";
    const fallbackPartner = org && org.partner ? (partnerNames[org.partner] || prettyLabel(org.partner)) : "Uber Eats";
    const fallbackDeliveryId = `del_${tripId.toLowerCase()}`;
    const fallbackStatus = ({ completed: "Delivered", processed: "Delivered", in_progress: "En route", picked_up: "Picked up", canceled: "Canceled", returned: "Returned" })[record.status] || prettyLabel(record.status) || "Delivered";
    const column = (fields) => `<div class="trip-detail-col">${fields}</div>`;
    const driverOptions = (window.BOONS.drivers || []).map((item) => {
      const name = [item.first, item.last].filter(Boolean).join(" ");
      const selected = name === record.driver ? " selected" : "";
      return `<option value="${escapeHtml(item.id)}"${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    host.innerHTML = [
      tripSection({
        icon: TRIP_ICONS.clipboard,
        title: "Trip details",
        description: "Trip identification, status, route, and fulfillment",
        locked: true,
        
        body: `<div class="trip-detail-grid">
          ${column([
            tripField("Trip ID", tripId),
            tripField("Trip created date", formatWhen(record.created)),
            tripField("Request type", requestType),
            `<div class="trip-field"><p class="trip-label">Fulfillment</p><div class="trip-value"><select id="trip-fulfillment" class="trip-select" aria-label="Fulfillment"><option value="standard"${fulfillmentValue === "standard" ? " selected" : ""}>Standard</option><option value="catering"${fulfillmentValue === "catering" ? " selected" : ""}>Catering</option></select></div></div>`,
            `<div class="trip-field"><p class="trip-label">Change status</p><div class="trip-value"><select id="trip-boons-status" class="trip-select" aria-label="Change status"><option value="" selected>Keep current status</option><option value="auto_cancel">Auto cancel</option></select></div></div>`,
            `<div class="trip-field" id="trip-pickup-field"><p class="trip-label">Pickup time</p><div class="trip-value trip-pickup-controls"><select id="trip-pickup-time" class="trip-select" aria-label="Pickup time"><option value="">Select</option>${pickupChoices}<option value="custom">Custom</option></select><input id="trip-pickup-custom" class="trip-mins" type="number" min="1" max="300" inputmode="numeric" placeholder="Enter mins" hidden /></div></div>`,
          ].join(""))}
          ${column([
            `<div class="trip-field"><p class="trip-label" id="trip-network-label">Delivery network</p><div class="trip-network" role="radiogroup" aria-labelledby="trip-network-label"><label class="trip-radio"><input type="radio" name="trip-network" value="boons" checked />boons drivers</label><label class="trip-radio"><input type="radio" name="trip-network" value="fallback" />Fallback partner</label></div></div>`,
            `<div class="trip-field" id="trip-assign-driver"><p class="trip-label">Assign driver</p><div class="trip-value"><select id="trip-driver" class="trip-select" aria-label="Assign driver"><option value="">Select a driver</option>${driverOptions}</select></div></div>`,
            `<div class="trip-field" id="trip-fallback-network" hidden><p class="trip-label">Fallback network</p><div class="trip-value"><select id="trip-network-partner" class="trip-select" aria-label="Fallback network"><option value="">Select a partner</option><option value="uber_eats">Uber Eats</option><option value="doordash">DoorDash</option><option value="third_party">Third party</option></select></div></div>`,
            tripField("Fallback partner", fallbackPartner),
            tripField("Fallback delivery ID", fallbackDeliveryId),
            tripField("Fallback status", fallbackStatus),
            tripField("Route", record.route || "None"),
          ].join(""))}
        </div>
        <div class="trip-form-actions">
          <button type="button" class="trip-cancel" data-trip-cancel>Cancel</button>
          <button type="button" class="trip-update" data-trip-update="${escapeHtml(tripId)}">Update trip</button>
        </div>`,
      }),
      tripSection({
        icon: TRIP_ICONS.user,
        title: "Driver and pickup details",
        description: "Assigned driver and pickup timing",
        open: false,
        body: `<div class="trip-detail-grid">
          ${column([
            tripField("Driver name", record.driver),
            tripField("Driver phone number", driverPhone),
            tripField("Driver phone number for customer", driverPhone),
            tripField("Estimated pickup time", ""),
          ].join(""))}
          ${column([
            tripField("Estimated delivery time", ""),
            tripField("Actual pickup time", ""),
            tripField("Actual delivery time", ""),
            tripField("Other info", ""),
          ].join(""))}
        </div>`,
      }),
      tripSection({
        icon: TRIP_ICONS.package,
        title: "Deliveries",
        description: "Order, customer, pickup, and drop-off details",
        open: true,
        body: tripTable(deliveryHeaders, deliveryBody, 760),
      }),
      tripSection({
        icon: TRIP_ICONS.clock,
        title: "Trip history",
        description: "Status changes for this trip",
        open: false,
        body: historyTimeline,
      }),
      tripSection({
        icon: TRIP_ICONS.users,
        title: "Requested drivers",
        description: "Drivers who were sent this trip request",
        open: false,
        body: tripTable(requestedHeaders, '<tr><td colspan="3" class="trip-empty-copy">No drivers were sent the trip request</td></tr>', 640),
      }),
    ].join("");
    bindTripEditors();
  }

  function bindTripEditors() {
    const status = document.getElementById("trip-boons-status");
    const pickupField = document.getElementById("trip-pickup-field");
    const pickup = document.getElementById("trip-pickup-time");
    const custom = document.getElementById("trip-pickup-custom");
    if (!status || !pickupField || !pickup || !custom) return;
    const sync = () => {
      const showPickup = status.value === "";
      pickupField.hidden = !showPickup;
      custom.hidden = !(showPickup && pickup.value === "custom");
    };
    status.addEventListener("change", sync);
    pickup.addEventListener("change", sync);
    sync();
    const assignDriver = document.getElementById("trip-assign-driver");
    const fallbackNetwork = document.getElementById("trip-fallback-network");
    const syncNetwork = (value) => {
      if (!assignDriver || !fallbackNetwork) return;
      assignDriver.hidden = value !== "boons";
      fallbackNetwork.hidden = value !== "fallback";
    };
    document.querySelectorAll('input[name="trip-network"]').forEach((input) => {
      input.addEventListener("change", () => {
        if (input.checked) syncNetwork(input.value);
      });
    });
    syncNetwork("boons");

    const initial = {
      fulfillment: document.getElementById("trip-fulfillment")?.value || "standard",
      status: status.value,
      pickup: pickup.value,
      custom: custom.value,
      driver: document.getElementById("trip-driver")?.value || "",
      partner: document.getElementById("trip-network-partner")?.value || "",
      network: "boons",
    };
    const setSelect = (id, value) => {
      const node = document.getElementById(id);
      if (!node) return;
      node.value = value;
      node.dispatchEvent(new Event("change", { bubbles: true }));
    };
    document.querySelector("[data-trip-cancel]")?.addEventListener("click", (event) => {
      event.preventDefault();
      setSelect("trip-fulfillment", initial.fulfillment);
      setSelect("trip-boons-status", initial.status);
      setSelect("trip-pickup-time", initial.pickup);
      custom.value = initial.custom;
      setSelect("trip-driver", initial.driver);
      setSelect("trip-network-partner", initial.partner);
      const radio = document.querySelector(`input[name="trip-network"][value="${initial.network}"]`);
      if (radio) radio.checked = true;
      syncNetwork(initial.network);
      sync();
      toast("Trip changes canceled");
    });
    document.querySelector("[data-trip-update]")?.addEventListener("click", (event) => {
      event.preventDefault();
      toast(`Trip ${event.currentTarget.getAttribute("data-trip-update")} updated`);
    });
  }

  function fillDetail() {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || (location.hash ? location.hash.replace(/^#/, "") : "");
    const kind = document.body.getAttribute("data-detail");
    if (kind === "trips") {
      const record = id && window.BOONS ? (window.BOONS.trips || []).find((item) => item.id === id) : null;
      renderTripDetail(record, id);
      return;
    }
    if (!kind || !id || !window.BOONS) return;
    const record = (window.BOONS[kind] || []).find((item) => item.id === id);
    if (!record) return;
    if (!inScope(kind === "orgs" ? record.id : record.orgId)) {
      showNoAccess("record");
      return;
    }
    document.querySelectorAll("[data-field]").forEach((node) => {
      const key = node.getAttribute("data-field");
      const value = record[key];
      if (value == null) return;
      if (node.hasAttribute("data-pill")) node.innerHTML = window.boonsPill(value);
      else if (node.hasAttribute("data-when")) node.textContent = formatWhen(value);
      else node.textContent = value;
    });
    document.querySelectorAll("[data-field-value]").forEach((node) => {
      const key = node.getAttribute("data-field-value");
      if (record[key] != null) {
        node.value = record[key];
        node._boonsSyncLabel?.();
      }
    });
    document.querySelectorAll("[data-field-select]").forEach((node) => {
      const key = node.getAttribute("data-field-select");
      if (record[key] != null) {
        const wanted = String(record[key]);
        const match = Array.from(node.options).find((option) => option.value === wanted)
          || Array.from(node.options).find((option) => option.value.toLowerCase() === wanted.toLowerCase() || option.textContent.trim().toLowerCase() === wanted.toLowerCase());
        if (match) node.value = match.value;
        node._boonsSyncLabel?.();
      }
    });
    if (kind === "orgs") renderOrgSummary(record);
    if (kind === "drivers") {
      const title = document.querySelector("[data-driver-title]");
      if (title) title.textContent = [record.first, record.last].filter(Boolean).join(" ") || "Driver";
      const crumb = document.querySelector("header .truncate.font-medium");
      if (crumb) crumb.textContent = [record.first, record.last].filter(Boolean).join(" ") || "Driver";
      document.querySelector("[data-driver-rate-type]")?.dispatchEvent(new Event("change"));
      document.querySelector("[data-driver-tip-type]")?.dispatchEvent(new Event("change"));
      const deleteBtn = document.getElementById("driver-delete");
      if (deleteBtn) {
        const name = [record.first, record.last].filter(Boolean).join(" ") || "This driver";
        deleteBtn.setAttribute("data-delete-description", `${name} will be removed from the fleet. This cannot be undone.`);
      }
    }
  }

  function renderOrgSummary(record) {
    const title = document.querySelector("[data-org-title]");
    if (title) title.textContent = record.name || "Organization";
    const crumb = document.querySelector("header .truncate.font-medium");
    if (crumb) crumb.textContent = record.name || "Organization";
    document.title = `${record.name || "Organization"} · boons`;
    const subtitle = document.querySelector("[data-org-subtitle]");
    if (subtitle) subtitle.textContent = [record.type, record.address].filter(Boolean).join(" · ") || subtitle.textContent;
    const strip = document.getElementById("org-summary");
    if (!strip) return;
    const partnerNames = { boons: "boons", doordash: "DoorDash", uber_eats: "Uber Eats", postmates: "Postmates", other: "Other" };
    const activeDrivers = (window.BOONS.drivers || []).filter((driver) => driver.orgId === record.id && driver.status === "active").length;
    const today = previewNow();
    const tripsToday = (window.BOONS.trips || []).filter((trip) => trip.orgId === record.id && sameDay(new Date(trip.created), today)).length;
    const item = (label, value) => `<div class="org-summary-item"><p class="org-summary-label">${escapeHtml(label)}</p><div class="org-summary-value">${value}</div></div>`;
    strip.innerHTML = [
      item("Status", window.boonsPill(record.status)),
      item("Partner", escapeHtml(partnerNames[record.partner] || prettyLabel(record.partner) || "—")),
      item("Active drivers", String(activeDrivers)),
      item("Trips today", String(tripsToday)),
    ].join("");
  }

  function setSwitchState(button, checked) {
    button.setAttribute("aria-checked", checked ? "true" : "false");
    // Colors/knob position come from .boons-switch CSS via aria-checked.
    button.style.background = "";
    const knob = button.querySelector(".boons-switch-knob, span");
    if (knob) {
      knob.style.left = "";
      knob.classList.add("boons-switch-knob");
    }
    button.classList.add("boons-switch");
  }

  function syncScheduledFields() {
    const host = document.querySelector('[data-multi-select][data-name="request_type"]');
    const hidden = host?.querySelector('input[type="hidden"]');
    const values = (hidden?.value || "").split(",").filter(Boolean);
    document.querySelectorAll("[data-scheduled-fields]").forEach((node) => {
      node.classList.toggle("hidden", !values.includes("scheduled"));
    });
  }

  function updateRatePreview(section) {
    const base = Number(section.querySelector(`[name$="_base_price"]`)?.value || 0);
    const per = Number(section.querySelector(`[name$="_cost_per_distance"]`)?.value || 0);
    const min = Number(section.querySelector(`[name$="_min_distance"]`)?.value || 0);
    const sample = Math.max(min, 5);
    const estimate = base + Math.max(0, sample - min) * per;
    const preview = section.querySelector("[data-rate-preview]");
    if (preview) preview.textContent = `$${estimate.toFixed(2)}`;
  }

  function bindDriverForm() {
    const form = document.getElementById("driver-form");
    if (!form) return;

    const setDriverTab = (tab) => {
      document.querySelectorAll("[data-driver-tab]").forEach((button) => {
        const on = button.getAttribute("data-driver-tab") === tab;
        ["bg-[#202B49]", "text-white", "bg-[#EEF0F3]", "text-[#5A6472]", "hover:bg-[#E4E7EC]"].forEach((cls) => button.classList.remove(cls));
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-selected", on ? "true" : "false");
        button.tabIndex = on ? 0 : -1;
      });
      document.querySelectorAll("[data-driver-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.getAttribute("data-driver-panel") !== tab);
      });
    };

    const syncCompensationFields = () => {
      const rateType = form.querySelector("[data-driver-rate-type]")?.value || "flat";
      const tipType = form.querySelector("[data-driver-tip-type]")?.value || "";
      const distanceFields = form.querySelector("[data-driver-distance-fields]");
      const tipFields = form.querySelector("[data-driver-tip-fields]");
      distanceFields?.classList.toggle("hidden", rateType !== "distance");
      tipFields?.classList.toggle("hidden", !tipType || tipType === "none");
    };

    document.querySelectorAll("[data-driver-tab]").forEach((button) => {
      button.addEventListener("click", () => setDriverTab(button.getAttribute("data-driver-tab")));
    });
    bindTabKeys("[data-driver-tab]");
    const firstDriverTab = document.querySelector('[data-driver-tab][aria-selected="true"]') || document.querySelector("[data-driver-tab]");
    if (firstDriverTab) setDriverTab(firstDriverTab.getAttribute("data-driver-tab"));

    form.querySelector("[data-driver-rate-type]")?.addEventListener("change", syncCompensationFields);
    form.querySelector("[data-driver-tip-type]")?.addEventListener("change", syncCompensationFields);
    syncCompensationFields();
  }

  function setMultiOptionState(option, on) {
    const check = option.querySelector("[data-check]");
    if (!check) return;
    check.classList.toggle("border-[#F45C1D]", on);
    check.classList.toggle("bg-[#F45C1D]", on);
    check.classList.toggle("text-white", on);
    check.classList.toggle("border-[#CBD1D9]", !on);
    check.classList.toggle("bg-white", !on);
    check.textContent = on ? "✓" : "";
  }

  function bindSwitches() {
    document.querySelectorAll("[data-switch]").forEach((button) => {
      // Normalize legacy inline-styled switches onto the shared CSS classes.
      button.classList.add("boons-switch");
      button.style.background = "";
      const knob = button.querySelector("span");
      if (knob) {
        knob.classList.add("boons-switch-knob");
        knob.style.left = "";
        knob.style.top = "";
      }
      if (button.dataset.bound === "true") return;
      button.dataset.bound = "true";
      button.addEventListener("click", () => {
        const next = button.getAttribute("aria-checked") !== "true";
        setSwitchState(button, next);
      });
    });
  }

  function bindMultiSelects() {
    document.querySelectorAll("[data-multi-select]").forEach((host) => {
      if (host.dataset.bound === "true") return;
      host.dataset.bound = "true";
      const trigger = host.querySelector("[data-multi-trigger]");
      const menu = host.querySelector("[data-multi-menu]");
      const label = host.querySelector("[data-multi-label]");
      const hidden = host.querySelector('input[type="hidden"]');
      if (!trigger || !menu || !label || !hidden) return;

      const sync = () => {
        const selected = Array.from(host.querySelectorAll("[data-multi-option]")).filter((option) => {
          const check = option.querySelector("[data-check]");
          return check?.classList.contains("bg-[#F45C1D]");
        });
        const values = selected.map((option) => option.getAttribute("data-multi-option"));
        const texts = selected.map((option) => option.textContent.replace("✓", "").trim());
        hidden.value = values.join(",");
        label.textContent = texts.length ? texts.join(", ") : trigger.getAttribute("data-placeholder") || "Select";
        label.classList.toggle("text-[#202B49]", texts.length > 0);
        label.classList.toggle("text-[#8A93A0]", texts.length === 0);
        if (host.getAttribute("data-name") === "request_type") syncScheduledFields();
      };

      host._syncMultiSelect = sync;

      trigger.addEventListener("click", () => {
        const opening = menu.classList.contains("hidden");
        if (opening) closeOpenDropdowns();
        menu.classList.toggle("hidden");
        if (!menu.classList.contains("hidden")) placePopover(menu, trigger);
      });

      host.querySelectorAll("[data-multi-option]").forEach((option) => {
        option.addEventListener("click", () => {
          const check = option.querySelector("[data-check]");
          if (!check) return;
          const on = !check.classList.contains("bg-[#F45C1D]");
          const limit = Number(host.getAttribute("data-multi-limit") || 0);
          if (on && limit === 1) {
            host.querySelectorAll("[data-multi-option]").forEach((other) => setMultiOptionState(other, other === option));
          } else {
            setMultiOptionState(option, on);
          }
          sync();
        });
      });

      document.addEventListener("mousedown", (event) => {
        if (!host.contains(event.target) && !menu.contains(event.target)) menu.classList.add("hidden");
      });
      registerDropdown({
        menu,
        contains(target) {
          return host.contains(target) || menu.contains(target);
        },
        close() {
          menu.classList.add("hidden");
        },
        reposition() {
          if (!menu.classList.contains("hidden")) placePopover(menu, trigger);
        },
      });
      if (menu.querySelectorAll("[data-multi-option]").length > 8 && !menu.querySelector("[data-multi-search]")) {
        const search = document.createElement("input");
        search.type = "search";
        search.setAttribute("data-multi-search", "");
        search.className = "boons-select-search";
        search.placeholder = "Search";
        search.setAttribute("aria-label", "Search options");
        search.addEventListener("input", () => {
          const query = search.value.trim().toLowerCase();
          let visible = 0;
          host.querySelectorAll("[data-multi-option]").forEach((option) => {
            const match = !query || option.textContent.toLowerCase().includes(query);
            option.hidden = !match;
            if (match) visible += 1;
          });
          let empty = menu.querySelector("[data-multi-empty]");
          if (!empty) {
            empty = document.createElement("p");
            empty.setAttribute("data-multi-empty", "");
            empty.className = "boons-select-empty";
            empty.textContent = "No matches";
            menu.appendChild(empty);
          }
          empty.hidden = visible !== 0;
        });
        search.addEventListener("keydown", (event) => event.stopPropagation());
        menu.prepend(search);
      }
    });
  }

  function bindUserForm() {
    const form = document.getElementById("user-form");
    if (!form) return;

    const roleSelect = form.querySelector("[data-user-role]");
    const hint = form.querySelector("[data-user-org-hint]");
    const orgHost = form.querySelector('[data-multi-select][data-name="organization_ids"]');

    const syncRoleRules = () => {
      const role = roleSelect?.value || "PARTNER";
      if (hint) {
        hint.textContent =
          role === "DISPATCHER"
            ? "Choose at least 7 organizations this dispatcher can open from the header."
            : role === "ORGANIZATION_ADMIN"
              ? "Choose the one organization this admin manages."
              : "Which organizations this user can access.";
      }
      if (orgHost) {
        orgHost.setAttribute("data-multi-limit", role === "ORGANIZATION_ADMIN" ? "1" : "0");
        if (role === "ORGANIZATION_ADMIN") {
          const selected = Array.from(orgHost.querySelectorAll("[data-multi-option]")).filter((option) =>
            option.querySelector("[data-check]")?.classList.contains("bg-[#F45C1D]")
          );
          if (selected.length > 1) {
            const keep = selected[selected.length - 1];
            orgHost.querySelectorAll("[data-multi-option]").forEach((option) => setMultiOptionState(option, option === keep));
            orgHost._syncMultiSelect?.();
          }
        }
      }
    };

    roleSelect?.addEventListener("change", syncRoleRules);
    syncRoleRules();
  }

  function bindOrganizationForm() {
    const form = document.getElementById("organization-form");
    if (!form) return;

    document.querySelectorAll("[data-org-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        const tab = button.getAttribute("data-org-tab");
        document.querySelectorAll("[data-org-tab]").forEach((item) => {
          const on = item === button;
          item.classList.toggle("bg-[#202B49]", false);
          item.classList.toggle("text-white", false);
          item.classList.toggle("bg-[#FFF1E8]", false);
          item.classList.toggle("text-[#C2450F]", false);
          item.classList.toggle("is-active", on);
          item.setAttribute("aria-selected", on ? "true" : "false");
          item.tabIndex = on ? 0 : -1;
        });
        document.querySelectorAll("[data-org-panel]").forEach((panel) => {
          panel.classList.toggle("hidden", panel.getAttribute("data-org-panel") !== tab);
        });
      });
    });
    bindTabKeys("[data-org-tab]");
    (document.querySelector('[data-org-tab][aria-selected="true"]') || document.querySelector("[data-org-tab]"))?.click();

    const pos = form.querySelector('select[name="pos_system"]');
    const posFields = form.querySelector("[data-pos-fields]");
    const syncPos = () => {
      if (!pos || !posFields) return;
      posFields.hidden = pos.value === "none";
    };
    pos?.addEventListener("change", syncPos);
    syncPos();

    const keyInput = form.querySelector('input[name="api_key"]');
    form.querySelector("[data-api-key-generate]")?.addEventListener("click", () => {
      if (!keyInput) return;
      const bytes = new Uint8Array(20);
      (window.crypto || window.msCrypto).getRandomValues(bytes);
      keyInput.value = `bk_live_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
      keyInput.dispatchEvent(new Event("input", { bubbles: true }));
      toast("New API key generated");
    });
    form.querySelector("[data-api-key-copy]")?.addEventListener("click", async () => {
      if (!keyInput?.value) {
        toast("Generate a key first");
        return;
      }
      try {
        await navigator.clipboard.writeText(keyInput.value);
        toast("API key copied");
      } catch {
        keyInput.select();
        toast("Select the key and copy it with Ctrl+C");
      }
    });

    document.querySelectorAll("[data-rate-section]").forEach((section) => {
      section.querySelectorAll("input").forEach((input) => {
        input.addEventListener("input", () => updateRatePreview(section));
      });
      updateRatePreview(section);
    });

    syncScheduledFields();
  }

  function bindTabKeys(selector) {
    const tabs = Array.from(document.querySelectorAll(selector));
    tabs.forEach((tab, index) => {
      if (!tab.hasAttribute("aria-selected")) return;
      tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
      tab.addEventListener("keydown", (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = tabs[(index + step + tabs.length) % tabs.length];
        next.click();
        next.focus();
      });
    });
  }

  function populateTimeZones() {
    const selects = document.querySelectorAll("select[data-time-zone]");
    if (!selects.length) return;
    let zones = [];
    try {
      zones = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
    } catch {
      zones = [];
    }
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    selects.forEach((select) => {
      const current = select.value || local;
      const list = (zones.length ? zones : Array.from(select.options).map((option) => option.value)).slice();
      const known = (window.BOONS?.orgs || []).map((org) => org.timezone).filter(Boolean);
      [current, ...known].forEach((zone) => { if (!list.includes(zone)) list.push(zone); });
      list.sort();
      select.innerHTML = list.map((zone) => `<option value="${escapeHtml(zone)}">${escapeHtml(zone.replace(/_/g, " "))}</option>`).join("");
      select.value = current;
    });
  }

  function fillProfile() {
    const form = document.getElementById("profile-form");
    if (!form) return;
    const user = session();
    const record = userRecord();
    const values = {
      name: user?.name || [record?.first, record?.last].filter(Boolean).join(" "),
      email: user?.email || record?.email || "",
      phone: record?.phone || "",
    };
    form.querySelectorAll("[data-profile]").forEach((node) => {
      const key = node.getAttribute("data-profile");
      if (key in values) node.value = values[key];
    });
    const zone = form.querySelector('[data-profile="timezone"]');
    const orgZone = (window.BOONS?.orgs || []).find((org) => inScope(org.id) && org.timezone)?.timezone;
    if (zone && orgZone) zone.value = orgZone;
  }

  function selectCaretIcon() {
    return '<svg viewBox="0 0 15 15" aria-hidden="true"><path fill="currentColor" d="M4.2 5.4h6.6L7.5 10z"/></svg>';
  }

  function selectCheckIcon() {
    return '<svg viewBox="0 0 15 15" aria-hidden="true"><path d="M11.5 3.5 6.2 10.1 3.4 7.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  const dropdownRegistry = [];
  let dropdownGuardsBound = false;

  function registerDropdown(entry) {
    dropdownRegistry.push(entry);
    return entry;
  }

  function closeOpenDropdowns(except) {
    dropdownRegistry.forEach((entry) => {
      if (entry !== except) entry.close();
    });
  }

  function bindDropdownGuards() {
    if (dropdownGuardsBound) return;
    dropdownGuardsBound = true;
    document.addEventListener("mousedown", (event) => {
      dropdownRegistry.forEach((entry) => {
        if (!entry.contains(event.target)) entry.close();
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeOpenDropdowns();
    });
    window.addEventListener("resize", () => {
      dropdownRegistry.forEach((entry) => entry.reposition?.());
    });
    window.addEventListener("scroll", (event) => {
      dropdownRegistry.forEach((entry) => {
        if (entry.menu && (event.target === entry.menu || entry.menu.contains(event.target))) return;
        entry.reposition?.();
      });
    }, true);
    const orphanObserver = new MutationObserver(() => {
      document.querySelectorAll(".boons-select-menu").forEach((menu) => {
        if (menu._boonsSelect && !menu._boonsSelect.isConnected) menu.remove();
      });
    });
    orphanObserver.observe(document.body, { childList: true, subtree: true });
  }

  function placePopover(popover, anchor) {
    const rect = anchor.getBoundingClientRect();
    const isDate = popover.classList.contains("boons-date-popover");
    popover.style.position = "fixed";
    popover.style.zIndex = "130";
    popover.style.right = "auto";
    popover.style.bottom = "auto";
    if (isDate) {
      popover.style.width = "max-content";
      popover.style.minWidth = "0";
      popover.style.maxWidth = "calc(100vw - 16px)";
    } else {
      popover.style.width = "max-content";
      popover.style.minWidth = `${Math.max(128, Math.round(rect.width))}px`;
      popover.style.maxWidth = "min(320px, calc(100vw - 16px))";
    }
    const width = popover.offsetWidth || rect.width;
    const height = popover.offsetHeight || 240;
    let top = rect.bottom + 4;
    let above = false;
    if (top + height > window.innerHeight - 8 && rect.top > height + 12) {
      top = rect.top - 4 - height;
      above = true;
    }
    let left = rect.left;
    if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - 8 - width);
    popover.style.top = `${Math.max(8, top)}px`;
    popover.style.left = `${Math.max(8, left)}px`;
    popover.classList.toggle("is-above", above);
  }

  function parseISODate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  }

  function toISODate(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function enhanceSelect(select) {
    if (!(select instanceof HTMLSelectElement) || select.dataset.boonsSelect === "ready") return;
    select.dataset.boonsSelect = "ready";
    const wrap = document.createElement("span");
    wrap.className = "boons-select";
    if (select.classList.contains("w-full")) wrap.classList.add("is-block");
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "boons-menu-trigger boons-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    if (select.getAttribute("aria-label")) trigger.setAttribute("aria-label", select.getAttribute("aria-label"));
    const value = document.createElement("span");
    value.className = "boons-select-value";
    const caret = document.createElement("span");
    caret.className = "boons-select-caret";
    caret.innerHTML = selectCaretIcon();
    trigger.append(value, caret);
    wrap.appendChild(trigger);

    const menu = document.createElement("div");
    menu.className = "boons-popover boons-select-menu";
    menu.setAttribute("role", "listbox");
    menu.hidden = true;
    menu._boonsSelect = select;
    document.body.appendChild(menu);

    let activeIndex = 0;

    function visibleItems() {
      return Array.from(menu.querySelectorAll(".boons-menu-item")).filter((item) => !item.hidden);
    }

    function setActive(index) {
      const items = visibleItems();
      if (!items.length) return;
      activeIndex = (index + items.length) % items.length;
      items.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === activeIndex));
      items[activeIndex].scrollIntoView({ block: "nearest" });
    }

    function syncLabel() {
      const selected = select.options[select.selectedIndex];
      value.textContent = selected ? selected.textContent.trim() : "";
      trigger.disabled = select.disabled;
      wrap.classList.toggle("is-disabled", select.disabled);
    }

    function renderMenu() {
      menu.innerHTML = "";
      const list = Array.from(select.options);
      if (list.length > 8) {
        const search = document.createElement("input");
        search.type = "search";
        search.className = "boons-select-search";
        search.placeholder = "Search";
        search.setAttribute("aria-label", "Search options");
        search.addEventListener("click", (event) => event.stopPropagation());
        search.addEventListener("input", () => {
          const query = search.value.trim().toLowerCase();
          let shown = 0;
          menu.querySelectorAll(".boons-menu-item").forEach((item) => {
            const match = !query || item.textContent.toLowerCase().includes(query);
            item.hidden = !match;
            if (match) shown += 1;
          });
          const empty = menu.querySelector(".boons-select-empty");
          if (empty) empty.hidden = shown !== 0;
          if (shown) setActive(0);
        });
        search.addEventListener("keydown", (event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive(0);
            trigger.focus();
          } else if (event.key === "Escape") {
            event.preventDefault();
            close();
            trigger.focus();
          }
        });
        menu.appendChild(search);
      }
      list.forEach((option, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "boons-menu-item";
        item.setAttribute("role", "option");
        item.disabled = option.disabled;
        const selected = index === select.selectedIndex;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-selected", selected ? "true" : "false");
        item.innerHTML = `<span></span><span class="boons-select-check">${selectCheckIcon()}</span>`;
        item.querySelector("span").textContent = option.textContent.trim();
        item.addEventListener("click", () => choose(index));
        menu.appendChild(item);
      });
      const empty = document.createElement("p");
      empty.className = "boons-select-empty";
      empty.textContent = "No matches";
      empty.hidden = true;
      menu.appendChild(empty);
      const items = visibleItems();
      const selectedVisible = items.findIndex((item) => item.classList.contains("is-selected"));
      activeIndex = selectedVisible >= 0 ? selectedVisible : 0;
      items.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === activeIndex));
    }

    function choose(index) {
      select.selectedIndex = index;
      syncLabel();
      close();
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function open() {
      if (select.disabled) return;
      closeOpenDropdowns(entry);
      renderMenu();
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      wrap.classList.add("is-open");
      placePopover(menu, trigger);
      const search = menu.querySelector(".boons-select-search");
      if (search) search.focus();
    }

    function close() {
      if (menu.hidden) return;
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
      wrap.classList.remove("is-open");
    }

    const entry = registerDropdown({
      menu,
      contains(target) {
        return wrap.contains(target) || menu.contains(target);
      },
      close,
      reposition() {
        if (!menu.hidden) placePopover(menu, trigger);
      },
    });

    trigger.addEventListener("click", () => {
      if (menu.hidden) open();
      else close();
    });
    trigger.addEventListener("keydown", (event) => {
      const items = visibleItems();
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (menu.hidden) open();
        else setActive(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (menu.hidden) open();
        else if (items[activeIndex] && !items[activeIndex].disabled) items[activeIndex].click();
      } else if (event.key === "Escape") {
        close();
      } else if (event.key === "Home" && !menu.hidden) {
        event.preventDefault();
        setActive(0);
      } else if (event.key === "End" && !menu.hidden) {
        event.preventDefault();
        setActive(items.length - 1);
      } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const query = event.key.toLowerCase();
        const list = Array.from(select.options);
        const after = list.findIndex((option, index) => index > select.selectedIndex && option.textContent.trim().toLowerCase().startsWith(query));
        const first = list.findIndex((option) => option.textContent.trim().toLowerCase().startsWith(query));
        const next = after >= 0 ? after : first;
        if (next >= 0) choose(next);
      }
    });

    const fieldLabel = select.closest("label");
    if (fieldLabel) {
      fieldLabel.addEventListener("click", (event) => {
        if (trigger.contains(event.target)) return;
        event.preventDefault();
        trigger.focus();
        if (menu.hidden) open();
      });
    }

    select.addEventListener("change", syncLabel);
    select._boonsSyncLabel = syncLabel;
    syncLabel();
  }

  function enhanceDateInput(input) {
    if (!(input instanceof HTMLInputElement) || input.dataset.boonsDate === "ready") return;
    input.dataset.boonsDate = "ready";
    const wrap = document.createElement("span");
    wrap.className = "boons-select";
    if (input.classList.contains("w-full")) wrap.classList.add("is-block");
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "boons-menu-trigger boons-select-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", input.getAttribute("aria-label") || "Choose date");
    const value = document.createElement("span");
    value.className = "boons-select-value";
    const caret = document.createElement("span");
    caret.className = "boons-select-caret";
    caret.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg>';
    trigger.append(value, caret);
    wrap.appendChild(trigger);

    let panel = null;
    let month = input.value ? startOfMonth(parseISODate(input.value)) : startOfMonth(new Date());

    function syncLabel() {
      if (input.value) {
        value.textContent = formatShort(parseISODate(input.value));
        value.classList.remove("is-placeholder");
      } else {
        value.textContent = "Select date";
        value.classList.add("is-placeholder");
      }
      trigger.setAttribute("aria-label", value.textContent);
      trigger.disabled = input.disabled;
      wrap.classList.toggle("is-disabled", input.disabled);
    }

    function close() {
      panel?.remove();
      panel = null;
      trigger.setAttribute("aria-expanded", "false");
      wrap.classList.remove("is-open");
    }

    function open(keepMonth) {
      if (input.disabled) return;
      closeOpenDropdowns(entry);
      panel?.remove();
      if (!keepMonth) month = input.value ? startOfMonth(parseISODate(input.value)) : (month || startOfMonth(new Date()));
      panel = document.createElement("div");
      panel.className = "boons-popover boons-date-popover";
      const selected = input.value ? { from: parseISODate(input.value), to: parseISODate(input.value) } : null;
      panel.appendChild(createMonthCalendar(month, selected, (day) => {
        input.value = toISODate(day);
        syncLabel();
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
        close();
      }, {
        onMonthChange(next) {
          month = startOfMonth(next);
          open(true);
        },
      }));
      document.body.appendChild(panel);
      trigger.setAttribute("aria-expanded", "true");
      wrap.classList.add("is-open");
      placePopover(panel, trigger);
    }

    const entry = registerDropdown({
      contains(target) {
        return wrap.contains(target) || Boolean(panel && panel.contains(target));
      },
      close,
      reposition() {
        if (panel) placePopover(panel, trigger);
      },
    });

    trigger.addEventListener("click", () => {
      if (panel) close();
      else open();
    });
    input._boonsSyncLabel = syncLabel;
    syncLabel();
  }

  function enhanceDropdowns(root) {
    bindDropdownGuards();
    const scope = root instanceof Element || root instanceof Document ? root : document;
    scope.querySelectorAll("select").forEach(enhanceSelect);
    scope.querySelectorAll('input[type="date"]').forEach(enhanceDateInput);
  }

  function bindUpdateDelivery() {
    const dialog = document.getElementById("update-delivery-dialog");
    const form = document.getElementById("update-delivery-form");
    if (!dialog || !form) return;
    const edits = new Map();
    const viewStatuses = new Set(["completed", "auto_cancel", "pickup", "picked_up", "in_progress", "trip_created"]);
    const fromList = {
      pending: "initiated",
      assigned: "pickup",
      picked_up: "picked_up",
      in_progress: "in_progress",
      delivered: "completed",
      completed: "completed",
      canceled: "cancelled",
      cancelled: "cancelled",
      failed: "delayed",
      returned: "returned",
    };
    const toList = {
      initiated: "pending",
      trip_created: "assigned",
      pickup: "assigned",
      picked_up: "picked_up",
      in_progress: "in_progress",
      completed: "delivered",
      cancelled: "canceled",
      auto_cancel: "canceled",
      delayed: "failed",
      returned: "returned",
    };
    const cellAt = (row, index) => row.cells[index + (row.querySelector("[data-select-row]") ? 1 : 0)];
    const field = (key) => form.querySelector(`[data-upd-input="${key}"]`);
    const slot = (key) => form.querySelector(`[data-upd="${key}"]`);

    function setValue(key, value) {
      const node = field(key);
      if (!node) return;
      node.value = value == null ? "" : String(value);
      if (typeof node._boonsSyncLabel === "function") node._boonsSyncLabel();
    }

    function applyMode(status) {
      const viewOnly = viewStatuses.has(status);
      const lockFields = viewOnly || status !== "initiated";
      const statusName = (STATUS[status]?.[0] || prettyLabel(status)).toLowerCase();
      const title = document.getElementById("update-delivery-title");
      if (title) title.textContent = viewOnly ? "Delivery details" : "Update delivery";
      const note = slot("lockNote");
      if (note) {
        note.textContent = viewOnly
          ? `This delivery is ${statusName} and can no longer be edited.`
          : lockFields ? `This delivery is ${statusName}. Only its status can be changed.` : "";
        note.hidden = !note.textContent;
        note.classList.toggle("hidden", !note.textContent);
      }
      form.classList.toggle("is-readonly", viewOnly);
      slot("close")?.classList.toggle("hidden", !viewOnly);
      form.querySelectorAll("[data-upd-input]").forEach((node) => {
        const key = node.getAttribute("data-upd-input");
        if (key === "orderId" || key === "pickupNotes") node.disabled = true;
        else if (key === "status") node.disabled = viewOnly;
        else node.disabled = lockFields;
        if (typeof node._boonsSyncLabel === "function") node._boonsSyncLabel();
      });
      slot("cancel")?.classList.toggle("hidden", viewOnly);
      slot("save")?.classList.toggle("hidden", viewOnly);
    }

    function recordFor(row) {
      const code = cellAt(row, 0).textContent.replace(/\s+/g, " ").trim();
      if (edits.has(code)) return { ...edits.get(code), row };
      const delivery = (window.BOONS?.deliveries || []).find((item) => item.code === code) || {};
      const tripCode = delivery.trip && delivery.trip !== "—" ? delivery.trip : "";
      const trip = tripCode ? (window.BOONS.trips || []).find((item) => item.code === tripCode) : null;
      const org = (window.BOONS.orgs || []).find((item) => item.id === delivery.orgId);
      const names = String(delivery.customer || cellAt(row, 1).textContent).trim().split(/\s+/);
      const first = names[0] || "Customer";
      const last = names.slice(1).join(" ") || "Guest";
      const digits = code.replace(/\D/g, "").padStart(4, "0").slice(-4);
      const created = delivery.created ? new Date(delivery.created) : null;
      const pickupOrigin = trip && trip.route ? trip.route.split("→")[0].trim() : (org ? org.name : "Store");
      return {
        code,
        deliveryId: code.toUpperCase(),
        tripId: tripCode ? tripCode.replace(/^TRP-/i, "").slice(-8).toUpperCase() : "—",
        status: fromList[row.getAttribute("data-status")] || "initiated",
        pickup: `${pickupOrigin}, Bengaluru`,
        fulfillment: trip && trip.fulfillment === "catering" ? "catering" : "standard",
        pickupDate: created && !Number.isNaN(created.getTime())
          ? formatShort(created)
          : formatShort(previewNow()),
        timeSlot: "30 mins",
        pickupNotes: "Collect the order from the counter.",
        dropoff: delivery.address || cellAt(row, 3).textContent.replace(/\s+/g, " ").trim(),
        first,
        last,
        apartment: String(Number(digits.slice(0, 2)) || 12),
        phone: `9845${digits}01`.slice(0, 10),
        deliveryNotes: "Hand the order to the customer.",
        email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]+/g, "") + "@example.com",
        bags: String((Number(digits) % 4) + 1),
        total: String(180 + (Number(digits) % 220)),
        tip: String((Number(digits) % 3) * 10),
        description: `Prepared order for ${first} ${last}.`,
        fallback: (row.getAttribute("data-partner") || delivery.partner || "boons") !== "boons",
        row,
      };
    }

    function openUpdate(row) {
      const record = recordFor(row);
      form._deliveryRow = row;
      form._deliveryCode = record.code;
      slot("deliveryId").textContent = record.deliveryId;
      slot("tripId").textContent = record.tripId;
      ["status", "pickup", "fulfillment", "pickupDate", "timeSlot", "pickupNotes", "dropoff", "first", "last", "apartment", "phone", "deliveryNotes", "email", "bags", "total", "tip", "description"].forEach((key) => {
        setValue(key, record[key]);
      });
      setValue("orderId", record.code);
      slot("fallback").classList.toggle("hidden", !record.fallback);
      slot("error").classList.add("hidden");
      slot("error").textContent = "";
      applyMode(record.status);
      dialog.classList.remove("hidden");
      dialog.classList.add("flex");
      document.body.style.overflow = "hidden";
    }

    function closeUpdate() {
      dialog.classList.add("hidden");
      dialog.classList.remove("flex");
      document.body.style.overflow = "";
    }

    field("status")?.addEventListener("change", () => applyMode(field("status").value));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = field("status").value;
      const error = slot("error");
      const showError = (message) => {
        error.textContent = message;
        error.classList.remove("hidden");
      };
      error.classList.add("hidden");
      if (status === "initiated") {
        const missing = ["pickup", "dropoff", "first", "last", "phone", "total", "description"].some((key) => !field(key).value.trim());
        if (missing) {
          showError("Fill every required field before updating the request.");
          return;
        }
        if (!/^\d{10}$/.test(field("phone").value.trim())) {
          showError("Phone number should have 10 digits");
          return;
        }
        if (field("email").value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field("email").value.trim())) {
          showError("Enter a valid email address, like name@example.com");
          return;
        }
        const bags = field("bags").value.trim();
        if (bags && (!/^\d{1,2}$/.test(bags) || Number(bags) < 1 || Number(bags) > 50)) {
          showError("Number of bags should be between 1 and 50");
          return;
        }
      }
      const row = form._deliveryRow;
      const saved = {
        code: form._deliveryCode,
        deliveryId: slot("deliveryId").textContent,
        tripId: slot("tripId").textContent,
        status,
        pickup: field("pickup").value.trim(),
        fulfillment: field("fulfillment").value,
        pickupDate: field("pickupDate").value.trim(),
        timeSlot: field("timeSlot").value,
        pickupNotes: field("pickupNotes").value,
        dropoff: field("dropoff").value.trim(),
        first: field("first").value.trim(),
        last: field("last").value.trim(),
        apartment: field("apartment").value.trim(),
        phone: field("phone").value.trim(),
        deliveryNotes: field("deliveryNotes").value.trim(),
        email: field("email").value.trim(),
        bags: field("bags").value.trim(),
        total: field("total").value.trim(),
        tip: field("tip").value.trim(),
        description: field("description").value.trim(),
        fallback: !slot("fallback").classList.contains("hidden"),
      };
      edits.set(form._deliveryCode, saved);
      if (row) {
        cellAt(row, 1).textContent = `${saved.first} ${saved.last}`.trim();
        cellAt(row, 3).textContent = saved.dropoff;
        const listStatus = toList[status] || status;
        row.setAttribute("data-status", listStatus);
        cellAt(row, 5).innerHTML = window.boonsPill(listStatus);
      }
      toast("Delivery updated");
      closeUpdate();
    });

    dialog.querySelectorAll("[data-update-close]").forEach((button) => button.addEventListener("click", closeUpdate));
    document.getElementById("update-delivery-backdrop")?.addEventListener("click", closeUpdate);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !dialog.classList.contains("hidden")) closeUpdate();
    });
    document.querySelectorAll("#deliveries-table [data-delivery-view]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const row = button.closest("tr");
        if (row) openUpdate(row);
      });
    });
    const historyDialog = document.getElementById("delivery-history-dialog");
    const infoBody = document.getElementById("hist-info-body");
    const trackBody = document.getElementById("hist-track-body");

    function showHistoryTab(name) {
      if (!historyDialog) return;
      historyDialog.querySelectorAll("[data-hist-tab]").forEach((button) => {
        const on = button.getAttribute("data-hist-tab") === name;
        button.classList.toggle("is-active", on);
        button.setAttribute("aria-selected", on ? "true" : "false");
        button.tabIndex = on ? 0 : -1;
      });
      historyDialog.querySelectorAll("[data-hist-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.getAttribute("data-hist-panel") !== name);
      });
    }

    function historyClock(date) {
      const hour24 = date.getHours();
      const hour = hour24 % 12 || 12;
      const pad = (value) => String(value).padStart(2, "0");
      return `${pad(hour)}:${pad(date.getMinutes())} ${hour24 >= 12 ? "pm" : "am"}`;
    }

    function addInfoGroup(title, rows) {
      const group = document.createElement("section");
      group.className = "hist-group";
      const heading = document.createElement("h3");
      heading.className = "hist-group-title";
      heading.textContent = title;
      const list = document.createElement("dl");
      list.className = "hist-pairs";
      rows.forEach(([label, value]) => {
        const term = document.createElement("dt");
        term.textContent = label;
        const detail = document.createElement("dd");
        if (value && typeof value === "object" && value.html) detail.innerHTML = value.html;
        else detail.textContent = value == null || value === "" ? "None" : String(value);
        list.append(term, detail);
      });
      group.append(heading, list);
      infoBody.appendChild(group);
    }

    function openHistory(row) {
      if (!historyDialog || !infoBody || !trackBody) return;
      const code = cellAt(row, 0).textContent.replace(/\s+/g, " ").trim();
      const saved = edits.get(code);
      const delivery = (window.BOONS?.deliveries || []).find((item) => item.code === code) || {};
      const tripCode = delivery.trip && delivery.trip !== "—" ? delivery.trip : "";
      const trip = tripCode ? (window.BOONS.trips || []).find((item) => item.code === tripCode) : null;
      const org = (window.BOONS.orgs || []).find((item) => item.id === delivery.orgId);
      const names = String(saved ? `${saved.first} ${saved.last}` : (delivery.customer || cellAt(row, 1).textContent)).trim().split(/\s+/);
      const first = names[0] || "Customer";
      const last = names.slice(1).join(" ") || "Guest";
      const digits = code.replace(/\D/g, "").padStart(4, "0").slice(-4);
      const created = delivery.created ? new Date(delivery.created) : new Date();
      const pickupAt = new Date(created.getTime() + 15 * 60 * 1000);
      const slotEnd = new Date(created.getTime() + 30 * 60 * 1000);
      const pickupOrigin = saved?.pickup || `${trip && trip.route ? trip.route.split("→")[0].trim() : (org ? org.name : "Store")}, Bengaluru`;
      const listStatus = row.getAttribute("data-status") || delivery.status || "pending";
      const chains = {
        pending: ["initiated"],
        assigned: ["initiated", "trip_created", "pickup"],
        picked_up: ["initiated", "trip_created", "pickup", "picked_up"],
        in_progress: ["initiated", "trip_created", "pickup", "picked_up", "in_progress"],
        delivered: ["initiated", "trip_created", "pickup", "picked_up", "in_progress", "completed"],
        completed: ["initiated", "trip_created", "pickup", "picked_up", "in_progress", "completed"],
        canceled: ["initiated", "cancelled"],
        returned: ["initiated", "trip_created", "pickup", "picked_up", "returned"],
        failed: ["initiated", "delayed"],
      };
      const sources = ["Web", "System", "App"];
      infoBody.replaceChildren();
      addInfoGroup("Order", [
        ["Order ID", code],
        ["Trip ID", tripCode ? tripCode.replace(/^TRP-/i, "").slice(-8).toUpperCase() : "None"],
        ["Delivery tracking ID", (delivery.id || `trk_${code}`).toUpperCase()],
        ["Request type", trip && trip.fulfillment === "scheduled" ? "Scheduled" : "Real-time"],
        ["Number of bags", saved?.bags || String((Number(digits) % 4) + 1)],
        ["Order description", saved?.description || `Prepared order for ${first} ${last}.`],
        ...(trip ? [["Trip status", { html: window.boonsPill(trip.status) }]] : []),
      ]);
      addInfoGroup("Pickup", [
        ["Pickup address", pickupOrigin],
        ["Pickup time", formatWhen(pickupAt)],
      ]);
      addInfoGroup("Drop-off", [
        ["Drop-off address", saved?.dropoff || delivery.address || cellAt(row, 3).textContent.replace(/\s+/g, " ").trim()],
        ["Apartment number", saved?.apartment || String(Number(digits.slice(0, 2)) || 12)],
        ["Delivery time slot", `${historyClock(created)} – ${historyClock(slotEnd)}`],
        ["Delivery notes", saved?.deliveryNotes || "Hand the order to the customer."],
      ]);
      addInfoGroup("Customer", [
        ["Customer name", `${first} ${last}`.trim()],
        ["Customer phone", saved?.phone || `9845${digits}01`.slice(0, 10)],
      ]);
      trackBody.replaceChildren();
      const steps = chains[listStatus] || ["initiated"];
      steps.forEach((status, index) => {
        const when = new Date(created.getTime() + index * 8 * 60 * 1000);
        const item = document.createElement("li");
        item.className = `boons-timeline-step${index === steps.length - 1 ? " is-current" : ""}`;
        item.innerHTML = `<span class="boons-timeline-dot" aria-hidden="true"></span><div class="boons-timeline-body">${window.boonsPill(status)}<span class="boons-timeline-meta">${escapeHtml(formatWhen(when))} · ${escapeHtml(sources[Math.min(index, sources.length - 1)])}</span></div>`;
        trackBody.appendChild(item);
      });
      showHistoryTab("track");
      historyDialog.classList.remove("hidden");
      historyDialog.classList.add("flex");
      document.body.style.overflow = "hidden";
    }

    function closeHistory() {
      if (!historyDialog) return;
      historyDialog.classList.add("hidden");
      historyDialog.classList.remove("flex");
      if (!dialog || dialog.classList.contains("hidden")) document.body.style.overflow = "";
    }

    historyDialog?.querySelectorAll("[data-hist-tab]").forEach((button) => {
      button.addEventListener("click", () => showHistoryTab(button.getAttribute("data-hist-tab")));
    });
    historyDialog?.querySelectorAll("[data-history-close]").forEach((button) => button.addEventListener("click", closeHistory));
    document.getElementById("delivery-history-backdrop")?.addEventListener("click", closeHistory);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && historyDialog && !historyDialog.classList.contains("hidden")) closeHistory();
    });
    document.querySelectorAll("#deliveries-table [data-delivery-history]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const row = button.closest("tr");
        if (row) openHistory(row);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("app-sidebar") && !session()) {
      location.replace("index.html");
      return;
    }
    renderFooter();
    applyRole();
    bindChrome();
    bindAlerts();
    bindConfirmDialog();
    enhanceTables();
    bindFilters();
    bindForms();
    bindSwitches();
    bindMultiSelects();
    bindOrganizationForm();
    bindDriverForm();
    bindUserForm();
    populateTimeZones();
    fillDetail();
    fillProfile();
    document.getElementById("trip-head-actions")?.addEventListener("click", (event) => {
      const redelivery = event.target.closest("[data-trip-redelivery]");
      if (!redelivery) return;
      toast(`Re-delivery started for trip ${redelivery.getAttribute("data-trip-redelivery")}`);
    });
    document.getElementById("trip-sections")?.addEventListener("click", (event) => {
      const redelivery = event.target.closest("[data-trip-redelivery]");
      if (redelivery) {
        event.preventDefault();
        event.stopPropagation();
        toast(`Re-delivery started for ${redelivery.getAttribute("data-trip-redelivery")}`);
        return;
      }
      if (event.target.closest("[data-trip-action]")) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const trigger = event.target.closest("[data-trip-toggle]");
      if (!trigger || !event.currentTarget.contains(trigger)) return;
      const section = trigger.closest(".trip-section");
      if (!section) return;
      const open = section.getAttribute("data-open") === "true";
      section.setAttribute("data-open", open ? "false" : "true");
      trigger.setAttribute("aria-expanded", open ? "false" : "true");
      trigger.setAttribute("aria-label", `${trigger.getAttribute("data-section-title") || "Section"}, ${open ? "expand" : "collapse"} section`);
    });
    bindUpdateDelivery();
    enhanceDropdowns(document);
  });
})();
