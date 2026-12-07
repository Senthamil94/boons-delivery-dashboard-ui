import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(join(root, "js/mock-data.js"), "utf8"), sandbox);
const BOONS = sandbox.window.BOONS;

const STATUS = {
  requested: ["Requested", "amber"],
  in_progress: ["In progress", "orange"],
  actionable_trips: ["Needs action", "red"],
  completed: ["Completed", "green"],
  picked_up: ["Picked up", "orange"],
  canceled: ["Canceled", "red"],
  processed: ["Processed", "green"],
  returned: ["Returned", "purple"],
  pending: ["Pending", "amber"],
  assigned: ["Assigned", "blue"],
  delivered: ["Delivered", "green"],
  active: ["Active", "green"],
  inactive: ["Inactive", "gray"],
  paused: ["Paused", "amber"],
  running: ["Running", "blue"],
  failed: ["Failed", "red"],
  operational: ["Operational", "green"],
  degraded: ["Degraded", "amber"],
};
const TONE = {
  amber: "bg-amber-50 text-amber-700 ring-amber-200/70",
  blue: "bg-sky-50 text-sky-700 ring-sky-200/70",
  orange: "bg-orange-50 text-orange-700 ring-orange-200/70",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  red: "bg-rose-50 text-rose-700 ring-rose-200/70",
  purple: "bg-violet-50 text-violet-700 ring-violet-200/70",
  gray: "bg-slate-100 text-slate-600 ring-slate-200/70",
};
const DOT = {
  amber: "bg-amber-500",
  blue: "bg-sky-500",
  orange: "bg-orange-500",
  green: "bg-emerald-500",
  red: "bg-rose-500",
  purple: "bg-violet-500",
  gray: "bg-slate-400",
};

function pill(status) {
  const meta = STATUS[status] || [status, "gray"];
  return `<span class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium ring-1 ring-inset ${TONE[meta[1]]}"><span class="h-1.5 w-1.5 rounded-full ${DOT[meta[1]]}"></span>${meta[0]}</span>`;
}

function when(value) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function titleCase(value) {
  return String(value || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

const icon = {
  dashboard: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  activity: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  route: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>`,
  package: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></svg>`,
  building: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18z"/><path d="M6 12H4a2 2 0 0 0-2 2v6h4M18 9h2a2 2 0 0 1 2 2v9h-4M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>`,
  id: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 10h2M16 14h2M6.2 15a2.5 2.5 0 0 1 3.6 0"/><circle cx="8" cy="9" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/></svg>`,
  users: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  calendar: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/></svg>`,
  settings: `<svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>`,
  pin: `<svg class="h-3.5 w-3.5 shrink-0 text-[#B4BAC4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  chevron: `<svg class="ml-auto h-4 w-4 text-[#C2C8D0]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m9 18 6-6-6-6"/></svg>`,
  chevronDown: `<svg class="h-3.5 w-3.5 shrink-0 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6"/></svg>`,
  bell: `<svg class="h-[18px] w-[18px] text-[#5A6472]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  plus: `<svg class="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M5 12h14M12 5v14"/></svg>`,
  pencil: `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/></svg>`,
  panelClose: `<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M16 15l-3-3 3-3"/></svg>`,
  panelOpen: `<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M14 9l3 3-3 3"/></svg>`,
  search: `<svg class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8AFBA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
};

const nav = [
  ["Overview", [
    { name: "Dashboard", href: "dashboard.html", icon: icon.dashboard, roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN DISPATCHER PARTNER" },
  ]],
  ["Operations", [
    { name: "Trips", href: "trips.html", icon: icon.route, roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN DISPATCHER" },
    { name: "Deliveries", href: "deliveries.html", icon: icon.package, roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN" },
  ]],
  ["Network", [
    {
      name: "Organizations",
      href: "organizations.html",
      icon: icon.building,
      roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN",
      children: [
        { name: "View Organizations", href: "organizations.html" },
        { name: "Add Organizations", href: "organization-new.html", roles: "SYSTEM_ADMIN" },
      ],
    },
  ]],
  ["People & fleet", [
    {
      name: "Drivers",
      href: "drivers.html",
      icon: icon.id,
      roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN DISPATCHER",
      children: [
        { name: "View Drivers", href: "drivers.html" },
        { name: "Add Drivers", href: "driver-new.html" },
      ],
    },
    {
      name: "Users",
      href: "users.html",
      icon: icon.users,
      roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN",
      children: [
        { name: "View Users", href: "users.html" },
        { name: "Add Users", href: "user-new.html" },
      ],
    },
  ]],
  ["Configuration", [
    { name: "Settings", href: "settings.html", icon: icon.settings, roles: "SYSTEM_ADMIN ORGANIZATION_ADMIN DISPATCHER PARTNER" },
  ]],
];

const orgInput = "h-10 w-full rounded-xl border border-[#E3E6EB] bg-white px-3 text-[13px] text-[#202B49] outline-none focus:border-[#F45C1D]";

function navItemActive(active, href) {
  if (!active || !href) return false;
  return active === href || active.startsWith(`${href.replace(/\.html$/, "")}`);
}

function navList(active) {
  return nav.map(([, items]) => items.map((item) => {
    const children = item.children || [];
    if (children.length) {
      const childActive = children.some((child) => navItemActive(active, child.href)) || navItemActive(active, item.href);
      const open = childActive;
      const fallbackHref = children[0]?.href || item.href;
      return `
        <div class="mx-2 mb-0.5" data-roles="${item.roles}" data-nav-branch>
          <button type="button" data-nav-toggle data-nav-href="${fallbackHref}" aria-expanded="${open ? "true" : "false"}" title="${item.name}" class="group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium ${childActive ? "bg-[#FFF1E8] text-[#C2450F]" : "text-[#3C4658] hover:bg-[#F5F6F8]"}">
            ${childActive ? `<span class="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#F45C1D]"></span>` : ""}
            ${item.icon}
            <span data-nav-label class="flex-1 truncate text-left">${item.name}</span>
            <span data-nav-chevron class="${open ? "rotate-180 " : ""}${childActive ? "text-[#C2450F]" : "text-[#A2A9B4]"}">${icon.chevronDown}</span>
          </button>
          <div data-nav-children class="mt-0.5 space-y-0.5 ${open ? "" : "hidden"}">
            ${children.map((child) => {
              const isActive = active === child.href;
              const rolesAttr = child.roles ? ` data-roles="${child.roles}"` : "";
              return `<a href="${child.href}"${rolesAttr} class="block rounded-lg px-3 py-2 text-left text-[12.5px] ${isActive ? "bg-[#FFF1E8] font-medium text-[#C2450F]" : "text-[#5A6472] hover:bg-[#F5F6F8] hover:text-[#202B49]"}">${child.name}</a>`;
            }).join("")}
          </div>
        </div>`;
    }
    const isActive = active === item.href;
    return `
        <a href="${item.href}" data-roles="${item.roles}" title="${item.name}" class="mx-2 mb-0.5 flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium ${isActive ? "bg-[#FFF1E8] text-[#F45C1D]" : "text-[#3C4658] hover:bg-[#F5F6F8]"}">${item.icon}<span data-nav-label>${item.name}</span></a>`;
  }).join("")).join("");
}

function shell({ title, crumb, group, active, allow = "", detail = "", body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} · Boons</title>
  <link rel="icon" href="assets/boons-mark.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@400;500;600;700&display=swap" />
  <link rel="stylesheet" href="css/app.css" />
  <link rel="stylesheet" href="css/switches.css" />
</head>
<body class="min-h-screen bg-[#F7F8FA] font-body text-[#202B49] antialiased" data-detail="${detail}" ${allow ? `data-allow="${allow}"` : ""}>
  <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-[#E8EAEE] bg-white transition-[width] duration-300 lg:flex">
    <div id="sidebar-brand" class="flex h-16 shrink-0 items-center border-b border-[#F0F1F4] px-5">
      <a href="dashboard.html" class="inline-flex items-center">
        <img data-sidebar-logo src="assets/boons-logo.png" alt="Boons" class="h-7 w-auto" />
        <img data-sidebar-mark src="assets/boons-mark.png" alt="Boons" class="hidden h-7 w-7" />
      </a>
    </div>
    <nav class="min-h-0 flex-1 overflow-y-auto pt-4">${navList(active)}</nav>
    <div class="border-t border-[#F0F1F4] p-3">
      <p data-sidebar-note class="mb-2 px-3 text-[10.5px] leading-relaxed text-[#A2A9B4]">Delivery operations console</p>
      <button id="sidebar-collapse" type="button" class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#8A93A0] transition-colors hover:bg-[#F5F6F8] hover:text-[#202B49]" aria-label="Collapse sidebar">
        <span data-collapse-icon-close>${icon.panelClose}</span>
        <span data-collapse-icon-open class="hidden">${icon.panelOpen}</span>
        <span data-collapse-label>Collapse</span>
      </button>
    </div>
  </aside>
  <div id="mobile-nav" class="fixed inset-0 z-50 hidden bg-black/30 lg:hidden">
    <div class="h-full w-[280px] bg-white">
      <div class="flex h-16 items-center justify-between border-b border-[#F0F1F4] px-5">
        <img src="assets/boons-logo.png" alt="Boons" class="h-7 w-auto" />
        <button id="close-nav" type="button" class="rounded-lg px-2 py-1 text-[13px] text-[#5A6472]">Close</button>
      </div>
      <nav class="pt-4">${navList(active)}</nav>
    </div>
  </div>
  <div id="app-content" class="min-h-screen transition-[padding] duration-300 lg:pl-[260px]">
    <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#E8EAEE] bg-white/85 px-4 backdrop-blur-xl lg:px-7">
      <button id="open-nav" type="button" class="rounded-xl px-2 py-2 lg:hidden" aria-label="Open navigation">
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <div class="hidden min-w-0 items-center gap-2 text-[12.5px] sm:flex">
        <span class="text-[#9AA2AE]">${group}</span>
        <span class="text-[#C6CBD3]">/</span>
        <span class="truncate font-medium text-[#202B49]">${crumb}</span>
      </div>
      <div class="relative ml-auto flex items-center gap-2">
        <button id="new-delivery" type="button" class="h-9 inline-flex items-center rounded-xl bg-[#F45C1D] px-3 text-[12.5px] font-medium text-white">${icon.plus}New delivery</button>
        <select id="org-switch" class="hidden h-9 w-[214px] rounded-xl border border-[#E3E6EB] bg-white px-3 text-[12.5px] font-medium text-[#202B49] md:block">
          <option value="all">All live organizations</option>
          ${BOONS.orgs.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")}
        </select>
        <div class="relative">
          <button type="button" class="relative rounded-xl p-2" aria-label="Notifications" id="alerts-button">${icon.bell}<span class="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F45C1D] ring-2 ring-white"></span></button>
          <div id="alerts-menu" class="absolute right-0 top-12 hidden w-80 rounded-xl border border-[#E8EAEE] bg-white p-2 shadow-[0_16px_40px_-24px_rgba(32,43,73,0.45)]">
            <p class="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9AA2AE]">Alerts</p>
            ${BOONS.alerts.map((alert) => `<div class="flex gap-3 rounded-lg px-2 py-2 hover:bg-[#F7F8FA]"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${alert.tone}"></span><div><p class="text-[13px] font-medium text-[#202B49]">${alert.title}</p><p class="text-[11.5px] text-[#9AA2AE]">${alert.meta}</p></div></div>`).join("")}
          </div>
        </div>
        <div class="relative">
          <button id="account-button" type="button" class="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[#F5F6F8]">
            <span id="user-avatar" class="flex h-8 w-8 items-center justify-center rounded-full bg-[#202B49] text-[11px] font-semibold text-white">A</span>
            <span class="hidden text-left sm:block">
              <span id="user-name" class="block max-w-[130px] truncate text-[12.5px] font-medium leading-tight">Operations</span>
              <span data-role-text class="block text-[10.5px] leading-tight text-[#9AA2AE]">System admin</span>
            </span>
          </button>
          <div id="account-menu" class="absolute right-0 top-12 hidden w-64 rounded-xl border border-[#E8EAEE] bg-white p-1 shadow-[0_16px_40px_-24px_rgba(32,43,73,0.45)]">
            <div class="px-3 py-2">
              <p id="user-name-menu" class="text-[13px] font-medium text-[#202B49]"></p>
              <p id="user-email" class="truncate text-[11.5px] text-[#9AA2AE]"></p>
            </div>
            <div class="mx-2 border-t border-[#F0F1F4]"></div>
            <p class="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9AA2AE]">Console role</p>
            <p data-role-text class="mx-2 mb-1 rounded-lg bg-[#FFF1E8] px-2 py-1.5 text-[13px] font-medium text-[#F45C1D]">System admin</p>
            <button id="sign-out" type="button" class="mt-1 w-full rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 hover:bg-rose-50">Sign out</button>
          </div>
        </div>
      </div>
    </header>
    <main id="page-body" class="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">${body}</main>
  </div>
  <div id="delivery-dialog" class="fixed inset-0 hidden items-center justify-center p-4" style="z-index:100">
    <button type="button" id="delivery-backdrop" class="absolute inset-0" style="background:rgba(0,0,0,0.4)" aria-label="Close dialog"></button>
    <div role="dialog" aria-modal="true" aria-labelledby="new-delivery-title" class="relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white shadow-xl" style="max-height:min(90vh,880px)">
      <div class="overflow-y-auto p-5 sm:p-6">
        <div class="mb-4">
          <h2 id="new-delivery-title" class="font-heading text-[19px] font-semibold text-[#202B49]">Create delivery</h2>
          <p class="mt-1 text-[12.5px] text-[#8A93A0]">A single delivery request. It starts as pending and can be batched into a trip by a dispatcher.</p>
        </div>
        <form id="delivery-form" data-mock="Delivery created in this preview" class="space-y-4" novalidate>
          <div class="grid gap-4 sm:grid-cols-2">
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Organization <span class="text-[#F45C1D]">*</span></span>
              <select name="organization_id" required class="${orgInput}"><option value="">Select organization</option>${BOONS.orgs.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")}</select>
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Fulfilment method</span>
              <select name="fulfillment" class="${orgInput}"><option value="standard">Standard</option><option value="catering">Catering</option><option value="on_demand">On Demand</option><option value="scheduled">Scheduled</option></select>
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Order ID <span class="text-[#F45C1D]">*</span></span>
              <input name="order_id" required placeholder="ORD-90250" class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Order total <span class="text-[#F45C1D]">*</span></span>
              <input name="order_total" type="number" min="0" step="0.01" required class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Customer name <span class="text-[#F45C1D]">*</span></span>
              <input name="customer_name" required class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Customer phone <span class="text-[#F45C1D]">*</span></span>
              <input name="customer_phone" required placeholder="+91 98111 20001" class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Customer email</span>
              <input name="customer_email" type="email" class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">No of bags</span>
              <input name="bags" type="number" min="0" value="1" class="${orgInput}" />
            </div>
            <div class="block space-y-1.5 sm:col-span-2">
              <span class="text-[12px] font-medium text-[#5A6472]">Pickup address <span class="text-[#F45C1D]">*</span></span>
              <input name="pickup_address" required class="${orgInput}" />
            </div>
            <div class="block space-y-1.5 sm:col-span-2">
              <span class="text-[12px] font-medium text-[#5A6472]">Drop-off address <span class="text-[#F45C1D]">*</span></span>
              <input name="dropoff_address" required class="${orgInput}" />
            </div>
            <div class="block space-y-1.5">
              <span class="text-[12px] font-medium text-[#5A6472]">Tip</span>
              <input name="tip" type="number" min="0" step="0.01" class="${orgInput}" />
            </div>
            <div class="block space-y-1.5 sm:col-span-2">
              <span class="text-[12px] font-medium text-[#5A6472]">Order description</span>
              <textarea name="description" rows="2" placeholder="Items and handling notes" class="w-full rounded-xl border border-[#E3E6EB] bg-white px-3 py-2 text-[13px] text-[#202B49] outline-none placeholder:text-[#A2A9B4] focus:border-[#F45C1D]"></textarea>
            </div>
          </div>
          <div class="flex items-center justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button data-close type="button" class="h-10 rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium text-[#202B49] hover:bg-[#F7F8FA]">Cancel</button>
            <button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white hover:bg-[#E04F14]" type="submit">Create delivery</button>
          </div>
        </form>
      </div>
    </div>
  </div>
  <div id="confirm-dialog" class="fixed inset-0 z-[80] hidden items-center justify-center p-4">
    <button type="button" id="confirm-backdrop" class="absolute inset-0" style="background:rgba(32,43,73,0.35)" aria-label="Close"></button>
    <div role="alertdialog" aria-modal="true" class="relative w-full max-w-md rounded-2xl border border-[#E8EAEE] bg-white p-5 shadow-xl">
      <h2 id="confirm-title" class="text-[18px] font-semibold text-[#202B49]">Delete this record?</h2>
      <p id="confirm-description" class="mt-2 text-[13px] leading-relaxed text-[#737D8C]"></p>
      <div class="mt-5 flex justify-end gap-2">
        <button type="button" id="confirm-cancel" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]">Cancel</button>
        <button type="button" id="confirm-ok" class="inline-flex h-10 items-center rounded-xl bg-rose-600 px-4 text-[13px] font-medium text-white hover:bg-rose-700">Delete</button>
      </div>
    </div>
  </div>
  <script src="js/mock-data.js"></script>
  <script src="js/app.js"></script>
  <script>
    document.getElementById("user-name")?.addEventListener("DOMSubtreeModified", () => {});
    const name = document.getElementById("user-name");
    const menuName = document.getElementById("user-name-menu");
    if (name && menuName) menuName.textContent = name.textContent;
    new MutationObserver(() => { if (menuName && name) menuName.textContent = name.textContent; }).observe(name, { childList: true, characterData: true, subtree: true });
  </script>
</body>
</html>`;
}

function authPage({ title, heading, copy, form }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} · Boons</title>
  <link rel="icon" href="assets/boons-mark.png" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@400;500;600;700&display=swap" />
  <link rel="stylesheet" href="css/app.css" />
  <link rel="stylesheet" href="css/switches.css" />
</head>
<body class="min-h-screen bg-[#F7F8FA] font-body text-[#202B49] antialiased">
  <div class="min-h-screen lg:grid lg:grid-cols-[1.02fr_1fr]">
    <aside class="relative hidden overflow-hidden bg-[#202B49] px-12 py-12 lg:flex lg:flex-col">
      <div class="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#F45C1D]/25 blur-3xl"></div>
      <img src="assets/boons-logo.png" alt="Boons" class="relative h-8 w-auto object-contain" />
      <div class="relative mt-auto max-w-md">
        <p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F9A57C]">Delivery operations</p>
        <h1 class="mt-3 font-heading text-[42px] font-semibold leading-[1.04] tracking-[-0.03em] text-white">Every delivery, in control.</h1>
        <p class="mt-4 max-w-sm text-[14.5px] leading-relaxed text-white/60">Trips, dispatch, fleet and partner networks in one calm console.</p>
      </div>
      <p class="relative mt-12 text-[11.5px] text-white/35">Boons operations console · UI export</p>
    </aside>
    <main class="flex min-h-screen items-center justify-center px-5 py-10">
      <div class="w-full max-w-[420px]">
        <img src="assets/boons-logo.png" alt="Boons" class="mb-8 h-7 w-auto lg:hidden" />
        <div class="rounded-2xl border border-[#E8EAEE] bg-white p-6 shadow-[0_24px_60px_-40px_rgba(32,43,73,0.35)] sm:p-8">
          <h2 class="font-heading text-[24px] font-semibold tracking-[-0.02em]">${heading}</h2>
          <p class="mt-1.5 text-[13px] text-[#8A93A0]">${copy}</p>
          ${form}
        </div>
      </div>
    </main>
  </div>
  <script src="js/mock-data.js"></script>
  <script src="js/app.js"></script>
</body>
</html>`;
}

const field = (label, name, type = "text", extra = "") => `
  <label class="block text-[12.5px] font-medium text-[#202B49]">${label}
    <input name="${name}" type="${type}" ${extra} class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px] outline-none focus:ring-2 focus:ring-[#F45C1D]/30" />
  </label>`;

const header = (eyebrow, title, subtitle, actions = "") => `
  <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <p class="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F45C1D]">${eyebrow}</p>
      <h1 class="font-heading text-[26px] font-semibold tracking-[-0.02em] sm:text-[30px]">${title}</h1>
      <p class="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-[#737D8C]">${subtitle}</p>
    </div>
    <div class="flex flex-wrap items-center gap-2">${actions}</div>
  </div>`;

function tripRows(link = true, todayOnly = false) {
  return BOONS.trips.map((trip) => `
    <tr data-org="${trip.orgId}" data-status="${trip.status}" data-bucket="${trip.bucket}" data-fulfillment="${trip.fulfillment}" data-created="${trip.created}" class="${todayOnly && trip.bucket !== "today" ? "hidden " : ""}cursor-pointer border-b border-[#F2F3F6] last:border-0 hover:bg-[#FBFAF8]" ${link ? `onclick="location.href='trip.html?id=${trip.id}'"` : ""}>
      <td class="px-4 py-3 pl-5 text-[13px] font-medium">${trip.org}</td>
      <td class="px-4 py-3"><span class="flex items-center gap-1.5 text-[13px] text-[#5A6472]">${icon.pin}<span class="max-w-[210px] truncate">${trip.route}</span></span></td>
      <td class="whitespace-nowrap px-4 py-3 text-[12.5px] text-[#737D8C]">${when(trip.created)}</td>
      <td class="px-4 py-3 text-[12.5px] capitalize text-[#5A6472]">${titleCase(trip.fulfillment)}</td>
      <td class="px-4 py-3">${pill(trip.status)}</td>
      <td class="whitespace-nowrap px-4 py-3 font-mono text-[12px] text-[#5A6472]">${trip.code.slice(-8)}</td>
      <td class="px-4 py-3 text-[13px] ${trip.driver === "Unassigned" ? "text-[#A8AFBA]" : "text-[#5A6472]"}">${trip.driver}</td>
      <td class="px-4 py-3 pr-5">${icon.chevron}</td>
    </tr>`).join("");
}

const selectClass = "h-10 rounded-xl border border-[#E3E6EB] bg-white px-3 text-[13px] text-[#202B49] outline-none focus:border-[#F45C1D]";
const dateClass = "h-10 w-[150px] rounded-xl border border-[#E3E6EB] bg-white px-3 text-[13px] text-[#202B49] outline-none focus:border-[#F45C1D]";

const TRIP_STATUS_OPTIONS = [
  ["all", "All statuses"],
  ["requested", "Requested"],
  ["request_pending", "Request pending"],
  ["accepted", "Accepted"],
  ["arriving", "Driver arriving"],
  ["arrived", "Driver arrived"],
  ["pickup", "At pickup"],
  ["picked_up", "Picked up"],
  ["in_progress", "In progress"],
  ["waiting", "Waiting"],
  ["completed", "Completed"],
  ["processed", "Processed"],
  ["partially_completed", "Partially completed"],
  ["canceled", "Canceled"],
  ["auto_cancel", "Auto canceled"],
  ["declined", "Declined"],
  ["not_accepted", "Not accepted"],
  ["returned", "Returned"],
  ["actionable_trips", "Needs action"],
];

const DELIVERY_STATUS_OPTIONS = [
  ["all", "All statuses"],
  ["pending", "Pending"],
  ["assigned", "Assigned"],
  ["accepted", "Accepted"],
  ["picked_up", "Picked up"],
  ["in_progress", "In progress"],
  ["delivered", "Delivered"],
  ["completed", "Completed"],
  ["canceled", "Canceled"],
  ["failed", "Failed"],
  ["returned", "Returned"],
];

const optionsHtml = (items) => items.map(([value, label]) => `<option value="${value}">${label}</option>`).join("");

const pages = {
  "index.html": authPage({
    title: "Sign in",
    heading: "Delivery portal",
    copy: "Sign in to your operations console.",
    form: `<form id="login-form" class="mt-6 space-y-4">
      <p id="login-error" class="hidden rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700"></p>
      ${field("Email", "email", "email", "required placeholder='name@company.com'")}
      ${field("Password", "password", "password", "required placeholder='Enter your password'")}
      <button class="h-12 w-full rounded-xl bg-[#F45C1D] text-[14px] font-medium text-white" type="submit">Sign in</button>
      <p class="text-center text-[12.5px] text-[#8A93A0]"><a class="text-[#F45C1D]" href="forgot-password.html">Forgot password?</a> · <a class="text-[#F45C1D]" href="register.html">Create an account</a></p>
    </form>`,
  }),
  "register.html": authPage({
    title: "Create account",
    heading: "Create your account",
    copy: "This preview does not create a live account.",
    form: `<form data-mock="Account preview saved in this browser only" class="mt-6 space-y-4">
      ${field("Full name", "name", "text", "required")}
      ${field("Email", "email", "email", "required")}
      ${field("Password", "password", "password", "required")}
      <button class="h-12 w-full rounded-xl bg-[#F45C1D] text-[14px] font-medium text-white" type="submit">Create account</button>
      <p class="text-center text-[12.5px]"><a class="text-[#F45C1D]" href="index.html">Back to sign in</a></p>
    </form>`,
  }),
  "forgot-password.html": authPage({
    title: "Forgot password",
    heading: "Reset your password",
    copy: "We will pretend to email a reset link.",
    form: `<form data-mock="Reset link queued in this preview" class="mt-6 space-y-4">
      ${field("Email", "email", "email", "required")}
      <button class="h-12 w-full rounded-xl bg-[#F45C1D] text-[14px] font-medium text-white" type="submit">Send reset link</button>
      <p class="text-center text-[12.5px]"><a class="text-[#F45C1D]" href="index.html">Back to sign in</a></p>
    </form>`,
  }),
  "reset-password.html": authPage({
    title: "Choose a password",
    heading: "Choose a new password",
    copy: "Preview only. The password is not stored.",
    form: `<form data-mock="Password updated in this preview" data-next="index.html" class="mt-6 space-y-4">
      ${field("New password", "password", "password", "required")}
      ${field("Confirm password", "confirm", "password", "required")}
      <button class="h-12 w-full rounded-xl bg-[#F45C1D] text-[14px] font-medium text-white" type="submit">Update password</button>
    </form>`,
  }),
  "mfa.html": authPage({
    title: "Two-factor check",
    heading: "Enter your code",
    copy: "A six-digit code from your authenticator app.",
    form: `<form data-mock="Code accepted in this preview" data-next="dashboard.html" class="mt-6 space-y-4">
      ${field("Authentication code", "code", "text", "required maxlength='6' placeholder='123456'")}
      <button class="h-12 w-full rounded-xl bg-[#F45C1D] text-[14px] font-medium text-white" type="submit">Verify</button>
    </form>`,
  }),
};

pages["dashboard.html"] = shell({
  title: "Operations overview",
  group: "Overview",
  crumb: "Dashboard",
  active: "dashboard.html",
  body: `${header("Overview", "Operations overview", "Live trip records across the network, filtered by status and date range.", `<a href="trips.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium">View all trips</a>`)}
    <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      ${[
        ["pending", "Pending", "1", "Awaiting assignment"],
        ["progress", "In progress", "2", "On the road now"],
        ["action", "Needs action", "1", "Escalated trips"],
        ["processed", "Processed", "2", "Closed on this date"],
      ].map(([key, label, value, caption]) => `<button type="button" data-kpi="${key}" class="rounded-2xl text-left"><div data-card class="rounded-2xl border border-[#E8EAEE] bg-white p-5"><p class="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-[#8A93A0]">${label}</p><p class="mt-2 font-heading text-[32px] font-semibold leading-none">${value}</p><p class="mt-3 text-[12px] text-[#9AA2AE]">${caption}</p></div></button>`).join("")}
    </div>
    <div class="mt-6 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 id="trip-title" class="font-heading text-[16px] font-semibold">All trips</h2>
        <div class="flex flex-wrap items-center gap-2">
          <div data-date-filter data-table="#dashboard-trips-table" data-default-preset="today" id="dashboard-date-filter"></div>
        </div>
      </div>
      <div class="overflow-x-auto border-t border-[#EFF1F4]"><table id="dashboard-trips-table" class="w-full min-w-[920px] text-left"><thead><tr class="border-y border-[#EFF1F4] bg-[#FAFBFC]">${["Organization", "Route", "Created", "Fulfilment", "Status", "Trip ID", "Driver", ""].map((heading) => `<th class="whitespace-nowrap px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead><tbody>${tripRows(true, false)}</tbody></table></div>
    </div>`,
});

pages["trips.html"] = shell({
  title: "Trips",
  group: "Operations",
  crumb: "Trips",
  active: "trips.html",
  body: `${header("Operations", "Trips", "Every trip in the selected organization, including older history.")}
    <div class="mt-5 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-col gap-3 border-b border-[#EFF1F4] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:max-w-[280px]">${icon.search}<input data-search="#trips-table" placeholder="Search trip ID, organization or driver" class="h-10 w-full rounded-xl border border-[#E3E6EB] bg-white pl-9 pr-3 text-[13px] text-[#202B49] outline-none placeholder:text-[#B4BAC4] focus:border-[#F45C1D]" /></div>
        <div class="flex flex-wrap items-center gap-2">
          <select data-filter-status data-table="#trips-table" class="${selectClass} w-[160px]" aria-label="Status">${optionsHtml(TRIP_STATUS_OPTIONS)}</select>
          <select data-filter-fulfillment data-table="#trips-table" class="${selectClass} w-[150px]" aria-label="Fulfilment">${optionsHtml([["all", "All fulfilments"], ["standard", "Standard"], ["catering", "Catering"], ["on_demand", "On demand"], ["scheduled", "Scheduled"]])}</select>
          <input data-filter-from data-table="#trips-table" type="date" aria-label="From date" class="${dateClass}" />
          <input data-filter-to data-table="#trips-table" type="date" aria-label="To date" class="${dateClass}" />
        </div>
      </div>
      <div class="overflow-x-auto"><table id="trips-table" class="w-full min-w-[920px] text-left"><thead><tr class="border-y border-[#EFF1F4] bg-[#FAFBFC]">${["Organization", "Route", "Created", "Fulfilment", "Status", "Trip ID", "Driver", ""].map((heading) => `<th class="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead><tbody>${tripRows()}</tbody></table></div>
    </div>`,
});

pages["trip.html"] = shell({
  title: "Trip",
  group: "Operations",
  crumb: "Trip",
  active: "trips.html",
  detail: "trips",
  body: `${header("Operations", "Trip", "Open a trip from the list to see its mock record.")}
    <div class="mt-5 grid gap-4 lg:grid-cols-3">
      <section class="rounded-2xl border border-[#E8EAEE] bg-white p-5 lg:col-span-2">
        <p class="font-mono text-[12px] text-[#8A93A0]" data-field="code">TRP-8F2A91C4</p>
        <h2 class="mt-1 font-heading text-[22px] font-semibold" data-field="org">Blue Bottle Coffee</h2>
        <p class="mt-2 text-[14px] text-[#5A6472]" data-field="route">Roastery → Indiranagar</p>
        <div class="mt-4" data-field="status" data-pill>${pill("in_progress")}</div>
      </section>
      <aside class="rounded-2xl border border-[#E8EAEE] bg-white p-5">
        <p class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A93A0]">Assignment</p>
        <p class="mt-2 text-[14px]" data-field="driver">Arjun Mehta</p>
        <p class="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A93A0]">Created</p>
        <p class="mt-2 text-[14px]" data-field="created" data-when>${when(BOONS.trips[0].created)}</p>
        <p class="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A93A0]">Deliveries</p>
        <p class="mt-2 font-heading text-[28px] font-semibold" data-field="deliveries">6</p>
        <a href="trips.html" class="mt-5 inline-flex text-[13px] font-medium text-[#F45C1D]">Back to trips</a>
      </aside>
    </div>`,
});

pages["deliveries.html"] = shell({
  title: "Deliveries",
  group: "Operations",
  crumb: "Deliveries",
  active: "deliveries.html",
  body: `${header("Operations", "Deliveries", "Individual drop-offs. Dispatchers batch pending ones into trips.")}
    <div class="mt-5 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-col gap-3 border-b border-[#EFF1F4] p-4">
        <div class="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <div class="relative w-full sm:max-w-[280px]">${icon.search}<input data-search="#deliveries-table" placeholder="Search order ID, customer or address" class="h-10 w-full rounded-xl border border-[#E3E6EB] pl-9 pr-3 text-[13px]" /></div>
          <div class="flex flex-wrap items-center gap-2">
            <select data-filter-status data-table="#deliveries-table" class="${selectClass} w-[140px]" aria-label="Status">${optionsHtml(DELIVERY_STATUS_OPTIONS)}</select>
            <select data-filter-partner data-table="#deliveries-table" class="${selectClass} w-[140px]" aria-label="Partner">${optionsHtml([["all", "All partners"], ["boons", "Boons"], ["postmates", "Postmates"], ["doordash", "DoorDash"], ["uber_eats", "Uber Eats"]])}</select>
            <div data-date-filter data-table="#deliveries-table" data-default-preset="today"></div>
            <button data-export-table="#deliveries-table" type="button" class="h-9 rounded-xl border border-[#E3E6EB] bg-white px-3 text-[12.5px] font-medium text-[#202B49]">Export</button>
            <button data-clear-filters type="button" class="h-9 rounded-xl px-3 text-[12.5px] font-medium text-[#5A6472] hover:bg-[#F7F8FA]">Clear</button>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto"><table id="deliveries-table" class="w-full min-w-[860px] text-left"><thead><tr class="border-y border-[#EFF1F4] bg-[#FAFBFC]">${["Code", "Organization", "Customer", "Address", "Trip", "Partner", "Status"].map((heading) => `<th class="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead>
      <tbody>${BOONS.deliveries.map((row) => `<tr data-org="${row.orgId}" data-status="${row.status}" data-partner="${row.partner}" data-created="${row.created}" data-bucket="${row.bucket}" class="border-b border-[#F2F3F6]"><td class="px-4 py-3 pl-5 font-mono text-[12px]">${row.code}</td><td class="px-4 py-3 text-[13px]">${row.org}</td><td class="px-4 py-3 text-[13px]">${row.customer}</td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${row.address}</td><td class="px-4 py-3 font-mono text-[12px] text-[#5A6472]">${row.trip}</td><td class="px-4 py-3 text-[13px] capitalize text-[#5A6472]">${titleCase(row.partner)}</td><td class="px-4 py-3">${pill(row.status)}</td></tr>`).join("")}</tbody></table></div>
    </div>`,
});

pages["organizations.html"] = shell({
  title: "Organizations",
  group: "Network",
  crumb: "Organizations",
  active: "organizations.html",
  body: `${header("Network", "Organizations", "Partner businesses that send delivery work into the console.", `<a data-roles="SYSTEM_ADMIN" href="organization-new.html" class="inline-flex h-10 items-center rounded-xl bg-[#F45C1D] px-4 text-[13px] font-medium text-white">Add organization</a>`)}
    <div class="mt-5 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-col gap-3 border-b border-[#EFF1F4] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:max-w-[280px]">${icon.search}<input data-search="#organizations-table" placeholder="Search by name, email or phone" class="h-10 w-full rounded-xl border border-[#E3E6EB] bg-white pl-9 pr-3 text-[13px] text-[#202B49] outline-none placeholder:text-[#B4BAC4] focus:border-[#F45C1D]" /></div>
        <div class="flex flex-wrap items-center gap-2">
          <select data-filter-status data-table="#organizations-table" class="${selectClass} w-[150px]" aria-label="Status">${optionsHtml([["all", "All statuses"], ["active", "Active"], ["inactive", "Inactive"], ["pending", "Pending"], ["paused", "Paused"]])}</select>
          <select data-filter-partner data-table="#organizations-table" class="${selectClass} w-[160px]" aria-label="Partner">${optionsHtml([["all", "All partners"], ["boons", "Boons"], ["postmates", "Postmates"], ["doordash", "DoorDash"], ["uber_eats", "Uber Eats"], ["other", "Other"]])}</select>
        </div>
      </div>
      <div class="overflow-x-auto"><table id="organizations-table" class="w-full min-w-[860px] text-left"><thead><tr class="bg-[#FAFBFC]">${["Name", "Type", "Partner", "Phone", "Status", ""].map((heading) => `<th class="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead>
    <tbody>${BOONS.orgs.map((org) => `<tr data-org="${org.id}" data-status="${org.status}" data-partner="${org.partner}" class="border-t border-[#F2F3F6]"><td class="px-4 py-3 pl-5 text-[13px] font-medium"><a class="hover:text-[#F45C1D]" href="organization.html?id=${org.id}">${org.name}</a><p class="mt-0.5 text-[11.5px] text-[#9AA2AE]">${org.email}</p></td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${org.type}</td><td class="px-4 py-3 text-[13px] capitalize text-[#5A6472]">${titleCase(org.partner)}</td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${org.phone}</td><td class="px-4 py-3">${pill(org.status)}</td><td class="px-4 py-3 pr-5 text-right"><button data-delete type="button" class="text-[12px] text-rose-600">Remove</button></td></tr>`).join("")}</tbody></table></div></div>`,
});

const formLabel = (label, required = false, hint = "") =>
  `<p class="mb-1.5 text-[12.5px] font-medium text-[#202B49]">${label}${required ? ' <span class="text-rose-500">*</span>' : ""}</p>${hint ? `<p class="mb-1.5 text-[11.5px] text-[#8A93A0]">${hint}</p>` : ""}`;
const switchRow = (label, description = "", checked = false, name = "") => `
  <div class="flex items-start justify-between gap-4 rounded-xl border border-[#EFF1F4] bg-[#FBFAF8] px-3.5 py-3">
    <div>
      <p class="text-[12.5px] font-medium text-[#202B49]">${label}</p>
      ${description ? `<p class="mt-0.5 text-[11.5px] leading-relaxed text-[#8A93A0]">${description}</p>` : ""}
    </div>
    <button type="button" role="switch" data-switch ${name ? `data-switch-name="${name}"` : ""} aria-checked="${checked ? "true" : "false"}" class="boons-switch">
      <span class="boons-switch-knob"></span>
    </button>
  </div>`;
const unitInput = (name, unit = "", prefix = "", value = "") => `
  <div class="flex items-stretch overflow-hidden rounded-xl border border-[#E3E6EB] bg-white focus-within:border-[#F45C1D]">
    ${prefix ? `<span class="flex items-center pl-3 text-[13px] text-[#8A93A0]">${prefix}</span>` : ""}
    <input name="${name}" type="number" min="0" value="${value}" class="h-10 min-w-0 flex-1 bg-transparent px-3 text-[13px] text-[#202B49] outline-none" />
    ${unit ? `<span class="flex items-center border-l border-[#EFF1F4] bg-[#F4F5F7] px-3 text-[11.5px] font-medium text-[#5A6472]">${unit}</span>` : ""}
  </div>`;
const multiSelect = (name, placeholder, options, selected = []) => `
  <div class="relative" data-multi-select data-name="${name}">
    <button type="button" data-multi-trigger data-placeholder="${placeholder}" class="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#E3E6EB] bg-white px-3 text-left text-[13px]">
      <span data-multi-label class="truncate ${selected.length ? "text-[#202B49]" : "text-[#8A93A0]"}">${selected.length ? selected.map((value) => options.find((option) => option[0] === value)?.[1] || value).join(", ") : placeholder}</span>
      <svg class="h-4 w-4 shrink-0 text-[#8A93A0]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div data-multi-menu class="absolute left-0 right-0 top-[calc(100%+6px)] z-[40] hidden max-h-64 space-y-1 overflow-y-auto rounded-xl border border-[#E8EAEE] bg-white p-1.5 shadow-lg">
      ${options.map(([value, label]) => `<button type="button" data-multi-option="${value}" class="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[12.5px] text-[#202B49] hover:bg-[#FFF6F0]"><span data-check class="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${selected.includes(value) ? "border-[#F45C1D] bg-[#F45C1D] text-white" : "border-[#CBD1D9] bg-white"}">${selected.includes(value) ? "✓" : ""}</span>${label}</button>`).join("")}
    </div>
    <input type="hidden" name="${name}" value="${selected.join(",")}" />
  </div>`;
const rateSection = (title, prefix) => `
  <div class="rounded-2xl border border-[#E8EAEE] bg-white p-4" data-rate-section="${prefix}">
    <div class="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[#F0F1F4] pb-3">
      <h3 class="text-[13.5px] font-semibold text-[#202B49]">${title}</h3>
      <span class="text-[11.5px] text-[#8A93A0]">Currency: USD</span>
      <span class="text-[11.5px] text-[#8A93A0]">Distance Unit: Miles</span>
    </div>
    <div class="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div class="grid gap-3 sm:grid-cols-2">
        <div>${formLabel("Rate type", true)}<select name="${prefix}_rate_type" class="${orgInput}"><option value="flat">Flat</option></select></div>
        <div>${formLabel("Base price", true)}${unitInput(`${prefix}_base_price`, "", "$", "0")}</div>
        <div>${formLabel("Minimum distance", true)}${unitInput(`${prefix}_min_distance`, "Miles", "", "0")}</div>
        <div>${formLabel("Cost per unit distance", true)}${unitInput(`${prefix}_cost_per_distance`, "", "$", "0")}</div>
        <div>${formLabel("Cancel penalty - Before pickup", true)}${unitInput(`${prefix}_cancel_before`, "", "$", "0")}</div>
        <div>${formLabel("Cancel penalty - After pickup", true)}${unitInput(`${prefix}_cancel_after`, "", "$", "0")}</div>
      </div>
      <div class="rounded-xl border border-[#EFF1F4] bg-[#FBFAF8] p-3.5">
        <p class="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9AA2AE]">Rate preview</p>
        <p data-rate-preview class="mt-2 text-[22px] font-semibold tabular-nums text-[#202B49]">$0.00</p>
        <p class="mt-1 text-[11.5px] text-[#8A93A0]">Example for 5 miles using flat rate + distance.</p>
      </div>
    </div>
  </div>`;
const formCard = (title, description, content) => `
  <section class="rounded-2xl border border-[#E8EAEE] bg-white p-5">
    <h2 class="font-heading text-[16px] font-semibold text-[#202B49]">${title}</h2>
    <p class="mt-1 text-[12.5px] text-[#8A93A0]">${description}</p>
    <div class="mt-4">${content}</div>
  </section>`;
const ORG_TABS = [
  ["settings", "Organization settings"],
  ["delivery", "Delivery settings"],
  ["fallback", "Fallback"],
  ["pos", "PoS settings"],
  ["rate", "Delivery rate"],
  ["webhook", "Webhook"],
  ["external", "External delivery integration"],
];
const SCHEDULER_TIMES = ["01:00 AM","02:00 AM","03:00 AM","04:00 AM","05:00 AM","06:00 AM","07:00 AM","08:00 AM","09:00 AM","10:00 AM","11:00 AM","12:00 PM"].map((time) => [time, time]);

function organizationForm() {
  return `
  <form id="organization-form" data-mock="Organization saved in this preview" data-next="organizations.html" class="mt-5 space-y-4">
    <div class="scroll-thin flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border border-[#E8EAEE] bg-white p-1">
      ${ORG_TABS.map(([value, label], index) => `<button type="button" data-org-tab="${value}" class="whitespace-nowrap rounded-lg px-3.5 py-2 text-[12.5px] font-medium ${index === 0 ? "bg-[#FFF1E8] text-[#C2450F]" : "text-[#737D8C]"}">${label}</button>`).join("")}
    </div>

    <div data-org-panel="settings">
      ${formCard("Identity", "The organization's core profile and contact details.", `
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-4">
            <div>${formLabel("Organization name", true)}<input name="org_name" required maxlength="50" placeholder="e.g. Blue Bottle Coffee" class="${orgInput}" /></div>
            <div>${formLabel("Organization type")}<select name="org_type" class="${orgInput}"><option value="merchant">Merchant</option><option value="restaurant" selected>Restaurant</option><option value="grocery">Grocery</option><option value="pharmacy">Pharmacy</option><option value="retail">Retail</option><option value="other">Other</option></select></div>
            <div>${formLabel("Email")}<input name="email" type="email" placeholder="ops@organization.com" class="${orgInput}" /></div>
            <div>${formLabel("Phone number")}<input name="phone" placeholder="+91 80 4123 8890" class="${orgInput}" /></div>
            <div>${formLabel("Address")}<input name="address" placeholder="Street, area, city" class="${orgInput}" /></div>
            <div>${formLabel("Partner type")}<select name="partner_type" class="${orgInput}"><option value="boons">Boons</option><option value="postmates">Postmates</option><option value="doordash">DoorDash</option><option value="uber_eats">Uber Eats</option><option value="other">Other</option></select></div>
            <div>${formLabel("Organization expiry date")}<input name="expiry_date" type="date" class="${orgInput}" /></div>
          </div>
          <div class="space-y-4">
            <div>${formLabel("API key", false, "Key used for this organization's partner API.")}<input name="api_key" placeholder="No key generated" class="${orgInput} font-mono text-[12px]" /></div>
            <div>${formLabel("Organization time zone")}<input name="time_zone" value="Asia/Kolkata" placeholder="Asia/Kolkata" class="${orgInput}" /></div>
            <div>${formLabel("Organization status")}<select name="status" class="${orgInput}"><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Pending</option></select></div>
            <div>${formLabel("Request type")}${multiSelect("request_type", "Select request types", [["realtime", "Real time"], ["scheduled", "Scheduled"]], ["realtime"])}</div>
            <div data-scheduled-fields class="hidden space-y-4">
              <div>${formLabel("Scheduler time", false, "Times of day the scheduler batches pending orders.")}${multiSelect("scheduler_time", "Select", SCHEDULER_TIMES)}</div>
              <div>${formLabel("Deliveries in trip threshold", false, "Maximum deliveries batched into one trip.")}<input name="delivery_threshold" type="number" min="1" value="8" class="${orgInput}" /></div>
            </div>
            <div>${formLabel("Parent organization", false, "Leave as none for a standalone organization.")}<select name="parent_org" class="${orgInput}"><option value="none">None</option>${BOONS.orgs.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")}</select></div>
            ${switchRow("Customer delivery notifications", "Send delivery status updates to the customer.", true, "customer_notifications")}
          </div>
        </div>
        <div class="mt-4 grid gap-2 sm:grid-cols-2">
          ${switchRow("External point-to-point delivery", "Allow ad-hoc pickups that do not start at the organization.", false, "external_delivery")}
        </div>`)}
    </div>

    <div data-org-panel="delivery" class="hidden">
      ${formCard("Delivery rules", "Defaults applied to every delivery request for this organization.", `
        <div class="space-y-2">
          ${switchRow("Contactless delivery", "", true, "contactless_delivery")}
          ${switchRow("Contains alcohol", "", false, "contains_alcohol")}
          ${switchRow("Requires customer signature", "", false, "requires_signature")}
        </div>
        <div class="mt-4 grid max-w-md gap-4">
          <div>${formLabel("Tip")}${unitInput("tip_percentage", "%", "", "0")}</div>
          <div>${formLabel("Schedule orders pickup wait time")}${unitInput("scheduled_wait_time", "Minutes", "", "25")}</div>
          <div>
            ${formLabel("ASAP orders pickup wait time")}
            <div class="space-y-2">
              ${[0, 1, 2].map((index) => `<div class="grid gap-2 sm:grid-cols-2">${unitInput(`asap_tier_${index}_minutes`, "Minutes")}${unitInput(`asap_tier_${index}_amount`, "Amount", "$")}</div>`).join("")}
            </div>
          </div>
          <div>${formLabel("Distance coverage *")}${unitInput("distance_coverage", "Miles", "", "12")}</div>
          <div>${formLabel("Notes")}<textarea name="notes" rows="3" placeholder="Operational notes for dispatchers" class="w-full rounded-xl border border-[#E3E6EB] px-3 py-2 text-[13px] text-[#202B49] outline-none focus:border-[#F45C1D]"></textarea></div>
        </div>`)}
    </div>

    <div data-org-panel="fallback" class="hidden">
      ${formCard("Fallback settings", "How deliveries are routed when the Boons network cannot fulfil them.", `
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-2">
            <h3 class="border-b border-[#F0F1F4] pb-2 text-[13px] font-semibold text-[#202B49]">Realtime Fallback</h3>
            ${switchRow("Manual fallback", "Dispatchers can hand a realtime trip to a partner network.", true, "manual_fallback")}
            ${switchRow("Auto fallback", "Automatically reassign unaccepted realtime trips.", true, "auto_fallback")}
          </div>
          <div class="space-y-2">
            <h3 class="border-b border-[#F0F1F4] pb-2 text-[13px] font-semibold text-[#202B49]">Scheduled Fallback</h3>
            ${switchRow("Manual fallback", "Dispatchers can hand a scheduled trip to a partner network.", false, "scheduled_manual_fallback")}
          </div>
        </div>`)}
    </div>

    <div data-org-panel="pos" class="hidden">
      ${formCard("PoS settings", "Connect the organization's point-of-sale system for automatic order intake.", `
        <div class="grid max-w-md gap-4">
          <div>${formLabel("POS system")}<select name="pos_system" class="${orgInput}"><option value="none">No POS integration</option><option value="square">Square</option><option value="clover">Clover</option><option value="toast">Toast</option><option value="lightspeed">Lightspeed</option></select></div>
          <div>${formLabel("Merchant id")}<input name="merchant_id" placeholder="Merchant identifier" class="${orgInput}" /></div>
          <div>${formLabel("Access token")}<input name="access_token" placeholder="Store securely" class="${orgInput} font-mono text-[12px]" /></div>
          <div>${formLabel("Access token expire time")}<input name="access_token_expires_at" placeholder="YYYY-MM-DD HH:mm" class="${orgInput}" /></div>
          <div>${formLabel("Refresh token")}<input name="refresh_token" placeholder="Store securely" class="${orgInput} font-mono text-[12px]" /></div>
          <div>${formLabel("Refresh token expire time")}<input name="refresh_token_expires_at" placeholder="YYYY-MM-DD HH:mm" class="${orgInput}" /></div>
          <div>${formLabel("App type")}<input name="app_type" placeholder="Application type" class="${orgInput}" /></div>
        </div>`)}
    </div>

    <div data-org-panel="rate" class="hidden space-y-4">
      ${rateSection("Scheduled Delivery", "scheduled")}
      ${rateSection("Realtime Delivery", "realtime")}
    </div>

    <div data-org-panel="webhook" class="hidden">
      ${formCard("Webhook", "Where delivery status updates are posted for this organization.", `
        <div class="grid max-w-md gap-4">
          <div>${formLabel("Webhook URL")}<input name="webhook_url" placeholder="https://example.com/webhook" class="${orgInput}" /></div>
          <div>${formLabel("Webhook auth header key")}<input name="webhook_auth_key" placeholder="Authorization" class="${orgInput}" /></div>
          <div>${formLabel("Webhook auth header value")}<input name="webhook_auth_value" placeholder="Header value" class="${orgInput} font-mono text-[12px]" /></div>
        </div>`)}
    </div>

    <div data-org-panel="external" class="hidden">
      ${formCard("External delivery integration", "Connect this organization to the boons-external delivery network.", `
        <div class="grid max-w-md gap-4">
          <div>${formLabel("Set as boons-external delivery integration parent org")}<select name="external_parent_org" class="${orgInput}"><option value="point_to_point">Point To Point</option></select></div>
          <div>${formLabel("External Google API key", true)}<input name="external_google_api_key" required placeholder="Enter Google Maps API key" class="${orgInput}" /></div>
          ${switchRow("Enable partner API log", "Log every partner API request for this organization.", false, "enable_partner_api_log")}
        </div>`)}
    </div>

    <div class="flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-[#E8EAEE] bg-white px-4 py-3">
      <a href="organizations.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] px-4 text-[13px] font-medium text-[#5A6472]">Cancel</a>
      <button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">Create organization</button>
    </div>
  </form>`;
}

pages["organization-new.html"] = shell({
  title: "Add organization",
  group: "Network",
  crumb: "Add organization",
  active: "organization-new.html",
  allow: "SYSTEM_ADMIN",
  body: `${header("Network", "Add organization", "Set up a new merchant, their delivery defaults and fallback networks.", `<a href="organizations.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]"><svg class="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m15 18-6-6 6-6"/></svg>Back to list</a>`)}
    ${organizationForm()}`,
});

pages["organization.html"] = shell({
  title: "Organization",
  group: "Network",
  crumb: "Organization",
  active: "organizations.html",
  detail: "orgs",
  body: `${header("Network", "Organization", "Profile, partner type and contact details.")}
    <form data-mock="Organization updated in this preview" class="mt-5 grid max-w-3xl gap-4 rounded-2xl border border-[#E8EAEE] bg-white p-6 sm:grid-cols-2">
      <label class="block text-[12.5px] font-medium">Organization name<input data-field-value="name" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="Blue Bottle Coffee" /></label>
      <label class="block text-[12.5px] font-medium">Type<input data-field-value="type" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="Restaurant" /></label>
      <label class="block text-[12.5px] font-medium">Email<input data-field-value="email" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="ops@bluebottle.example" /></label>
      <label class="block text-[12.5px] font-medium">Phone<input data-field-value="phone" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="+91 80 4123 1001" /></label>
      <label class="block text-[12.5px] font-medium">Partner type<select data-field-select="partner" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]"><option value="boons">Boons</option><option value="postmates">Postmates</option><option value="doordash">DoorDash</option><option value="uber_eats">Uber Eats</option><option value="other">Other</option></select></label>
      <label class="block text-[12.5px] font-medium">Status<select data-field-select="status" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]"><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Pending</option><option value="paused">Paused</option></select></label>
      <label class="block text-[12.5px] font-medium">Organization expiry date<input type="date" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" /></label>
      <label class="block text-[12.5px] font-medium sm:col-span-2">Address<input data-field-value="address" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="Indiranagar, Bengaluru" /></label>
      <div class="sm:col-span-2 flex justify-end gap-2"><a href="organizations.html" class="inline-flex h-10 items-center rounded-xl px-4 text-[13px] text-[#5A6472]">Back</a><button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">Save</button></div>
    </form>`,
});

const driversActive = BOONS.drivers.filter((driver) => driver.status === "active").length;

pages["drivers.html"] = shell({
  title: "Drivers",
  group: "People & fleet",
  crumb: "Drivers",
  active: "drivers.html",
  body: `${header("People & fleet", "Drivers", `${BOONS.drivers.length} drivers in the fleet, ${driversActive} currently active.`, `<a href="driver-new.html" class="inline-flex h-10 items-center rounded-xl bg-[#F45C1D] px-4 text-[13px] font-medium text-white">${icon.plus}Add driver</a>`)}
    <div class="mt-5 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-col gap-3 border-b border-[#EFF1F4] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:max-w-[280px]">${icon.search}<input data-search="#drivers-table" placeholder="Search by name, phone or plate" class="h-10 w-full rounded-xl border border-[#E3E6EB] bg-white pl-9 pr-3 text-[13px] text-[#202B49] outline-none placeholder:text-[#B4BAC4] focus:border-[#F45C1D]" /></div>
        <select data-filter-status data-table="#drivers-table" class="${selectClass} w-[170px]" aria-label="Status">${optionsHtml([["all", "All statuses"], ["active", "Active"], ["inactive", "Inactive"], ["pending", "Onboarding"]])}</select>
      </div>
      <div class="overflow-x-auto">
        <table id="drivers-table" class="w-full min-w-[980px] text-left">
          <thead><tr class="bg-[#FAFBFC]">${["Driver", "Email", "Country", "Vehicle", "Organization", "Status", ""].map((heading) => `<th class="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead>
          <tbody>${BOONS.drivers.map((driver) => {
            const vehicle = [driver.make, driver.model].filter(Boolean).join(" ");
            const name = [driver.first, driver.last].filter(Boolean).join(" ");
            return `<tr data-org="${driver.orgId}" data-status="${driver.status}" class="border-t border-[#F2F3F6]">
              <td class="px-4 py-3 pl-5 text-[13px]"><a class="font-medium text-[#202B49] hover:text-[#F45C1D]" href="driver.html#${driver.id}">${name}</a><p class="mt-0.5 text-[11.5px] text-[#9AA2AE]">${driver.phone || "No phone"}</p></td>
              <td class="px-4 py-3 text-[13px] text-[#5A6472]">${driver.email || "—"}</td>
              <td class="px-4 py-3 text-[13px] text-[#5A6472]">${driver.country || "—"}</td>
              <td class="px-4 py-3 text-[13px] text-[#5A6472]"><p>${vehicle || "—"}</p>${driver.vehicle ? `<p class="mt-0.5 text-[11.5px] uppercase text-[#9AA2AE]">${driver.vehicle}</p>` : ""}</td>
              <td class="px-4 py-3 text-[13px] text-[#5A6472]">${driver.org || "—"}</td>
              <td class="px-4 py-3">${pill(driver.status)}</td>
              <td class="px-4 py-3 pr-5 text-right">
                <div class="flex items-center justify-end gap-1">
                  <a href="driver.html#${driver.id}" aria-label="Edit ${name}" class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A93A0] hover:bg-[#F5F6F8] hover:text-[#202B49]">${icon.pencil}</a>
                  <button type="button" data-delete data-delete-title="Delete this driver?" data-delete-description="${name} will be removed from the fleet." aria-label="Delete ${name}" class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8A93A0] hover:bg-rose-50 hover:text-rose-600">${icon.trash}</button>
                </div>
              </td>
            </tr>`;
          }).join("")}</tbody>
        </table>
      </div>
    </div>`,
});

function driverForm({ mode = "create" } = {}) {
  const isEdit = mode === "edit";
  const countries = [
    "India",
    "United States of America",
    "Canada",
    "United Kingdom",
    "Australia",
    "United Arab Emirates",
    "Singapore",
    "Germany",
  ];
  const tabs = isEdit
    ? [["profile", "Driver"], ["compensation", "Compensation"], ["earnings", "Earnings"]]
    : [["profile", "ADD Driver"], ["compensation", "Compensation"]];
  return `
  <form id="driver-form" data-mock="${isEdit ? "Driver updated in this preview" : "Driver saved in this preview"}" data-next="drivers.html" class="mt-5 space-y-4" novalidate>
    <div class="flex items-stretch">
      ${tabs.map(([value, label], index) => {
        const rounded = index === 0 ? "rounded-l-lg" : index === tabs.length - 1 ? "rounded-r-lg" : "";
        const active = index === 0;
        return `<button type="button" data-driver-tab="${value}" class="${rounded} px-5 py-2.5 text-[12.5px] font-medium ${active ? "bg-[#202B49] text-white" : "bg-[#EEF0F3] text-[#5A6472] hover:bg-[#E4E7EC]"}">${label}</button>`;
      }).join("")}
    </div>

    <div class="rounded-2xl border border-[#E8EAEE] bg-white p-5 sm:p-6">
      <div data-driver-panel="profile" class="grid gap-4 sm:grid-cols-2">
        <div>${formLabel("First name", true)}<input name="first_name" data-field-value="first" required class="${orgInput}" /></div>
        <div>${formLabel("Last name")}<input name="last_name" data-field-value="last" class="${orgInput}" /></div>
        <div>${formLabel("Email")}<input name="email" data-field-value="email" type="email" placeholder="driver@example.com" class="${orgInput}" /></div>
        <div>${formLabel("Phone number", true)}<input name="phone" data-field-value="phone" required placeholder="+91 99001 11001" class="${orgInput}" /></div>
        <div>${formLabel("Country", true)}<select name="country" data-field-select="country" required class="${orgInput}"><option value="">Select country</option>${countries.map((country) => `<option value="${country}"${!isEdit && country === "India" ? " selected" : ""}>${country}</option>`).join("")}</select></div>
        <div>${formLabel("Organization", true)}<select name="organization_id" data-field-select="orgId" required class="${orgInput}"><option value="">Select organization</option>${BOONS.orgs.map((org) => `<option value="${org.id}">${org.name}</option>`).join("")}</select></div>
        <div>${formLabel("Activation status", true)}<select name="status" data-field-select="status" class="${orgInput}"><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Onboarding</option></select></div>
        <div>${formLabel("Make")}<input name="vehicle_make" data-field-value="make" placeholder="Honda" class="${orgInput}" /></div>
        <div>${formLabel("Model")}<input name="vehicle_model" data-field-value="model" placeholder="Activa" class="${orgInput}" /></div>
        <div>${formLabel("License plate")}<input name="license_plate" data-field-value="vehicle" placeholder="KA 01 AB 1234" class="${orgInput} uppercase" /></div>
      </div>

      <div data-driver-panel="compensation" class="hidden space-y-4">
        <div class="grid gap-4 sm:grid-cols-3">
          <div>${formLabel("Type", true)}<select name="rate_type" data-field-select="rate_type" data-driver-rate-type class="${orgInput}"><option value="flat">Flat</option><option value="distance">Distance</option></select></div>
          <div>${formLabel("Base price", true)}<input name="base_price" data-field-value="base_price" type="number" min="0" step="0.1" required class="${orgInput}" /></div>
          <div>${formLabel("Tips type")}<select name="tip_type" data-field-select="tip_type" data-driver-tip-type class="${orgInput}"><option value="">Select Tips Type</option><option value="none">No tips</option><option value="fixed">Fixed amount</option><option value="percentage">Percentage</option></select></div>
        </div>
        <div data-driver-distance-fields class="hidden">
          <div class="grid gap-4 sm:grid-cols-3">
            <div>${formLabel("Minimum distance (km)")}<input name="min_distance" data-field-value="min_distance" type="number" min="0" step="0.1" class="${orgInput}" /></div>
            <div>${formLabel("Cost per unit distance")}<input name="cost_per_distance" data-field-value="cost_per_distance" type="number" min="0" step="0.1" class="${orgInput}" /></div>
          </div>
        </div>
        <div data-driver-tip-fields class="hidden">
          <div class="grid gap-4 sm:grid-cols-3">
            <div>${formLabel("Tips", false, "Amount for fixed tips, percentage otherwise.")}<input name="tip" data-field-value="tip" type="number" min="0" step="0.1" class="${orgInput}" /></div>
          </div>
        </div>
      </div>

      ${isEdit ? `<div data-driver-panel="earnings" class="hidden">
        <div class="rounded-xl border border-dashed border-[#E3E6EB] bg-[#F9FAFB] px-5 py-10 text-center">
          <h3 class="text-[15px] font-semibold text-[#202B49]">Earnings</h3>
          <p class="mt-1 text-[12.5px] text-[#8A93A0]">Payout history appears here once trips and deliveries are linked to this driver.</p>
        </div>
      </div>` : ""}
    </div>

    <div class="flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-[#E8EAEE] bg-white px-4 py-3">
      <a href="drivers.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]">Cancel</a>
      <button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">${isEdit ? "Save changes" : "Add Driver"}</button>
    </div>
  </form>`;
}

pages["driver-new.html"] = shell({
  title: "Add driver",
  group: "People & fleet",
  crumb: "Add driver",
  active: "driver-new.html",
  body: `${header("People & fleet", "Add driver", "Add a courier to the fleet with profile, vehicle and compensation details.", `<a href="drivers.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]"><svg class="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m15 18-6-6 6-6"/></svg>Back to list</a>`)}
    ${driverForm({ mode: "create" })}`,
});

pages["driver.html"] = shell({
  title: "Driver",
  group: "People & fleet",
  crumb: "Driver",
  active: "drivers.html",
  detail: "drivers",
  body: `${header("People & fleet", `<span data-driver-title>Driver</span>`, `Driver profile · Edit courier details, vehicle and compensation.`, `
      <a href="drivers.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]"><svg class="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m15 18-6-6 6-6"/></svg>Back</a>
      <button type="button" id="driver-delete" data-delete data-delete-redirect="drivers.html" data-delete-title="Delete this driver?" data-delete-description="This driver will be removed from the fleet. This cannot be undone." class="inline-flex h-10 items-center rounded-xl border border-[#F3D4D4] bg-white px-4 text-[13px] font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700">${icon.trash.replace('class="h-4 w-4"', 'class="mr-1.5 h-4 w-4"')}Delete</button>
    `)}
    ${driverForm({ mode: "edit" })}`,
});

const roleLabel = { SYSTEM_ADMIN: "System admin", ORGANIZATION_ADMIN: "Organization admin", DISPATCHER: "Dispatcher", PARTNER: "Partner" };

pages["users.html"] = shell({
  title: "Users",
  group: "People & fleet",
  crumb: "Users",
  active: "users.html",
  body: `${header("People & fleet", "Users", "People who can sign in to the console.")}
    <div class="mt-5 overflow-hidden rounded-2xl border border-[#E8EAEE] bg-white">
      <div class="flex flex-col gap-3 border-b border-[#EFF1F4] p-4 sm:flex-row sm:items-center sm:justify-between">
        <a href="user-new.html" class="inline-flex h-10 items-center rounded-xl bg-[#F45C1D] px-4 text-[13px] font-medium text-white">${icon.plus}Add users</a>
        <div class="relative w-full sm:max-w-[280px]">${icon.search}<input data-search="#users-table" placeholder="Search" class="h-10 w-full rounded-xl border border-[#E3E6EB] pl-9 text-[13px]" /></div>
      </div>
      <div class="overflow-x-auto"><table id="users-table" class="w-full min-w-[860px] text-left"><thead><tr class="bg-[#FAFBFC]">${["Name", "Email", "Phone", "Role", "Organizations", ""].map((heading) => `<th class="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-[#8A93A0] first:pl-5">${heading}</th>`).join("")}</tr></thead>
      <tbody>${BOONS.users.map((user) => `<tr class="border-t border-[#F2F3F6]"><td class="px-4 py-3 pl-5 text-[13px] font-medium"><a class="hover:text-[#F45C1D]" href="user.html?id=${user.id}">${user.first} ${user.last}</a></td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${user.email}</td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${user.phone}</td><td class="px-4 py-3 text-[13px]">${roleLabel[user.role]}</td><td class="px-4 py-3 text-[13px] text-[#5A6472]">${user.orgs}</td><td class="px-4 py-3 pr-5 text-right"><button data-delete type="button" class="text-[12px] text-rose-600">Remove</button></td></tr>`).join("")}</tbody></table></div>
    </div>`,
});

function userForm({ mode = "create" } = {}) {
  const isEdit = mode === "edit";
  const countries = [
    "India",
    "United States of America",
    "Canada",
    "United Kingdom",
    "Australia",
    "United Arab Emirates",
    "Singapore",
    "Germany",
  ];
  const orgOptions = BOONS.orgs.map((org) => [org.id, org.name]);
  return `
  <form id="user-form" data-mock="${isEdit ? "User updated in this preview" : "User saved in this preview"}" data-next="users.html" class="mt-5 space-y-4" novalidate>
    <div class="rounded-2xl border border-[#E8EAEE] bg-white p-5 sm:p-6">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>${formLabel("First name", true)}<input name="first_name" data-field-value="first" required class="${orgInput}" /></div>
        <div>${formLabel("Last name")}<input name="last_name" data-field-value="last" class="${orgInput}" /></div>
        <div>${formLabel("Email", true)}<input name="email" data-field-value="email" type="email" required placeholder="name@boons.io" class="${orgInput}" /></div>
        <div>${formLabel("Phone number", true)}<input name="phone" data-field-value="phone" required placeholder="98844 01014" class="${orgInput}" /></div>
        <div>${formLabel("User role", true)}<select name="role" data-field-select="role" data-user-role class="${orgInput}"><option value="PARTNER">Partner</option><option value="DISPATCHER">Dispatcher</option><option value="ORGANIZATION_ADMIN">Organization admin</option><option value="SYSTEM_ADMIN">System admin</option></select></div>
        <div>${formLabel("Country")}<select name="country" data-field-select="country" class="${orgInput}"><option value="">Select country</option>${countries.map((country) => `<option value="${country}"${!isEdit && country === "India" ? " selected" : ""}>${country}</option>`).join("")}</select></div>
        <div>
          ${formLabel("Organizations")}
          <p data-user-org-hint class="mb-1.5 text-[11.5px] text-[#8A93A0]">Which organizations this user can access.</p>
          ${multiSelect("organization_ids", "Select organizations", orgOptions)}
        </div>
        <div class="flex flex-col justify-end">${switchRow("Account locked", "", false, "account_locked")}</div>
      </div>
    </div>
    <div class="flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-[#E8EAEE] bg-white px-4 py-3">
      <a href="users.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]">Cancel</a>
      <button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">${isEdit ? "Save changes" : "Add User"}</button>
    </div>
  </form>`;
}

pages["user-new.html"] = shell({
  title: "Add user",
  group: "People & fleet",
  crumb: "Add user",
  active: "user-new.html",
  body: `${header("People & fleet", "Add user", "Invite someone to the console with a role and organization access.", `<a href="users.html" class="inline-flex h-10 items-center rounded-xl border border-[#E3E6EB] bg-white px-4 text-[13px] font-medium text-[#5A6472] hover:bg-[#F5F6F8]"><svg class="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m15 18-6-6 6-6"/></svg>Back to list</a>`)}
    ${userForm({ mode: "create" })}`,
});

pages["user.html"] = shell({
  title: "User",
  group: "People & fleet",
  crumb: "User",
  active: "users.html",
  detail: "users",
  body: `${header("People & fleet", "User", "Console profile, role and organization access.")}
    <form data-mock="User updated in this preview" class="mt-5 grid max-w-3xl gap-4 rounded-2xl border border-[#E8EAEE] bg-white p-6 sm:grid-cols-2">
      <label class="text-[12.5px] font-medium">First name<input data-field-value="first" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3" /></label>
      <label class="text-[12.5px] font-medium">Last name<input data-field-value="last" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3" /></label>
      <label class="text-[12.5px] font-medium">Email<input data-field-value="email" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3" /></label>
      <label class="text-[12.5px] font-medium">Phone<input data-field-value="phone" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3" /></label>
      <label class="text-[12.5px] font-medium">User role<select data-field-select="role" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3"><option value="SYSTEM_ADMIN">System admin</option><option value="ORGANIZATION_ADMIN">Organization admin</option><option value="DISPATCHER">Dispatcher</option><option value="PARTNER">Partner</option></select></label>
      <label class="text-[12.5px] font-medium">Country<select data-field-select="country" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3"><option>India</option><option>United States</option><option>United Kingdom</option><option>Canada</option><option>Australia</option><option>Singapore</option><option>UAE</option><option>Other</option></select></label>
      <label class="text-[12.5px] font-medium sm:col-span-2">Organizations<input data-field-value="orgs" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3" /></label>
      <div class="sm:col-span-2 flex justify-end"><button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">Save</button></div>
    </form>`,
});

pages["settings.html"] = shell({
  title: "Settings",
  group: "Configuration",
  crumb: "Settings",
  active: "settings.html",
  body: `${header("Configuration", "Settings", "Your profile and the role assigned to this sign-in.")}
    <div class="mt-5 grid gap-4 xl:grid-cols-3">
      <form data-mock="Profile updated in this preview" class="rounded-2xl border border-[#E8EAEE] bg-white p-6 xl:col-span-2">
        <h2 class="font-heading text-[16px] font-semibold">Profile</h2>
        <p class="mt-1 text-[12.5px] text-[#8A93A0]">How your name appears across the console.</p>
        <label class="mt-4 block text-[12.5px] font-medium">Full name<input id="settings-name" class="mt-1.5 h-12 w-full rounded-xl border border-[#E3E6EB] px-3 text-[14px]" value="Operations" /></label>
        <div class="mt-4 flex justify-end"><button class="h-10 rounded-xl bg-[#F45C1D] px-5 text-[13px] font-medium text-white" type="submit">Save profile</button></div>
      </form>
      <section class="rounded-2xl border border-[#E8EAEE] bg-white p-6">
        <h2 class="font-heading text-[16px] font-semibold">Access</h2>
        <p class="mt-1 text-[12.5px] text-[#8A93A0]">The role comes from the account. It cannot be changed here.</p>
        <p class="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A93A0]">Console role</p>
        <p data-role-text class="mt-2 rounded-xl bg-[#FFF1E8] px-3 py-2 text-[13px] font-medium text-[#F45C1D]">System admin</p>
      </section>
    </div>`,
});

for (const [name, html] of Object.entries(pages)) {
  writeFileSync(join(root, name), html);
}

console.log(`Wrote ${Object.keys(pages).length} pages`);
