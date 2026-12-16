(function () {
  const ROLE_LABELS = {
    SYSTEM_ADMIN: "System admin",
    ORGANIZATION_ADMIN: "Organization admin",
    DISPATCHER: "Dispatcher",
    PARTNER: "Partner",
  };
  const STATUS = {
    requested: ["Requested", "amber"],
    request_pending: ["Request pending", "amber"],
    accepted: ["Accepted", "blue"],
    arriving: ["Driver arriving", "blue"],
    arrived: ["Driver arrived", "blue"],
    pickup: ["At pickup", "indigo"],
    picked_up: ["Picked up", "orange"],
    in_progress: ["In progress", "orange"],
    waiting: ["Waiting", "amber"],
    completed: ["Completed", "green"],
    processed: ["Processed", "green"],
    canceled: ["Canceled", "red"],
    returned: ["Returned", "purple"],
    actionable_trips: ["Needs action", "red"],
    pending: ["Pending", "amber"],
    assigned: ["Assigned", "blue"],
    delivered: ["Delivered", "green"],
    failed: ["Failed", "red"],
    active: ["Active", "green"],
    inactive: ["Inactive", "gray"],
    paused: ["Paused", "amber"],
    running: ["Running", "blue"],
    operational: ["Operational", "green"],
    degraded: ["Degraded", "amber"],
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
    { key: "thisWeek", label: "This Week" },
    { key: "lastWeek", label: "Last Week" },
    { key: "thisMonth", label: "This Month" },
    { key: "lastMonth", label: "Last Month" },
    { key: "thisYear", label: "This Year" },
    { key: "lastYear", label: "Last Year" },
    { key: "all", label: "All Time" },
    { key: "custom", label: "Custom Range" },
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

  function openConfirm({ title, description, onConfirm }) {
    const dialog = document.getElementById("confirm-dialog");
    if (!dialog) {
      if (window.confirm(description || title)) onConfirm?.();
      return;
    }
    const titleNode = document.getElementById("confirm-title");
    const descriptionNode = document.getElementById("confirm-description");
    if (titleNode) titleNode.textContent = title || "Delete this record?";
    if (descriptionNode) descriptionNode.textContent = description || "This record will be removed from the preview.";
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
    if (!selection || !selection.from) return "All Time";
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

  function applyRole() {
    const current = role();
    document.querySelectorAll("[data-roles]").forEach((node) => {
      const allowed = node.getAttribute("data-roles").split(/\s+/);
      node.classList.toggle("hidden", !allowed.includes(current));
    });
    const gate = document.querySelector("[data-allow]");
    if (gate && !gate.getAttribute("data-allow").split(/\s+/).includes(current)) {
      const body = document.getElementById("page-body");
      if (body) {
        body.innerHTML = `<div class="mx-auto max-w-lg rounded-2xl border border-[#E8EAEE] bg-white p-8 text-center">
          <h1 class="font-heading text-[19px] font-semibold text-[#202B49]">This workspace is restricted</h1>
          <p class="mt-2 text-[13px] leading-relaxed text-[#737D8C]">You are signed in as <strong class="text-[#202B49]">${ROLE_LABELS[current]}</strong>. This page is not part of that role.</p>
          <a href="dashboard.html" class="mt-5 inline-flex h-10 items-center rounded-xl bg-[#F45C1D] px-4 text-[13px] font-medium text-white">Back to dashboard</a>
        </div>`;
      }
    }
    document.querySelectorAll("[data-role-text]").forEach((node) => {
      node.textContent = ROLE_LABELS[current] || current;
    });
    const user = session();
    const name = user?.name || "Operations";
    const email = user?.email || "Preview session";
    const nameNode = document.getElementById("user-name");
    const emailNode = document.getElementById("user-email");
    const avatar = document.getElementById("user-avatar");
    if (nameNode) nameNode.textContent = name;
    if (emailNode) emailNode.textContent = email;
    if (avatar) avatar.textContent = name.slice(0, 1).toUpperCase();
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
        if (!alertsBtn.contains(event.target) && !alertsMenu.contains(event.target)) {
          alertsMenu.classList.add("hidden");
        }
      });
    }

    const org = document.getElementById("org-switch");
    if (org) {
      org.addEventListener("change", () => {
        applyTableFilters();
        toast(org.value === "all" ? "Showing all live organizations" : "Organization filter applied");
      });
    }
  }

  function rowMatchesOrg(row) {
    const org = document.getElementById("org-switch");
    if (!org || org.value === "all") return true;
    const value = row.getAttribute("data-org");
    if (!value) return true;
    return value === org.value;
  }

  function rowMatchesSearch(row, term) {
    if (!term) return true;
    return row.textContent.toLowerCase().includes(term);
  }

  function rowMatchesSelect(row, attr, value) {
    if (!value || value === "all") return true;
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
    const groups = {
      pending: ["requested", "request_pending", "waiting"],
      progress: ["accepted", "arriving", "arrived", "pickup", "picked_up", "in_progress"],
      action: ["actionable_trips"],
      processed: ["completed", "processed", "partially_completed"],
    };
    return (groups[current] || []).includes(row.getAttribute("data-status"));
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
      if (!label) return;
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
    empty.querySelector("td").textContent = dataCount === 0 ? "No records yet." : "No rows match your filters.";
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
        if (document.body.hasAttribute("data-kpi") && row.hasAttribute("data-status")) {
          visible = visible && rowMatchesKpi(row);
        }
        row.classList.toggle("hidden", !visible);
      });
    });
    syncPagedTables(true);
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
    trigger.className = "flex h-9 max-w-[280px] items-center gap-2 rounded-xl border border-[#E3E6EB] bg-white px-3 text-[12.5px] font-medium text-[#202B49] transition-colors duration-200 hover:border-[#D5D9E0] hover:bg-[#FBFAF8]";
    trigger.innerHTML = `<svg class="h-4 w-4 shrink-0 text-[#8A93A0]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg><span data-label class="truncate">${rangeLabel(selection)}</span><svg class="h-3.5 w-3.5 shrink-0 text-[#A2A9B4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6"/></svg>`;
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
      closePanel();
      open = true;
      panel = document.createElement("div");
      panel.className = "z-[80] w-auto overflow-hidden rounded-xl border border-[#E8EAEE] bg-white shadow-[0_18px_40px_-24px_rgba(32,43,73,0.4)]";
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
        button.className = `flex w-full items-center rounded-lg px-3 py-1.5 text-left text-[12.5px] transition-colors duration-150 ${
          activeKey === preset.key
            ? "bg-[#202B49] font-medium text-white"
            : "text-[#273043] hover:bg-[#F3F4F6] hover:text-[#202B49]"
        }`;
        button.textContent = preset.label;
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
  }

  function bindFilters() {
    document.querySelectorAll("[data-date-filter]").forEach((host) => bindDateFilter(host));

    document.querySelectorAll("[data-search]").forEach((input) => {
      input.addEventListener("input", applyTableFilters);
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
        const names = { pending: "Pending trips", progress: "In-progress trips", action: "Actionable trips", processed: "Processed trips" };
        if (title) title.textContent = names[current] || "All trips";
        applyTableFilters();
      });
    });

    document.querySelectorAll("[data-clear-filters]").forEach((button) => {
      button.addEventListener("click", () => {
        const root = button.closest(".overflow-hidden, .rounded-2xl, main") || document;
        root.querySelectorAll("[data-filter-status], [data-filter-partner], [data-filter-fulfillment]").forEach((select) => {
          select.value = "all";
        });
        root.querySelectorAll("[data-filter-from], [data-filter-to]").forEach((input) => {
          input.value = "";
        });
        root.querySelectorAll("[data-search]").forEach((input) => {
          input.value = "";
        });
        root.querySelectorAll("[data-date-filter]").forEach((host) => host._boonsReset?.());
        applyTableFilters();
        toast("Filters cleared");
      });
    });

    document.querySelectorAll("[data-export-table]").forEach((button) => {
      button.addEventListener("click", () => {
        const selector = button.getAttribute("data-export-table");
        const table = document.querySelector(selector);
        if (!table) return;
        const rows = Array.from(table.querySelectorAll("tbody tr")).filter((row) => !row.classList.contains("hidden") && !row.hasAttribute("data-empty-page"));
        const headers = Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent.trim()).filter(Boolean);
        const lines = [headers.join(",")];
        rows.forEach((row) => {
          const cells = Array.from(row.querySelectorAll("td")).map((td) => `"${td.textContent.trim().replace(/"/g, '""')}"`);
          lines.push(cells.join(","));
        });
        const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "deliveries-export.csv";
        link.click();
        URL.revokeObjectURL(url);
        toast(`Exported ${rows.length} deliveries`);
      });
    });

    applyTableFilters();
  }

  function bindForms() {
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
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        toast(form.getAttribute("data-mock") || "Saved locally in this preview");
        if (form.id === "delivery-form") {
          const deliveryDialog = document.getElementById("delivery-dialog");
          if (deliveryDialog) {
            deliveryDialog.classList.add("hidden");
            deliveryDialog.classList.remove("flex");
            document.body.style.overflow = "";
          }
        }
        const next = form.getAttribute("data-next");
        if (next) setTimeout(() => { location.href = next; }, 600);
      });
    });

    document.querySelectorAll("[data-delete]").forEach((button) => {
      button.addEventListener("click", () => {
        openConfirm({
          title: button.getAttribute("data-delete-title") || "Delete this record?",
          description: button.getAttribute("data-delete-description") || "This record will be removed from the preview.",
          onConfirm: () => {
            const row = button.closest("tr");
            const redirect = button.getAttribute("data-delete-redirect");
            if (row) row.remove();
            toast("Record removed from this preview");
            if (redirect) setTimeout(() => { location.href = redirect; }, 500);
          },
        });
      });
    });

    const delivery = document.getElementById("new-delivery");
    const dialog = document.getElementById("delivery-dialog");
    const openDeliveryDialog = () => {
      if (!dialog) return;
      dialog.classList.remove("hidden");
      dialog.classList.add("flex");
      document.body.style.overflow = "hidden";
    };
    const closeDeliveryDialog = () => {
      if (!dialog) return;
      dialog.classList.add("hidden");
      dialog.classList.remove("flex");
      document.body.style.overflow = "";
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

  function fillDetail() {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || (location.hash ? location.hash.replace(/^#/, "") : "");
    const kind = document.body.getAttribute("data-detail");
    if (!kind || !id || !window.BOONS) return;
    const record = (window.BOONS[kind] || []).find((item) => item.id === id);
    if (!record) return;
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
      if (record[key] != null) node.value = record[key];
    });
    document.querySelectorAll("[data-field-select]").forEach((node) => {
      const key = node.getAttribute("data-field-select");
      if (record[key] != null) node.value = record[key];
    });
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
        button.classList.toggle("bg-[#202B49]", on);
        button.classList.toggle("text-white", on);
        button.classList.toggle("bg-[#EEF0F3]", !on);
        button.classList.toggle("text-[#5A6472]", !on);
        button.classList.toggle("hover:bg-[#E4E7EC]", !on);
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
        menu.classList.toggle("hidden");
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
        if (!host.contains(event.target)) menu.classList.add("hidden");
      });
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
          item.classList.toggle("bg-[#202B49]", on);
          item.classList.toggle("text-white", on);
          item.classList.toggle("bg-[#FFF1E8]", false);
          item.classList.toggle("text-[#C2450F]", false);
          item.classList.toggle("text-[#737D8C]", !on);
        });
        document.querySelectorAll("[data-org-panel]").forEach((panel) => {
          panel.classList.toggle("hidden", panel.getAttribute("data-org-panel") !== tab);
        });
      });
    });

    document.querySelectorAll("[data-rate-section]").forEach((section) => {
      section.querySelectorAll("input").forEach((input) => {
        input.addEventListener("input", () => updateRatePreview(section));
      });
      updateRatePreview(section);
    });

    syncScheduledFields();
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyRole();
    bindChrome();
    bindConfirmDialog();
    bindFilters();
    bindForms();
    bindSwitches();
    bindMultiSelects();
    bindOrganizationForm();
    bindDriverForm();
    bindUserForm();
    fillDetail();
  });
})();
