// Core JavaScript for Piazza Italia - POS Restaurante

// ==========================================
// 0. USERS & AUTHENTICATION
// ==========================================
const DEFAULT_USERS = [
    { id: "u_admin", username: "admin", password: "admin123", name: "Administrador", role: "admin" }
];

function safeJSONParse(key, fallback, storage = localStorage) {
    try { const v = storage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { console.warn("Error parsing", key, e); return fallback; }
}
let users = safeJSONParse("pi_users", DEFAULT_USERS);
let currentUser = safeJSONParse("pi_current_user", null, sessionStorage);

// Roles and their accessible sections
const ROLE_ACCESS = {
    admin: ["dashboard", "pos", "raw-materials", "inventory", "tables", "waiters", "purchases", "invoices", "special-orders", "reports", "settings"],
    user: ["pos", "tables", "purchases", "invoices", "special-orders", "reports"]
};

function hasAccess(sectionId) {
    if (!currentUser) return false;
    const allowed = ROLE_ACCESS[currentUser.role] || [];
    return allowed.includes(sectionId);
}

function saveUsers() {
    saveToStorage("pi_users", users);
}

function doLogin(username, password) {
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
    if (!user) return null;
    currentUser = { id: user.id, username: user.username, name: user.name, role: user.role };
    sessionStorage.setItem("pi_current_user", JSON.stringify(currentUser));
    return currentUser;
}

function doLogout() {
    currentUser = null;
    sessionStorage.removeItem("pi_current_user");
}

function updateSidebarUser() {
    const nameEl = document.getElementById("sidebar-user-name");
    const roleEl = document.getElementById("sidebar-user-role");
    if (currentUser) {
        if (nameEl) nameEl.textContent = currentUser.name;
        if (roleEl) roleEl.textContent = currentUser.role === "admin" ? "Administrador" : "Usuario";
    } else {
        if (nameEl) nameEl.textContent = "No autenticado";
        if (roleEl) roleEl.textContent = "";
    }
}

function filterNavByRole() {
    DOM.navItems.forEach(item => {
        const section = item.getAttribute("data-section");
        const allowed = hasAccess(section);
        item.style.display = allowed ? "" : "none";
    });
}

// ==========================================
// 1. INITIAL DATA STATE MANAGEMENT
// ==========================================
const DEFAULT_PRODUCTS = [
    { id: "p1", code: "PIZ-001", name: "Pizza Margherita", category: "Pizzas", price: 180.00, price2: 160.00, price3: 150.00, cost: 60.00, stock: 50, minStock: 5, tax: "15%", recipe: [{ rawMaterialId: "rm2", quantity: 0.2, unit: "kg" }, { rawMaterialId: "rm3", quantity: 0.15, unit: "litro" }] },
    { id: "p2", code: "PIZ-002", name: "Pizza Pepperoni", category: "Pizzas", price: 220.00, price2: 200.00, price3: 180.00, cost: 75.00, stock: 40, minStock: 5, tax: "15%", recipe: [{ rawMaterialId: "rm2", quantity: 0.2, unit: "kg" }, { rawMaterialId: "rm3", quantity: 0.15, unit: "litro" }, { rawMaterialId: "rm4", quantity: 0.1, unit: "kg" }] },
    { id: "p3", code: "PAS-001", name: "Spaghetti Bolognese", category: "Pastas", price: 150.00, price2: 135.00, price3: 120.00, cost: 50.00, stock: 30, minStock: 5, tax: "15%", recipe: [{ rawMaterialId: "rm5", quantity: 0.2, unit: "kg" }, { rawMaterialId: "rm4", quantity: 0.15, unit: "kg" }, { rawMaterialId: "rm3", quantity: 0.1, unit: "litro" }] },
    { id: "p4", code: "PAS-002", name: "Lasagna Clásica", category: "Pastas", price: 190.00, price2: 170.00, price3: 155.00, cost: 65.00, stock: 25, minStock: 3, tax: "15%", recipe: [{ rawMaterialId: "rm5", quantity: 0.15, unit: "kg" }, { rawMaterialId: "rm2", quantity: 0.25, unit: "kg" }, { rawMaterialId: "rm4", quantity: 0.12, unit: "kg" }] },
    { id: "p5", code: "ENS-001", name: "Ensalada César", category: "Entradas", price: 120.00, price2: 110.00, price3: 100.00, cost: 40.00, stock: 35, minStock: 5, tax: "Exento", recipe: [] },
    { id: "p6", code: "BEB-001", name: "Coca Cola 500ml", category: "Bebidas", price: 35.00, price2: 30.00, price3: 28.00, cost: 12.00, stock: 100, minStock: 20, tax: "15%", recipe: [] },
    { id: "p7", code: "BEB-002", name: "Limonada Natural", category: "Bebidas", price: 45.00, price2: 40.00, price3: 35.00, cost: 15.00, stock: 80, minStock: 10, tax: "Exento", recipe: [{ rawMaterialId: "rm3", quantity: 0.05, unit: "litro" }] },
    { id: "p8", code: "POS-001", name: "Tiramisú", category: "Postres", price: 85.00, price2: 75.00, price3: 70.00, cost: 30.00, stock: 20, minStock: 3, tax: "Exento", recipe: [] }
];

const DEFAULT_RAW_MATERIALS = [
    { id: "rm1", code: "RM-001", name: "Harina de Trigo", unit: "kg", cost: 15.00, stock: 100, minStock: 20 },
    { id: "rm2", code: "RM-002", name: "Queso Mozzarella", unit: "kg", cost: 80.00, stock: 30, minStock: 10 },
    { id: "rm3", code: "RM-003", name: "Salsa de Tomate", unit: "litro", cost: 25.00, stock: 40, minStock: 10 },
    { id: "rm4", code: "RM-004", name: "Carne Molida", unit: "kg", cost: 90.00, stock: 25, minStock: 5 },
    { id: "rm5", code: "RM-005", name: "Pasta Seca", unit: "kg", cost: 20.00, stock: 50, minStock: 10 }
];

const DEFAULT_TABLES = [
    { id: "t1", number: 1, capacity: 2, location: "Salón Principal" },
    { id: "t2", number: 2, capacity: 4, location: "Salón Principal" },
    { id: "t3", number: 3, capacity: 4, location: "Salón Principal" },
    { id: "t4", number: 4, capacity: 6, location: "Ventanal" },
    { id: "t5", number: 5, capacity: 8, location: "VIP" }
];

const DEFAULT_WAITERS = [
    { id: "w1", name: "Carlos López", phone: "9988-1122", active: true },
    { id: "w2", name: "María García", phone: "9977-3344", active: true },
    { id: "w3", name: "José Martínez", phone: "9966-5566", active: true }
];

const DEFAULT_ORDERS = [];

let products = safeJSONParse("pi_products", DEFAULT_PRODUCTS);

let rawMaterials = safeJSONParse("pi_raw_materials", DEFAULT_RAW_MATERIALS);

let invoices = safeJSONParse("pi_invoices", []);

let tables = safeJSONParse("pi_tables", DEFAULT_TABLES);

let orders = safeJSONParse("pi_orders", DEFAULT_ORDERS);
// Fix date of stale default orders so they can be archived normally
var needSave = false;
orders.forEach(function(o) {
    if (o.id === "o1") { o.archived = true; needSave = true; }
    if (o.date === "2026-05-24") { o.date = getHNDateString(); needSave = true; }
});
if (needSave) { try { localStorage.setItem("pi_orders", JSON.stringify(orders)); } catch (e) {} }

let waiters = safeJSONParse("pi_waiters", DEFAULT_WAITERS);

let dailyPurchases = safeJSONParse("pi_daily_purchases", []);

let configDefault = {
    companyName: "Piazza Italia",
    nextInvoiceNum: 1,
    nextReceiptNum: 1,
    companyRtn: "07031992001425",
    companyAddress: "Boulevard Morazán, San Pedro Sula",
    companyEmail: "info@piazzaitalia.hn",
    invoiceFooter: "¡Gracias por su preferencia!",
    cai: "AAAA-BBBB-CCCC-DDDD-EEEE-FFFF-GGGG-HHHH",
    rangeStart: "001-001-01-000001",
    rangeEnd: "001-001-01-999999",
    deadline: "31/12/2027"
};
let config = safeJSONParse("pi_config", configDefault);

let dailyClosures = safeJSONParse("pi_closures", []);

let currentOpeningCashData = safeJSONParse("pi_opening_cash", { date: getHNDateString(), amount: 0 });

function getTodayOpeningCash() {
    const today = getHNDateString();
    if (currentOpeningCashData && currentOpeningCashData.date === today) {
        return parseFloat(currentOpeningCashData.amount) || 0;
    }
    return 0;
}

function setTodayOpeningCash(amount) {
    const today = getHNDateString();
    currentOpeningCashData = { date: today, amount: parseFloat(amount) || 0 };
    saveToStorage("pi_opening_cash", currentOpeningCashData);
}

if (typeof normalizeAllTimes === "function") normalizeAllTimes();

let cart = [];
let weeklySalesChart = null;
let categoriesPieChart = null;

// ==========================================
// 2. DOM PROTECTION AND MAP OVERLAYS
// ==========================================
const DOM = {
    navItems: document.querySelectorAll(".nav-item"),
    contentSections: document.querySelectorAll(".content-section"),
    appClock: document.getElementById("app-clock"),
    btnToggleTheme: document.getElementById("btn-toggle-theme"),

    sectionDashboard: document.getElementById("section-dashboard"),
    dashDaySales: document.getElementById("dash-day-sales"),
    dashDayOrders: document.getElementById("dash-day-orders"),
    dashInvValue: document.getElementById("dash-inv-value"),
    dashLowStock: document.getElementById("dash-low-stock"),
    dashLatestInvoices: document.getElementById("dash-latest-invoices"),
    dashLowStockTable: document.getElementById("dash-low-stock-table"),
    btnShowMonthlyStats: document.getElementById("btn-show-monthly-stats"),

    sectionPos: document.getElementById("section-pos"),
    posSearchInput: document.getElementById("pos-search-input"),
    posCategoryFilter: document.getElementById("pos-category-filter"),
    posProductsGrid: document.getElementById("pos-products-grid"),
    posCustomerRtn: document.getElementById("pos-customer-rtn"),
    posCustomerName: document.getElementById("pos-customer-name"),
    posPriceType: document.getElementById("pos-price-type"),
    cartItemsTbody: document.getElementById("cart-items-tbody"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    cartDiscount: document.getElementById("cart-discount"),
    cartIsv: document.getElementById("cart-isv"),
    cartTotal: document.getElementById("cart-total"),
    btnClearCart: document.getElementById("btn-clear-cart"),
    btnCheckout: document.getElementById("btn-checkout"),

    btnAddRaw: document.getElementById("btn-add-raw-material"),
    rawSearchInput: document.getElementById("raw-search-input"),
    rawMaterialsTbody: document.getElementById("raw-materials-tbody"),
    btnAddProduct: document.getElementById("btn-add-product"),
    btnExportExcel: document.getElementById("btn-export-excel"),
    invSearchInput: document.getElementById("inv-search-input"),
    inventoryTableTbody: document.getElementById("inventory-table-tbody"),
    invoicesTableTbody: document.getElementById("invoices-table-tbody"),
    tablesTbody: document.getElementById("tables-tbody"),
    tableSearchInput: document.getElementById("table-search-input"),
    btnAddTable: document.getElementById("btn-add-table"),
    posTableSelect: document.getElementById("pos-table-select"),
    posDinerSelect: document.getElementById("pos-diner-select"),
    posWaiterSelect: document.getElementById("pos-waiter-select"),
    btnSendKitchen: document.getElementById("btn-send-kitchen"),

    waitersTbody: document.getElementById("waiters-table-tbody"),
    waiterSearchInput: document.getElementById("waiter-search-input"),
    btnAddWaiter: document.getElementById("btn-add-waiter"),
    modalWaiter: document.getElementById("modal-waiter"),
    waiterForm: document.getElementById("waiter-form"),
    waiterModalTitle: document.getElementById("waiter-modal-title"),
    waiterId: document.getElementById("waiter-id"),
    waiterName: document.getElementById("waiter-name"),
    waiterPhone: document.getElementById("waiter-phone"),
    btnCloseWaiterModal: document.getElementById("btn-close-waiter-modal"),
    btnCancelWaiterModal: document.getElementById("btn-cancel-waiter-modal"),

    btnAddOrder: document.getElementById("btn-add-order"),
    ordersPending: document.getElementById("orders-pending-container"),
    ordersProduction: document.getElementById("orders-production-container"),
    ordersReady: document.getElementById("orders-ready-container"),
    ordersDelivered: document.getElementById("orders-delivered-container"),

    btnGenerarCierre: document.getElementById("btn-generar-cierre"),
    btnCerrarCierre: document.getElementById("btn-cerrar-cierre"),
    btnCloseCierreModal: document.getElementById("btn-close-cierre-modal"),
    btnPrintCierre: document.getElementById("btn-print-cierre"),
    btnCerrarDia: document.getElementById("btn-cerrar-dia"),
    cierreStatusBar: document.getElementById("cierre-status-bar"),
    modalCierre: document.getElementById("modal-cierre"),
    cierreReportArea: document.getElementById("cierre-report-area"),
    cierreOpeningCash: document.getElementById("cierre-opening-cash"),
    cierreClosingCash: document.getElementById("cierre-closing-cash"),
    modalCierreOpeningCash: document.getElementById("modal-cierre-opening-cash"),
    modalCierreClosingCash: document.getElementById("modal-cierre-closing-cash"),
    cierreLiveExpected: document.getElementById("cierre-live-expected"),
    cierreLiveDiff: document.getElementById("cierre-live-diff"),
    btnExportCierreExcel: document.getElementById("btn-export-cierre-excel"),
    btnExportCierrePdf: document.getElementById("btn-export-cierre-pdf"),
    repDateFrom: document.getElementById("rep-date-from"),
    repDateTo: document.getElementById("rep-date-to"),
    btnGenerarReporteFechas: document.getElementById("btn-generar-reporte-fechas"),
    btnExportReporteExcel: document.getElementById("btn-export-reporte-excel"),
    btnExportReportePdf: document.getElementById("btn-export-reporte-pdf"),
    settingsForm: document.getElementById("settings-form"),
    setCompanyName: document.getElementById("set-company-name"),
    setCompanyRtn: document.getElementById("set-company-rtn"),
    setCompanyAddress: document.getElementById("set-company-address"),
    setCompanyEmail: document.getElementById("set-company-email"),
    setInvoiceFooter: document.getElementById("set-invoice-footer"),
    setCai: document.getElementById("set-cai"),
    setRangeStart: document.getElementById("set-range-start"),
    setRangeEnd: document.getElementById("set-range-end"),
    setDeadline: document.getElementById("set-deadline"),

    modalPayment: document.getElementById("modal-payment"),
    modalProduct: document.getElementById("modal-product"),
    modalRaw: document.getElementById("modal-raw-material"),
    modalOrder: document.getElementById("modal-order"),
    modalTable: document.getElementById("modal-table"),
    modalInvoiceView: document.getElementById("modal-invoice-view"),
    modalMonthlyStats: document.getElementById("modal-monthly-stats"),

    btnClosePayment: document.getElementById("btn-close-payment"),
    btnCancelPayment: document.getElementById("btn-cancel-payment"),
    btnSubmitInvoice: document.getElementById("btn-submit-invoice"),
    btnCloseProductModal: document.getElementById("btn-close-product-modal"),
    btnCancelProductModal: document.getElementById("btn-cancel-product-modal"),
    productForm: document.getElementById("product-form"),
    productModalTitle: document.getElementById("product-modal-title"),
    btnCloseOrderModal: document.getElementById("btn-close-order-modal"),
    btnCancelOrderModal: document.getElementById("btn-cancel-order-modal"),
    orderForm: document.getElementById("order-form"),
    orderModalTitle: document.getElementById("order-modal-title"),
    btnCloseInvoiceView: document.getElementById("btn-close-invoice-view"),
    btnPrintInvoicePdf: document.getElementById("btn-print-invoice-pdf"),
    btnPrintInvoice: document.getElementById("btn-print-invoice"),
    btnPrintCustomerBillPos: document.getElementById("btn-print-customer-bill-pos"),
    btnPrintCustomerBillModal: document.getElementById("btn-print-customer-bill-modal"),
    modalBillView: document.getElementById("modal-bill-view"),
    btnCloseBillView: document.getElementById("btn-close-bill-view"),
    btnCloseBillFooter: document.getElementById("btn-close-bill-footer"),
    btnPrintBill: document.getElementById("btn-print-bill"),
    btnPrintBillPdf: document.getElementById("btn-print-bill-pdf"),
    printBillArea: document.getElementById("print-bill-area"),
    bCompanyName: document.getElementById("b-company-name"),
    bCompanyRtn: document.getElementById("b-company-rtn"),
    bCompanyAddress: document.getElementById("b-company-address"),
    bCompanyEmail: document.getElementById("b-company-email"),
    bBillDate: document.getElementById("b-bill-date"),
    bCustomerName: document.getElementById("b-customer-name"),
    bTableNumber: document.getElementById("b-table-number"),
    bWaiterName: document.getElementById("b-waiter-name"),
    bDinerLabel: document.getElementById("b-diner-label"),
    bBillItems: document.getElementById("b-bill-items"),
    bSubtotal: document.getElementById("b-subtotal"),
    bDiscount: document.getElementById("b-discount"),
    bDiscountRow: document.getElementById("b-discount-row"),
    bExento: document.getElementById("b-exento"),
    bGravado: document.getElementById("b-gravado"),
    bIsv: document.getElementById("b-isv"),
    bTotal: document.getElementById("b-total"),
    bBillFooter: document.getElementById("b-bill-footer"),
    btnCloseMonthlyStats: document.getElementById("btn-close-monthly-stats"),
    btnCloseMonthlyStatsFooter: document.getElementById("btn-close-monthly-stats-footer"),
    monthlyStatsSelect: document.getElementById("monthly-stats-select"),
    monthlyStatTotal: document.getElementById("monthly-stat-total"),
    monthlyStatCount: document.getElementById("monthly-stat-count"),
    monthlyStatExpenses: document.getElementById("monthly-stat-expenses"),
    monthlyStatNet: document.getElementById("monthly-stat-net"),
    btnViewMonthlyDetails: document.getElementById("btn-view-monthly-details"),
    btnDownloadMonthlyExcel: document.getElementById("btn-download-monthly-excel"),
    btnDownloadMonthlyPdf: document.getElementById("btn-download-monthly-pdf"),

    payModalTotalLabel: document.getElementById("pay-modal-total-label"),
    payMethod: document.getElementById("pay-method"),
    paymentCashFields: document.getElementById("payment-cash-fields"),
    payCashReceived: document.getElementById("pay-cash-received"),
    payCashChange: document.getElementById("pay-cash-change"),

    prodId: document.getElementById("prod-id"),
    prodCode: document.getElementById("prod-code"),
    prodName: document.getElementById("prod-name"),
    prodCategory: document.getElementById("prod-category"),
    prodCost: document.getElementById("prod-cost"),
    prodPrice: document.getElementById("prod-price"),
    prodPrice2: document.getElementById("prod-price2"),
    prodPrice3: document.getElementById("prod-price3"),
    prodTax: document.getElementById("prod-tax"),
    prodStock: document.getElementById("prod-stock"),
    prodMinstock: document.getElementById("prod-minstock"),
    recipeList: document.getElementById("recipe-list"),
    recipeRawSelect: document.getElementById("recipe-raw-select"),
    recipeQty: document.getElementById("recipe-qty"),
    btnAddRecipe: document.getElementById("btn-add-recipe-item"),

    rawId: document.getElementById("raw-id"),
    rawCode: document.getElementById("raw-code"),
    rawName: document.getElementById("raw-name"),
    rawUnit: document.getElementById("raw-unit"),
    rawCost: document.getElementById("raw-cost"),
    rawStock: document.getElementById("raw-stock"),
    rawMinstock: document.getElementById("raw-minstock"),
    rawForm: document.getElementById("raw-material-form"),
    rawModalTitle: document.getElementById("raw-modal-title"),
    btnCloseRaw: document.getElementById("btn-close-raw-modal"),
    btnCancelRaw: document.getElementById("btn-cancel-raw-modal"),

    orderId: document.getElementById("order-id"),
    orderCustomer: document.getElementById("order-customer"),
    orderPhone: document.getElementById("order-phone"),
    orderDate: document.getElementById("order-date"),
    orderTime: document.getElementById("order-time"),
    orderDetails: document.getElementById("order-details"),
    orderTotal: document.getElementById("order-total"),
    orderAdvance: document.getElementById("order-advance"),
    orderStatus: document.getElementById("order-status"),

    tableId: document.getElementById("table-id"),
    tableNumber: document.getElementById("table-number"),
    tableCapacity: document.getElementById("table-capacity"),
    tableLocation: document.getElementById("table-location"),
    tableForm: document.getElementById("table-form"),
    tableModalTitle: document.getElementById("table-modal-title"),
    btnCloseTable: document.getElementById("btn-close-table-modal"),
    btnCancelTable: document.getElementById("btn-cancel-table-modal"),

    pTableNumber: document.getElementById("p-table-number"),
    pWaiterName: document.getElementById("p-waiter-name"),

    pCompanyName: document.getElementById("p-company-name"),
    pCompanyRtn: document.getElementById("p-company-rtn"),
    pCompanyAddress: document.getElementById("p-company-address"),
    pCompanyEmail: document.getElementById("p-company-email"),
    pInvoiceFooter: document.getElementById("p-invoice-footer"),
    pInvoiceNum: document.getElementById("p-invoice-num"),
    pInvoiceDate: document.getElementById("p-invoice-date"),
    pCai: document.getElementById("p-cai"),
    pRanges: document.getElementById("p-ranges"),
    pDeadline: document.getElementById("p-deadline"),
    pCustomerName: document.getElementById("p-customer-name"),
    pCustomerRtn: document.getElementById("p-customer-rtn"),
    pInvoiceItems: document.getElementById("p-invoice-items"),
    pSubtotal: document.getElementById("p-subtotal"),
    pDiscount: document.getElementById("p-discount"),
    pExento: document.getElementById("p-exento"),
    pGravado: document.getElementById("p-gravado"),
    pIsv: document.getElementById("p-isv"),
    pTotal: document.getElementById("p-total"),
    pPaymentMethod: document.getElementById("p-payment-method"),
    pCashReceived: document.getElementById("p-cash-received"),
    pCashChange: document.getElementById("p-cash-change"),
    printInvoiceArea: document.getElementById("print-invoice-area"),

    modalLogin: document.getElementById("modal-login"),
    loginForm: document.getElementById("login-form"),
    loginUsername: document.getElementById("login-username"),
    loginPassword: document.getElementById("login-password"),
    loginError: document.getElementById("login-error"),
    btnLogout: document.getElementById("btn-logout"),
    sidebarUserName: document.getElementById("sidebar-user-name"),
    sidebarUserRole: document.getElementById("sidebar-user-role"),

    usersTbody: document.getElementById("users-table-tbody"),
    btnAddUser: document.getElementById("btn-add-user"),
    modalUser: document.getElementById("modal-user"),
    userForm: document.getElementById("user-form"),
    userModalTitle: document.getElementById("user-modal-title"),
    userId: document.getElementById("user-id"),
    userName: document.getElementById("user-name"),
    userUsername: document.getElementById("user-username"),
    userPassword: document.getElementById("user-password"),
    userRole: document.getElementById("user-role"),
    btnCloseUserModal: document.getElementById("btn-close-user-modal"),
    btnCancelUserModal: document.getElementById("btn-cancel-user-modal"),

    // Purchases
    purchasesTbody: document.getElementById("purchases-tbody"),
    purchaseSearchInput: document.getElementById("purchase-search-input"),
    btnAddPurchase: document.getElementById("btn-add-purchase"),
    modalPurchase: document.getElementById("modal-purchase"),
    purchaseForm: document.getElementById("purchase-form"),
    purchaseModalTitle: document.getElementById("purchase-modal-title"),
    purchaseId: document.getElementById("purchase-id"),
    purchaseAmount: document.getElementById("purchase-amount"),
    purchaseDescription: document.getElementById("purchase-description"),
    purchaseDate: document.getElementById("purchase-date"),
    btnClosePurchaseModal: document.getElementById("btn-close-purchase-modal"),
    btnCancelPurchaseModal: document.getElementById("btn-cancel-purchase-modal")
};

function safeCreateIcons() {
    if (typeof lucide !== "undefined" && lucide.createIcons) {
        lucide.createIcons();
    }
}

function saveToStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn("saveToStorage failed for", key, e); }
}

// Enable Firebase sync wrapper (must be after saveToStorage is defined)
if (typeof enableFirebaseSync === "function") enableFirebaseSync();

// Callback for Firebase data loading
window.applyFirebaseDataCallback = function(fbData) {
    if (fbData.users) { users = fbData.users; saveToStorage("pi_users", users); }
    if (fbData.products) { products = fbData.products; saveToStorage("pi_products", products); }
    if (fbData.rawMaterials) { rawMaterials = fbData.rawMaterials; saveToStorage("pi_raw_materials", rawMaterials); }
    if (fbData.invoices) { invoices = fbData.invoices; saveToStorage("pi_invoices", invoices); }
    if (fbData.tables) { tables = fbData.tables; saveToStorage("pi_tables", tables); }
    if (fbData.orders) { 
        orders = fbData.orders; 
        orders.forEach(function(o) {
            if (o.date === "2026-05-24") o.date = getHNDateString();
        });
        saveToStorage("pi_orders", orders); 
    }
    if (fbData.waiters) { waiters = fbData.waiters; saveToStorage("pi_waiters", waiters); }
    if (fbData.config) { config = { ...configDefault, ...fbData.config }; saveToStorage("pi_config", config); }
    if (fbData.closures) { dailyClosures = fbData.closures; saveToStorage("pi_closures", dailyClosures); }
    if (fbData.daily_purchases) { dailyPurchases = fbData.daily_purchases; saveToStorage("pi_daily_purchases", dailyPurchases); }
    if (fbData.opening_cash) {
        currentOpeningCashData = fbData.opening_cash;
        saveToStorage("pi_opening_cash", currentOpeningCashData);
        if (DOM.cierreOpeningCash && currentOpeningCashData.date === getHNDateString()) {
            DOM.cierreOpeningCash.value = currentOpeningCashData.amount || "";
        }
    }
    if (typeof normalizeAllTimes === "function") normalizeAllTimes();
    if (typeof updateCierreLiveArqueoPreview === "function") updateCierreLiveArqueoPreview();
};

// Re-render current section when Firebase data changes remotely
window._onFirebaseUpdate = function(fbData) {
    var active = document.querySelector(".content-section.active");
    if (!active) return;
    var id = active.id.replace("section-", "");
    renderSectionData(id);
    updateDashboardStats();
    initCharts();
};

// ==========================================
// 3. THEME MANAGEMENT (PROTECTED FROM FAILS)
// ==========================================
if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
}
if (DOM.btnToggleTheme) {
    DOM.btnToggleTheme.addEventListener("click", () => {
        document.documentElement.classList.toggle("dark");
        const isDark = document.documentElement.classList.contains("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        if (DOM.sectionDashboard && DOM.sectionDashboard.classList.contains("active")) {
            initCharts();
        }
    });
}

// Sidebar toggle for tablet
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebarOverlay = document.getElementById("sidebar-overlay");
if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
        document.querySelector(".sidebar").classList.toggle("open");
        if (sidebarOverlay) sidebarOverlay.classList.toggle("active");
    });
}
if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", () => {
        document.querySelector(".sidebar").classList.remove("open");
        sidebarOverlay.classList.remove("active");
    });
}

// ==========================================
// 4. CORE ROUTING NAVIGATION HANDLER
// ==========================================
function renderSectionData(targetSectionId) {
    if (targetSectionId === "dashboard") {
        updateDashboardStats();
        initCharts();
    } else if (targetSectionId === "pos") {
        populatePOSCategories();
        renderPOSProducts();
        populateTableSelect();
        populateWaiterSelect();
    } else if (targetSectionId === "waiters") {
        renderWaiters();
    } else if (targetSectionId === "raw-materials") {
        renderRawMaterials();
    } else if (targetSectionId === "inventory") {
        renderInventoryTable();
    } else if (targetSectionId === "tables") {
        renderTables();
    } else if (targetSectionId === "purchases") {
        renderDailyPurchases();
    } else if (targetSectionId === "invoices") {
        renderInvoicesTable();
    } else if (targetSectionId === "special-orders") {
        renderKanbanOrders();
    } else if (targetSectionId === "reports") {
        renderClosureHistory();
        renderTiemposStats();
        if (typeof updateCierreLiveArqueoPreview === "function") updateCierreLiveArqueoPreview();
    } else if (targetSectionId === "settings") {
        loadSettingsFormValues();
        renderUsers();
    }
}

function switchSection(targetSectionId) {
    if (!hasAccess(targetSectionId)) {
        const fallback = currentUser ? ROLE_ACCESS[currentUser.role][0] : "pos";
        targetSectionId = fallback;
    }
    DOM.contentSections.forEach(section => section.classList.remove("active"));
    DOM.navItems.forEach(item => {
        item.classList.remove("active");
        if (item.getAttribute("data-section") === targetSectionId) {
            item.classList.add("active");
        }
    });

    const activeSection = document.getElementById(`section-${targetSectionId}`);
    if (activeSection) activeSection.classList.add("active");

    renderSectionData(targetSectionId);
}

DOM.navItems.forEach(item => {
    item.addEventListener("click", () => {
        switchSection(item.getAttribute("data-section"));
        document.querySelector(".sidebar")?.classList.remove("open");
        document.getElementById("sidebar-overlay")?.classList.remove("active");
    });
});

function updateClock() {
    if (DOM.appClock) {
        const now = new Date();
        DOM.appClock.textContent = now.toLocaleTimeString("es-HN", { hour12: false });
    }
}
setInterval(updateClock, 1000);

function getHNDateString() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function get24HourTime(date = new Date()) {
    return String(date.getHours()).padStart(2, '0') + ':' +
           String(date.getMinutes()).padStart(2, '0') + ':' +
           String(date.getSeconds()).padStart(2, '0');
}

function normalizeTimeStringTo24H(timeStr) {
    if (!timeStr) return "00:00:00";
    let cleanStr = timeStr.toLowerCase().replace(/\s+/g, '').replace(/\./g, '');
    const isPm = cleanStr.includes('pm') || cleanStr.includes('tarde');
    const isAm = cleanStr.includes('am') || cleanStr.includes('mañana');
    cleanStr = cleanStr.replace(/[a-z]/g, '');
    const parts = cleanStr.split(':');
    if (parts.length < 2) return "00:00:00";
    let hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    const seconds = parts[2] ? parseInt(parts[2], 10) : 0;
    if (isNaN(hours) || isNaN(minutes)) return "00:00:00";
    if (isPm && hours < 12) hours += 12;
    if (isAm && hours === 12) hours = 0;
    return String(hours).padStart(2, '0') + ':' +
           String(minutes).padStart(2, '0') + ':' +
           String(seconds).padStart(2, '0');
}

function normalizeAllTimes() {
    let changed = false;
    if (Array.isArray(invoices)) {
        invoices.forEach(inv => {
            if (inv.time) {
                const norm = normalizeTimeStringTo24H(inv.time);
                if (norm !== inv.time) {
                    inv.time = norm;
                    changed = true;
                }
            }
        });
    }
    if (Array.isArray(dailyClosures)) {
        dailyClosures.forEach(c => {
            if (c.closedAt) {
                const norm = normalizeTimeStringTo24H(c.closedAt);
                if (norm !== c.closedAt) {
                    c.closedAt = norm;
                    changed = true;
                }
            }
        });
    }
    if (changed) {
        saveToStorage("pi_invoices", invoices);
        saveToStorage("pi_closures", dailyClosures);
    }
}

function getLastClosure(date) {
    const dayClosures = dailyClosures.filter(c => c.date === date);
    if (dayClosures.length === 0) return null;
    return dayClosures[dayClosures.length - 1];
}

function getInvoicesForClosure(closure) {
    const filtered = invoices.filter(inv => inv.closureId === closure.id);
    if (filtered.length > 0) return filtered;
    
    const dayClosures = dailyClosures.filter(c => c.date === closure.date).sort((a, b) => a.closedAt.localeCompare(b.closedAt));
    const idx = dayClosures.findIndex(c => c.id === closure.id);
    const prevClosure = idx > 0 ? dayClosures[idx - 1] : null;
    return invoices.filter(inv => {
        if (inv.date !== closure.date) return false;
        if (inv.time > closure.closedAt) return false;
        if (prevClosure && inv.time <= prevClosure.closedAt) return false;
        return true;
    });
}

// ==========================================
// 5. DASHBOARD ANALYTICS MODULE
// ==========================================
function updateDashboardStats() {
    const today = getHNDateString();
    const lastClosure = getLastClosure(today);
    const actionsToday = invoices.filter(inv => inv.date === today && !inv.closureId);

    const totalSalesToday = actionsToday.reduce((sum, inv) => sum + inv.total, 0);
    if (DOM.dashDaySales) {
        const suffix = lastClosure ? " (Día Cerrado)" : "";
        DOM.dashDaySales.textContent = `L ${totalSalesToday.toFixed(2)}${suffix}`;
        DOM.dashDaySales.style.fontSize = lastClosure ? "13px" : "";
    }
    if (DOM.dashDayOrders) DOM.dashDayOrders.textContent = actionsToday.length;
    if (typeof window._updateDebugPanel === "function") window._updateDebugPanel();

    const totalInvValue = products.reduce((sum, prod) => sum + (prod.cost * prod.stock), 0);
    if (DOM.dashInvValue) DOM.dashInvValue.textContent = `L ${totalInvValue.toFixed(2)}`;

    const lowStockItems = products.filter(prod => prod.stock <= prod.minStock);
    if (DOM.dashLowStock) DOM.dashLowStock.textContent = lowStockItems.length;

    if (DOM.dashLowStockTable) {
        DOM.dashLowStockTable.innerHTML = "";
        if (lowStockItems.length === 0) {
            DOM.dashLowStockTable.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#888;padding:16px;">No hay productos con stock bajo.</td></tr>';
        } else {
            lowStockItems.slice(0, 8).forEach(p => {
                const tr = document.createElement("tr");
                tr.innerHTML = '<td>' + p.code + '</td><td>' + p.name + '</td><td style="color:var(--color-danger);font-weight:600;">' + p.stock + '</td><td>' + p.minStock + '</td>';
                DOM.dashLowStockTable.appendChild(tr);
            });
        }
    }

    if (DOM.dashLatestInvoices) {
        DOM.dashLatestInvoices.innerHTML = "";
        const elements = invoices.slice(-5).reverse();
        if (elements.length === 0) {
            DOM.dashLatestInvoices.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#888;">No hay ventas registradas hoy.</td></tr>`;
        } else {
            elements.forEach(inv => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${inv.invoiceNumber}</strong></td>
                    <td>${inv.customerName}</td>
                    <td>L ${inv.total.toFixed(2)}</td>
                    <td><button class="btn btn-sm btn-outline view-inv-btn" data-id="${inv.id}"><i data-lucide="eye"></i></button></td>
                `;
                DOM.dashLatestInvoices.appendChild(tr);
            });
            document.querySelectorAll(".view-inv-btn").forEach(btn => {
                btn.addEventListener("click", () => viewInvoiceTicket(btn.getAttribute("data-id")));
            });
        }
    }
}

function renderTiemposStats() {
    const tbody = document.getElementById("tiempos-table-body");
    const summary = document.getElementById("tiempos-stats-summary");
    if (!tbody) return;
    const rows = [];
    orders.forEach(o => {
        if (!o.startedAt || !o.completedAt) return;
        const items = o.items || [];
        const label = o.type === "table" ? `Mesa ${o.tableNumber}` : o.customer;
        const start = new Date(o.startedAt).toLocaleTimeString("es-HN", { hour: "2-digit", minute: "2-digit" });
        const end = new Date(o.completedAt).toLocaleTimeString("es-HN", { hour: "2-digit", minute: "2-digit" });
        const mins = o.elapsedMinutes || 0;
        items.forEach(item => {
            rows.push({ orderId: o.id, label, product: item.name, start, end, mins });
        });
    });
    if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:20px;">Sin datos — marque pedidos como listo para registrar tiempos.</td></tr>';
        if (summary) summary.innerHTML = "";
        return;
    }
    tbody.innerHTML = rows.map(r => `<tr><td>${r.orderId}</td><td>${r.label}</td><td>${r.product}</td><td>${r.start}</td><td>${r.end}</td><td style="font-weight:600;">${r.mins}</td></tr>`).join("");
    const mins = rows.map(r => r.mins);
    const avg = (mins.reduce((a, b) => a + b, 0) / mins.length).toFixed(1);
    const fastest = Math.min(...mins);
    const slowest = Math.max(...mins);
    if (summary) {
        summary.innerHTML = `
            <div class="stat-card" style="flex:1;padding:12px;min-width:120px;"><div class="stat-info"><h3>Promedio</h3><p style="font-size:18px;">${avg} min</p></div></div>
            <div class="stat-card" style="flex:1;padding:12px;min-width:120px;"><div class="stat-info"><h3>Más Rápido</h3><p style="font-size:18px;color:var(--color-success);">${fastest} min</p></div></div>
            <div class="stat-card" style="flex:1;padding:12px;min-width:120px;"><div class="stat-info"><h3>Más Lento</h3><p style="font-size:18px;color:var(--color-danger);">${slowest} min</p></div></div>
            <div class="stat-card" style="flex:1;padding:12px;min-width:120px;"><div class="stat-info"><h3>Total Registros</h3><p style="font-size:18px;">${rows.length}</p></div></div>
        `;
    }
}

document.getElementById("btn-export-tiempos")?.addEventListener("click", () => {
    const rows = [];
    orders.forEach(o => {
        if (!o.startedAt || !o.completedAt) return;
        const items = o.items || [];
        const label = o.type === "table" ? `Mesa ${o.tableNumber}` : o.customer;
        const start = new Date(o.startedAt).toLocaleString("es-HN");
        const end = new Date(o.completedAt).toLocaleString("es-HN");
        const mins = o.elapsedMinutes || 0;
        items.forEach(item => {
            rows.push([o.id, label, item.name, item.quantity, start, end, mins]);
        });
    });
    if (rows.length === 0) { alert("No hay datos de tiempos para exportar."); return; }
    const csv = ["Pedido,Mesa/Cliente,Producto,Cant,Inicio,Listo,Minutos", ...rows.map(r => r.map(v => `"${v}"`).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob);
    link.download = `tiempos_preparacion_${getHNDateString()}.csv`;
    link.click(); URL.revokeObjectURL(link.href);
});

document.getElementById("btn-export-invoices-excel")?.addEventListener("click", () => {
    if (invoices.length === 0) { alert("No hay facturas para exportar."); return; }
    const headers = ["Factura", "Fecha", "Hora", "Cliente", "Mesa", "Mesero", "RTN", "Subtotal", "Descuento", "ISV", "Total", "Método Pago", "Tipo", "Estado"];
    const rows = invoices.map(inv => [
        inv.invoiceNumber || "", inv.date || "", inv.time || "", inv.customerName || "",
        inv.tableNumber ? `Mesa ${inv.tableNumber}` : "", inv.waiterName || "", inv.customerRtn || "",
        (inv.subtotal || 0).toFixed(2), (inv.discount || 0).toFixed(2), (inv.totalIsv || 0).toFixed(2),
        inv.total.toFixed(2), inv.paymentMethod || "", inv.type || "", inv.status || ""
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${v}"`).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob);
    link.download = `facturas_${getHNDateString()}.csv`;
    link.click(); URL.revokeObjectURL(link.href);
});

function formatCashDifferenceInfo(cashDifference) {
    if (cashDifference === null || cashDifference === undefined || isNaN(cashDifference)) {
        return { status: "pending", label: "—", shortLabel: "—", color: "var(--text-muted)", rowTitle: "Diferencia" };
    }
    if (Math.abs(cashDifference) < 0.005) {
        return { status: "balanced", label: "L 0.00 (Cuadrado ✓)", shortLabel: "L 0.00 (Cuadrado)", color: "#16a34a", rowTitle: "Faltante / Sobrante (Cuadrado)" };
    }
    if (cashDifference > 0) {
        const amt = cashDifference.toFixed(2);
        return { status: "surplus", label: `+L ${amt} (Sobrante)`, shortLabel: `+L ${amt} (Sobrante)`, color: "#2563eb", rowTitle: "SOBRANTE EN CAJA" };
    }
    const amt = Math.abs(cashDifference).toFixed(2);
    return { status: "shortage", label: `-L ${amt} (Faltante)`, shortLabel: `-L ${amt} (Faltante)`, color: "#dc2626", rowTitle: "FALTANTE EN CAJA" };
}

function generateCierreData(invoiceList, customPurchases = null, dateRange = null, cashData = null) {
    let purchasesToUse = [];
    if (customPurchases && Array.isArray(customPurchases)) {
        purchasesToUse = customPurchases;
    } else if (dateRange && dateRange.from && dateRange.to) {
        purchasesToUse = dailyPurchases.filter(function(p) {
            return !p.deleted && p.date >= dateRange.from && p.date <= dateRange.to;
        });
    } else {
        var today = getHNDateString();
        purchasesToUse = dailyPurchases.filter(function(p) { return p.date === today && !p.deleted && !p.archived; });
    }
    var totalPurchases = purchasesToUse.reduce(function(s, p) { return s + (parseFloat(p.amount) || 0); }, 0);
    
    const cashTotal = invoiceList.filter(i => i.paymentMethod === "Efectivo").reduce((s, inv) => s + inv.total, 0);
    
    // Arqueo de efectivo (Apertura y Cierre)
    let openingCash = null;
    let closingCash = null;
    let expectedCash = null;
    let cashDifference = null;
    
    if (cashData) {
        if (cashData.openingCash !== undefined && cashData.openingCash !== null && cashData.openingCash !== "") {
            openingCash = parseFloat(cashData.openingCash) || 0;
        }
        if (cashData.closingCash !== undefined && cashData.closingCash !== null && cashData.closingCash !== "") {
            closingCash = parseFloat(cashData.closingCash) || 0;
        }
        if (closingCash !== null && openingCash === null) {
            openingCash = 0;
        }
        if (openingCash !== null) {
            expectedCash = openingCash + cashTotal - totalPurchases;
            if (closingCash !== null) {
                cashDifference = closingCash - expectedCash;
            }
        }
    }

    return {
        count: invoiceList.length,
        totalSales: invoiceList.reduce((s, inv) => s + inv.total, 0),
        subtotal: invoiceList.reduce((s, inv) => s + inv.subtotal, 0),
        totalDiscount: invoiceList.reduce((s, inv) => s + (inv.discount || 0), 0),
        totalExento: invoiceList.reduce((s, inv) => s + (inv.exento || 0), 0),
        totalGravado15: invoiceList.reduce((s, inv) => s + (inv.gravado15 || 0), 0),
        totalGravado18: invoiceList.reduce((s, inv) => s + (inv.gravado18 || 0), 0),
        totalIsv: invoiceList.reduce((s, inv) => s + (inv.totalIsv || 0), 0),
        totalItems: invoiceList.reduce((s, inv) => s + (inv.items ? inv.items.reduce((a, i) => a + i.quantity, 0) : 0), 0),
        cashTotal: cashTotal,
        cashCount: invoiceList.filter(i => i.paymentMethod === "Efectivo").length,
        cardTotal: invoiceList.filter(i => i.paymentMethod === "Tarjeta").reduce((s, inv) => s + inv.total, 0),
        cardCount: invoiceList.filter(i => i.paymentMethod === "Tarjeta").length,
        transferTotal: invoiceList.filter(i => i.paymentMethod === "Transferencia").reduce((s, inv) => s + inv.total, 0),
        transferCount: invoiceList.filter(i => i.paymentMethod === "Transferencia").length,
        tableSales: {},
        totalPurchases: totalPurchases,
        purchasesCount: purchasesToUse.length,
        purchases: purchasesToUse,
        openingCash: openingCash,
        closingCash: closingCash,
        expectedCash: expectedCash,
        cashDifference: cashDifference
    };
}

function generateCierreHTML(invoiceList, d, options = {}) {
    if (!d) d = generateCierreData(invoiceList);
    const { count, totalSales, subtotal, totalDiscount, totalExento, totalGravado15, totalGravado18, totalIsv, totalItems,
        cashTotal, cashCount, cardTotal, cardCount, transferTotal, transferCount, totalPurchases, purchasesCount, purchases,
        openingCash, closingCash, expectedCash, cashDifference } = d;
    if (count === 0 && (!purchases || purchases.length === 0)) return "<p style='text-align:center;color:#888;'>No hay datos para mostrar.</p>";

    const tableSales = {};
    invoiceList.forEach(inv => {
        if (inv.tableNumber) {
            if (!tableSales[inv.tableNumber]) tableSales[inv.tableNumber] = 0;
            tableSales[inv.tableNumber] += inv.total;
        }
    });

    const now = new Date();
    const dateStr = now.toLocaleDateString("es-HN", { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString("es-HN", { hour12: false });

    let reportTitle = options.title || (d && d.number ? `CIERRE DE CAJA #${d.number} — DÍA CERRADO` : 'CIERRE DE CAJA — REPORTE PRELIMINAR');

    const hasArqueo = (openingCash !== null && openingCash !== undefined) || (closingCash !== null && closingCash !== undefined);

    return `
<div style="text-align:center;margin-bottom:10px;border-bottom:2px solid #000;padding-bottom:8px;">
    <h2 style="margin:0;font-size:16px;font-weight:bold;">${config.companyName.toUpperCase()}</h2>
    <p style="margin:2px 0;font-size:11px;">RTN: ${config.companyRtn}</p>
    <p style="margin:2px 0;font-size:11px;">${config.companyAddress}</p>
    <hr style="border-top:1px dashed #000;">
    <h3 style="margin:4px 0;font-size:14px;">${reportTitle}</h3>
    <p style="margin:2px 0;font-size:11px;">Fecha emisión: ${dateStr} - ${timeStr}</p>
</div>

${hasArqueo ? `
<div style="margin-bottom:10px;background:#f8fafc;padding:8px;border:1px solid #000;border-radius:4px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;text-align:center;font-weight:bold;">ARQUEO Y CONTROL DE EFECTIVO</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        <tr><td>(+) Fondo de Apertura</td><td style="text-align:right;font-weight:bold;">L ${(parseFloat(openingCash) || 0).toFixed(2)}</td></tr>
        <tr><td>(+) Ventas en Efectivo</td><td style="text-align:right;font-weight:bold;color:#16a34a;">+L ${cashTotal.toFixed(2)}</td></tr>
        <tr><td>(-) Gastos del Período en Efectivo</td><td style="text-align:right;font-weight:bold;color:#dc2626;">-L ${(totalPurchases || 0).toFixed(2)}</td></tr>
        <tr style="border-top:1px dashed #000;font-weight:bold;"><td>(=) Efectivo Esperado en Caja</td><td style="text-align:right;font-size:13px;">L ${(expectedCash !== null ? expectedCash : ((parseFloat(openingCash) || 0) + cashTotal - (totalPurchases || 0))).toFixed(2)}</td></tr>
        ${closingCash !== null && closingCash !== undefined ? (() => {
            const diffInfo = formatCashDifferenceInfo(cashDifference || 0);
            return `
        <tr><td>Efectivo Real al Cierre (Conteo)</td><td style="text-align:right;font-weight:bold;font-size:13px;">L ${(parseFloat(closingCash) || 0).toFixed(2)}</td></tr>
        <tr style="border-top:1px solid #000;font-weight:bold;font-size:13px;">
            <td>${diffInfo.rowTitle}</td>
            <td style="text-align:right;color:${diffInfo.color};">
                ${diffInfo.label}
            </td>
        </tr>`;
        })() : `
        <tr style="border-top:1px dashed #ccc;font-style:italic;color:#666;">
            <td>Faltante / Sobrante</td>
            <td style="text-align:right;">Pendiente de conteo al cierre</td>
        </tr>
        `}
    </table>
</div>
` : ''}

<div style="margin-bottom:10px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">RESUMEN DE VENTAS</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        <tr><td>Total Facturado</td><td style="text-align:right;font-weight:bold;">L ${totalSales.toFixed(2)}</td></tr>
        <tr><td>Total Transacciones</td><td style="text-align:right;">${count}</td></tr>
        <tr><td>Total Items Vendidos</td><td style="text-align:right;">${totalItems}</td></tr>
        <tr><td>Ticket Promedio</td><td style="text-align:right;">L ${count > 0 ? (totalSales / count).toFixed(2) : '0.00'}</td></tr>
        <tr><td>Subtotal</td><td style="text-align:right;">L ${subtotal.toFixed(2)}</td></tr>
        <tr><td>Descuentos Aplicados</td><td style="text-align:right;">L ${totalDiscount.toFixed(2)}</td></tr>
    </table>
</div>

<div style="margin-bottom:10px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">DESGLOSE POR MÉTODO DE PAGO</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        <tr><td>Efectivo</td><td style="text-align:right;">${cashCount} trans.</td><td style="text-align:right;font-weight:bold;">L ${cashTotal.toFixed(2)}</td></tr>
        <tr><td>Tarjeta</td><td style="text-align:right;">${cardCount} trans.</td><td style="text-align:right;font-weight:bold;">L ${cardTotal.toFixed(2)}</td></tr>
        <tr><td>Transferencia</td><td style="text-align:right;">${transferCount} trans.</td><td style="text-align:right;font-weight:bold;">L ${transferTotal.toFixed(2)}</td></tr>
        <tr style="border-top:1px solid #000;font-weight:bold;"><td>TOTAL</td><td style="text-align:right;">${count} trans.</td><td style="text-align:right;">L ${totalSales.toFixed(2)}</td></tr>
    </table>
</div>

<div style="margin-bottom:10px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">DESGLOSE DE IMPUESTOS (ISV)</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        <tr><td>Ventas Exentas</td><td style="text-align:right;">L ${totalExento.toFixed(2)}</td></tr>
        <tr><td>Ventas Gravadas 15%</td><td style="text-align:right;">L ${totalGravado15.toFixed(2)}</td></tr>
        <tr><td>Ventas Gravadas 18%</td><td style="text-align:right;">L ${totalGravado18.toFixed(2)}</td></tr>
        <tr><td>ISV 15% (15%)</td><td style="text-align:right;">L ${(totalGravado15 * 0.15).toFixed(2)}</td></tr>
        <tr><td>ISV 18% (18%)</td><td style="text-align:right;">L ${(totalGravado18 * 0.18).toFixed(2)}</td></tr>
        <tr style="border-top:1px solid #000;font-weight:bold;"><td>Total ISV</td><td style="text-align:right;">L ${totalIsv.toFixed(2)}</td></tr>
    </table>
</div>

${purchases && purchases.length > 0 ? `
<div style="margin-bottom:10px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">COMPRAS Y GASTOS DEL PERÍODO (${purchases.length})</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        ${purchases.map(function(p) { return '<tr><td style="padding:2px 0;">' + p.date + '</td><td>' + p.description + '</td><td style="text-align:right;font-weight:bold;color:#dc2626;">-L ' + parseFloat(p.amount).toFixed(2) + '</td></tr>'; }).join('')}
        <tr style="border-top:1px solid #000;font-weight:bold;"><td colspan="2">TOTAL GASTOS / COMPRAS</td><td style="text-align:right;color:#dc2626;">-L ${(totalPurchases || 0).toFixed(2)}</td></tr>
        <tr style="font-weight:bold;color:#16a34a;"><td colspan="2">BALANCE NETO (Ventas - Gastos)</td><td style="text-align:right;">L ${(totalSales - (totalPurchases || 0)).toFixed(2)}</td></tr>
    </table>
</div>
` : ''}

${Object.keys(tableSales).length > 0 ? `
<div style="margin-bottom:10px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">VENTAS POR MESA</h4>
    <table style="width:100%;font-size:12px;border-collapse:collapse;">
        ${Object.entries(tableSales).sort((a, b) => a[0] - b[0]).map(([num, total]) => `<tr><td>Mesa ${num}</td><td style="text-align:right;">L ${total.toFixed(2)}</td></tr>`).join('')}
    </table>
</div>
` : ''}

<div style="margin-bottom:6px;">
    <h4 style="margin:0 0 4px 0;font-size:13px;border-bottom:1px solid #000;padding-bottom:2px;">ÚLTIMAS TRANSACCIONES</h4>
    <table style="width:100%;font-size:10px;border-collapse:collapse;">
        <tr style="border-bottom:1px solid #ccc;"><th style="text-align:left;">Factura</th><th style="text-align:left;">Cliente</th>${Object.keys(tableSales).length > 0 ? '<th style="text-align:left;">Mesa</th>' : ''}<th style="text-align:right;">Total</th><th style="text-align:right;">Pago</th></tr>
        ${invoiceList.slice(-10).reverse().map(inv => `<tr><td>${inv.invoiceNumber}</td><td>${inv.customerName}</td>${Object.keys(tableSales).length > 0 ? `<td>${inv.tableNumber ? 'M' + inv.tableNumber : '-'}</td>` : ''}<td style="text-align:right;">L ${inv.total.toFixed(2)}</td><td style="text-align:right;">${inv.paymentMethod}</td></tr>`).join('')}
    </table>
</div>

<hr style="border-top:1px dashed #000;">
<div style="text-align:center;font-size:11px;margin-top:8px;">
    <p style="margin:2px 0;">Reporte generado automáticamente por el sistema POS</p>
    <p style="margin:2px 0;">Piazza Italia - Restaurante</p>
    <div style="margin-top:15px;display:flex;justify-content:space-around;">
        <div style="text-align:center;">
            <p>_________________________</p>
            <p style="font-size:10px;">Firma del Cajero</p>
        </div>
        <div style="text-align:center;">
            <p>_________________________</p>
            <p style="font-size:10px;">Firma del Supervisor</p>
        </div>
    </div>
</div>
    `;
}

// Variable para almacenar el último reporte generado para exportación en Excel o PDF
window._lastGeneratedReport = null;

function exportReportToExcel(reportData, filename) {
    if (!reportData || !reportData.data) {
        alert("No hay datos de reporte disponibles para exportar.");
        return;
    }
    const { title, data, invoices: invList, purchases: purList } = reportData;
    const lines = [];
    lines.push(`"${config.companyName.toUpperCase()}"`);
    lines.push(`"RTN: ${config.companyRtn}"`);
    lines.push(`"${title || 'REPORTE'}"`);
    lines.push(`"Fecha de emisión: ${new Date().toLocaleString('es-HN')}"`);
    lines.push("");

    // Arqueo de efectivo si aplica
    if (data.openingCash !== null || data.closingCash !== null) {
        const diffInfo = formatCashDifferenceInfo(data.cashDifference);
        lines.push('"ARQUEO Y CONTROL DE EFECTIVO",""');
        lines.push(`"Fondo de Apertura","L ${(parseFloat(data.openingCash) || 0).toFixed(2)}"`);
        lines.push(`"Ventas en Efectivo","L ${data.cashTotal.toFixed(2)}"`);
        lines.push(`"Gastos del Período en Efectivo","L ${data.totalPurchases.toFixed(2)}"`);
        lines.push(`"Efectivo Esperado en Caja","L ${(data.expectedCash !== null ? data.expectedCash : 0).toFixed(2)}"`);
        lines.push(`"Efectivo Real al Cierre (Conteo)","L ${(parseFloat(data.closingCash) || 0).toFixed(2)}"`);
        lines.push(`"${diffInfo.rowTitle}","${diffInfo.label}"`);
        lines.push("");
    }

    // Resumen General
    lines.push('"RESUMEN DE VENTAS",""');
    lines.push(`"Total Facturado","L ${data.totalSales.toFixed(2)}"`);
    lines.push(`"Total Transacciones","${data.count}"`);
    lines.push(`"Total Items Vendidos","${data.totalItems}"`);
    lines.push(`"Subtotal","L ${data.subtotal.toFixed(2)}"`);
    lines.push(`"Descuentos Aplicados","L ${data.totalDiscount.toFixed(2)}"`);
    lines.push(`"Total ISV","L ${data.totalIsv.toFixed(2)}"`);
    lines.push(`"TOTAL GASTOS DEL PERÍODO","L ${data.totalPurchases.toFixed(2)}"`);
    lines.push(`"BALANCE NETO (Ventas - Gastos)","L ${(data.totalSales - data.totalPurchases).toFixed(2)}"`);
    lines.push("");

    // Métodos de pago
    lines.push('"MÉTODO DE PAGO","Transacciones","Monto"');
    lines.push(`"Efectivo","${data.cashCount}","L ${data.cashTotal.toFixed(2)}"`);
    lines.push(`"Tarjeta","${data.cardCount}","L ${data.cardTotal.toFixed(2)}"`);
    lines.push(`"Transferencia","${data.transferCount}","L ${data.transferTotal.toFixed(2)}"`);
    lines.push("");

    // Gastos / Compras del período
    lines.push(`"DETALLE DE GASTOS Y COMPRAS DEL PERÍODO (${purList ? purList.length : 0})","","",""`);
    lines.push('"Fecha","Descripción","Registrado Por","Monto (L)"');
    if (purList && purList.length > 0) {
        purList.forEach(p => {
            lines.push(`"${p.date}","${(p.description || '').replace(/"/g, '""')}","${p.createdBy || '-'}","${parseFloat(p.amount).toFixed(2)}"`);
        });
        lines.push(`"","TOTAL COMPRAS:","","${data.totalPurchases.toFixed(2)}"`);
    } else {
        lines.push('"Sin gastos registrados en el período","","","0.00"');
    }
    lines.push("");

    // Facturas del período
    lines.push(`"DETALLE DE FACTURAS (${invList ? invList.length : 0})","","","","","","","",""`);
    lines.push('"N° Factura","Fecha","Hora","Cliente","RTN","Mesa","Mesero","Método de Pago","Total (L)"');
    if (invList && invList.length > 0) {
        invList.forEach(inv => {
            lines.push(`"${inv.invoiceNumber}","${inv.date}","${inv.time || ''}","${(inv.customerName || '').replace(/"/g, '""')}","${inv.customerRtn || ''}","${inv.tableNumber ? 'Mesa ' + inv.tableNumber : ''}","${inv.waiterName || ''}","${inv.paymentMethod}","${inv.total.toFixed(2)}"`);
        });
    }

    const csv = lines.join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename || `reporte_${getHNDateString()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
}

function exportHtmlToPdf(htmlContent, filename) {
    if (typeof html2pdf === "undefined") {
        alert("La librería PDF no está disponible.");
        return;
    }
    const container = document.createElement("div");
    container.innerHTML = htmlContent;
    container.style.width = "180mm";
    container.style.margin = "0 auto";
    container.style.padding = "8mm";
    container.style.color = "#000";
    container.style.background = "#fff";
    container.style.fontFamily = "'Courier New', monospace";
    container.style.fontSize = "12px";
    document.body.appendChild(container);
    
    html2pdf().set({
        margin: 5,
        filename: filename || `reporte_${getHNDateString()}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(container).save().then(() => {
        if (container.parentNode) container.parentNode.removeChild(container);
    }).catch(err => {
        console.error("Error al exportar PDF:", err);
        if (container.parentNode) container.parentNode.removeChild(container);
    });
}

function updateCierreStatusBar(today) {
    const bar = DOM.cierreStatusBar;
    if (!bar) return;
    const lastClosure = getLastClosure(today);
    if (lastClosure) {
        bar.innerHTML = `<span style="color:#16a34a;">✓ Último cierre a las ${lastClosure.closedAt}</span>`;
        bar.style.background = "#dcfce7";
        bar.style.border = "1px solid #16a34a";
    } else {
        bar.innerHTML = `<span style="color:#d97706;">◷ Día en curso — aún no cerrado</span>`;
        bar.style.background = "#fef3c7";
        bar.style.border = "1px solid #d97706";
    }
}

window._isShowingPreliminaryCierre = false;

function getCierreInputValues() {
    const opening = DOM.cierreOpeningCash && DOM.cierreOpeningCash.value !== ""
        ? (parseFloat(DOM.cierreOpeningCash.value) || 0)
        : getTodayOpeningCash();
    const closing = DOM.cierreClosingCash && DOM.cierreClosingCash.value !== ""
        ? (parseFloat(DOM.cierreClosingCash.value) || 0)
        : null;
    return { opening, closing };
}

function updateCierreLiveArqueoPreview() {
    if (!DOM.cierreLiveExpected && !DOM.cierreLiveDiff) return;
    const today = getHNDateString();
    const todayCashTotal = invoices
        .filter(inv => inv.date === today && !inv.closureId && inv.paymentMethod === "Efectivo")
        .reduce((s, inv) => s + inv.total, 0);
    const todayPurchasesTotal = dailyPurchases
        .filter(p => p.date === today && !p.archived && !p.deleted)
        .reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    const { opening, closing } = getCierreInputValues();
    const expected = opening + todayCashTotal - todayPurchasesTotal;

    if (DOM.cierreLiveExpected) DOM.cierreLiveExpected.textContent = "L " + expected.toFixed(2);
    if (DOM.cierreLiveDiff) {
        if (closing === null) {
            DOM.cierreLiveDiff.textContent = "Ingrese efectivo al cierre";
            DOM.cierreLiveDiff.style.color = "var(--text-muted)";
        } else {
            const diffInfo = formatCashDifferenceInfo(closing - expected);
            DOM.cierreLiveDiff.textContent = diffInfo.label;
            DOM.cierreLiveDiff.style.color = diffInfo.color;
        }
    }
}

function renderPreliminaryCierreInline() {
    const today = getHNDateString();
    const todayInvoices = invoices.filter(inv => inv.date === today && !inv.closureId);
    const activePurchases = dailyPurchases.filter(function(p) { return p.date === today && !p.archived && !p.deleted; });
    if (todayInvoices.length === 0 && activePurchases.length === 0) return false;

    const { opening, closing } = getCierreInputValues();
    if (opening > 0) setTodayOpeningCash(opening);

    const d = generateCierreData(todayInvoices, activePurchases, null, { openingCash: opening, closingCash: closing });
    const html = generateCierreHTML(todayInvoices, d);

    window._isShowingPreliminaryCierre = true;
    window._lastGeneratedReport = {
        title: "CIERRE DE CAJA — REPORTE PRELIMINAR",
        data: d,
        invoices: todayInvoices,
        purchases: activePurchases,
        html: html
    };

    const inlineArea = document.getElementById("reporte-inline-area");
    const inlineContent = document.getElementById("reporte-inline-content");
    const inlineTitle = document.getElementById("reporte-inline-title");
    const inlineActions = document.getElementById("reporte-inline-actions");
    if (inlineArea) inlineArea.style.display = "block";
    if (inlineTitle) inlineTitle.textContent = "CIERRE DE CAJA - REPORTE X";
    if (inlineContent) inlineContent.innerHTML = html;
    updateCierreStatusBar(today);
    if (inlineActions) {
        inlineActions.innerHTML = '<button id="btn-cerrar-dia-desde-inline" class="btn btn-danger" style="font-size:14px;padding:10px 24px;"><i data-lucide="lock"></i> Cerrar Día</button>';
        document.getElementById("btn-cerrar-dia-desde-inline")?.addEventListener("click", cerrarDiaHandler);
    }
    if (DOM.cierreReportArea) DOM.cierreReportArea.innerHTML = html;

    if (DOM.modalCierreOpeningCash) DOM.modalCierreOpeningCash.value = opening > 0 ? opening : "";
    if (DOM.modalCierreClosingCash) DOM.modalCierreClosingCash.value = closing !== null ? closing : "";
    updateCierreLiveArqueoPreview();
    safeCreateIcons();
    return true;
}

// Inicializar campos de apertura y cierre de caja al cargar
if (DOM.cierreOpeningCash) {
    const savedOp = getTodayOpeningCash();
    if (savedOp > 0) DOM.cierreOpeningCash.value = savedOp;
    DOM.cierreOpeningCash.addEventListener("input", (e) => {
        setTodayOpeningCash(e.target.value);
        if (DOM.modalCierreOpeningCash) DOM.modalCierreOpeningCash.value = e.target.value;
        updateCierreLiveArqueoPreview();
        if (window._isShowingPreliminaryCierre) renderPreliminaryCierreInline();
    });
}
if (DOM.cierreClosingCash) {
    DOM.cierreClosingCash.addEventListener("input", (e) => {
        if (DOM.modalCierreClosingCash) DOM.modalCierreClosingCash.value = e.target.value;
        updateCierreLiveArqueoPreview();
        if (window._isShowingPreliminaryCierre) renderPreliminaryCierreInline();
    });
}
updateCierreLiveArqueoPreview();

if (DOM.btnGenerarCierre) {
    DOM.btnGenerarCierre.addEventListener("click", () => {
        if (!renderPreliminaryCierreInline()) {
            alert("No hay ventas ni compras activas hoy.");
        }
    });
}

// Recalcular en tiempo real si se ajusta apertura o cierre en el modal
function recalculateModalCierreLive() {
    const today = getHNDateString();
    const todayInvoices = invoices.filter(inv => inv.date === today && !inv.closureId);
    var activePurchases = dailyPurchases.filter(function(p) { return p.date === today && !p.archived && !p.deleted; });
    const op = DOM.modalCierreOpeningCash && DOM.modalCierreOpeningCash.value !== "" ? parseFloat(DOM.modalCierreOpeningCash.value) : getTodayOpeningCash();
    const cl = DOM.modalCierreClosingCash && DOM.modalCierreClosingCash.value !== "" ? parseFloat(DOM.modalCierreClosingCash.value) : null;
    
    if (DOM.cierreOpeningCash) DOM.cierreOpeningCash.value = op > 0 ? op : "";
    if (DOM.cierreClosingCash) DOM.cierreClosingCash.value = cl !== null ? cl : "";
    if (op > 0) setTodayOpeningCash(op);
    updateCierreLiveArqueoPreview();

    const d = generateCierreData(todayInvoices, activePurchases, null, { openingCash: op, closingCash: cl });
    const html = generateCierreHTML(todayInvoices, d);
    if (DOM.cierreReportArea) DOM.cierreReportArea.innerHTML = html;
    if (window._isShowingPreliminaryCierre) {
        const inlineContent = document.getElementById("reporte-inline-content");
        if (inlineContent) inlineContent.innerHTML = html;
    }
    window._lastGeneratedReport = {
        title: "CIERRE DE CAJA — REPORTE PRELIMINAR",
        data: d,
        invoices: todayInvoices,
        purchases: activePurchases,
        html: html
    };
}

if (DOM.modalCierreOpeningCash) DOM.modalCierreOpeningCash.addEventListener("input", recalculateModalCierreLive);
if (DOM.modalCierreClosingCash) DOM.modalCierreClosingCash.addEventListener("input", recalculateModalCierreLive);

if (DOM.btnCloseCierreModal) DOM.btnCloseCierreModal.addEventListener("click", () => DOM.modalCierre.classList.remove("active"));
if (DOM.btnCerrarCierre) DOM.btnCerrarCierre.addEventListener("click", () => DOM.modalCierre.classList.remove("active"));

const btnCerrarInline = document.getElementById("btn-cerrar-reporte-inline");
if (btnCerrarInline) {
    btnCerrarInline.addEventListener("click", () => {
        const inlineArea = document.getElementById("reporte-inline-area");
        if (inlineArea) inlineArea.style.display = "none";
    });
}

let _printCleanupHandler = null;
function printHtmlContent(html, docTitle) {
    if (!html) return;
    const printRoot = document.getElementById("direct-print-root");
    if (!printRoot) {
        window.focus();
        window.print();
        return;
    }
    if (_printCleanupHandler) {
        _printCleanupHandler();
    }
    const prevTitle = document.title;
    if (docTitle) document.title = docTitle;
    printRoot.innerHTML = html;
    document.body.classList.add("direct-printing");

    let cleaned = false;
    const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        document.body.classList.remove("direct-printing");
        printRoot.innerHTML = "";
        document.title = prevTitle;
        window.removeEventListener("afterprint", cleanup);
        window.removeEventListener("focus", cleanup);
        _printCleanupHandler = null;
    };
    _printCleanupHandler = cleanup;
    window.addEventListener("afterprint", cleanup);
    setTimeout(() => {
        if (!cleaned) window.addEventListener("focus", cleanup, { once: true });
    }, 600);

    window.focus();
    window.print();
}

const btnPrintInline = document.getElementById("btn-print-reporte-inline");
if (btnPrintInline) {
    btnPrintInline.addEventListener("click", () => {
        const content = document.getElementById("reporte-inline-content");
        if (!content || !content.innerHTML) return;
        printHtmlContent(content.innerHTML, "Reporte");
    });
}

// Botones de exportación Excel y PDF para el reporte inline
if (DOM.btnExportReporteExcel) {
    DOM.btnExportReporteExcel.addEventListener("click", () => {
        if (!window._lastGeneratedReport) { alert("Genere un reporte primero."); return; }
        const filename = (window._lastGeneratedReport.title || 'reporte').toLowerCase().replace(/[^a-z0-9_-]/g, '_') + '.csv';
        exportReportToExcel(window._lastGeneratedReport, filename);
    });
}

if (DOM.btnExportReportePdf) {
    DOM.btnExportReportePdf.addEventListener("click", () => {
        if (!window._lastGeneratedReport || !window._lastGeneratedReport.html) { alert("Genere un reporte primero."); return; }
        const filename = (window._lastGeneratedReport.title || 'reporte').toLowerCase().replace(/[^a-z0-9_-]/g, '_') + '.pdf';
        exportHtmlToPdf(window._lastGeneratedReport.html, filename);
    });
}

// Botones de exportación en modal Cierre de Caja
if (DOM.btnExportCierreExcel) {
    DOM.btnExportCierreExcel.addEventListener("click", () => {
        if (!window._lastGeneratedReport) { alert("Genere el cierre primero."); return; }
        exportReportToExcel(window._lastGeneratedReport, `cierre_caja_${getHNDateString()}.csv`);
    });
}

if (DOM.btnExportCierrePdf) {
    DOM.btnExportCierrePdf.addEventListener("click", () => {
        if (!window._lastGeneratedReport || !window._lastGeneratedReport.html) { alert("Genere el cierre primero."); return; }
        exportHtmlToPdf(window._lastGeneratedReport.html, `cierre_caja_${getHNDateString()}.pdf`);
    });
}

if (DOM.btnCerrarDia) {
    DOM.btnCerrarDia.addEventListener("click", cerrarDiaHandler);
}

function cerrarDiaHandler() {
    try {
        const today = getHNDateString();
        const todayInvoices = invoices.filter(inv => inv.date === today && !inv.closureId);
        var todayPurchases = dailyPurchases.filter(function(p) { return p.date === today && !p.archived && !p.deleted; });
        if (todayInvoices.length === 0 && todayPurchases.length === 0) { alert("No hay ventas ni compras para cerrar."); return; }
        
        let opCash = DOM.modalCierreOpeningCash && DOM.modalCierreOpeningCash.value !== ""
            ? (parseFloat(DOM.modalCierreOpeningCash.value) || 0)
            : (DOM.cierreOpeningCash && DOM.cierreOpeningCash.value !== "" ? (parseFloat(DOM.cierreOpeningCash.value) || 0) : getTodayOpeningCash());

        let clCash = DOM.modalCierreClosingCash && DOM.modalCierreClosingCash.value !== ""
            ? parseFloat(DOM.modalCierreClosingCash.value)
            : (DOM.cierreClosingCash && DOM.cierreClosingCash.value !== "" ? parseFloat(DOM.cierreClosingCash.value) : null);

        const dPre = generateCierreData(todayInvoices, todayPurchases, null, { openingCash: opCash, closingCash: null });
        const expectedPre = dPre.expectedCash !== null ? dPre.expectedCash : (opCash + dPre.cashTotal - dPre.totalPurchases);

        if (clCash === null || isNaN(clCash)) {
            const promptMsg = `Efectivo esperado en caja: L ${expectedPre.toFixed(2)}\n(Apertura L ${opCash.toFixed(2)} + Ventas Efectivo L ${dPre.cashTotal.toFixed(2)} - Gastos L ${dPre.totalPurchases.toFixed(2)})\n\nIngrese el monto de efectivo físico en caja al cierre (L):`;
            const promptVal = prompt(promptMsg, "");
            if (promptVal === null) return; // Usuario canceló
            clCash = parseFloat(promptVal) || 0;
            if (DOM.cierreClosingCash) DOM.cierreClosingCash.value = clCash;
            if (DOM.modalCierreClosingCash) DOM.modalCierreClosingCash.value = clCash;
        }

        const d = generateCierreData(todayInvoices, todayPurchases, null, { openingCash: opCash, closingCash: clCash });
        const diffInfo = formatCashDifferenceInfo(d.cashDifference);

        const confirmMsg = `¿Está seguro de generar un nuevo cierre de caja?\n\n• Efectivo Apertura: L ${opCash.toFixed(2)}\n• Ventas en Efectivo: +L ${d.cashTotal.toFixed(2)}\n• Gastos del Día: -L ${d.totalPurchases.toFixed(2)}\n• Efectivo Esperado: L ${(d.expectedCash || 0).toFixed(2)}\n• Efectivo Cierre (Conteo): L ${clCash.toFixed(2)}\n• ${diffInfo.rowTitle}: ${diffInfo.label}\n\nLas ventas activas se reiniciarán a 0.`;
        if (!confirm(confirmMsg)) return;
        const now = new Date();
        const closureNumber = dailyClosures.length + 1;
        const closure = {
            id: Date.now().toString(),
            number: closureNumber,
            date: today,
            closedAt: get24HourTime(now),
            openingCash: opCash,
            closingCash: clCash,
            expectedCash: d.expectedCash,
            cashDifference: d.cashDifference,
            ...d
        };

        // Stamp active invoices with this closure ID
        todayInvoices.forEach(inv => {
            inv.closureId = closure.id;
        });
        saveToStorage("pi_invoices", invoices);

        dailyClosures.push(closure);
        saveToStorage("pi_closures", dailyClosures);
        updateCierreStatusBar(today);

        // Reset current day's opening cash for next day
        window._isShowingPreliminaryCierre = false;
        setTodayOpeningCash(0);
        if (DOM.cierreOpeningCash) DOM.cierreOpeningCash.value = "";
        if (DOM.cierreClosingCash) DOM.cierreClosingCash.value = "";
        if (DOM.modalCierreOpeningCash) DOM.modalCierreOpeningCash.value = "";
        if (DOM.modalCierreClosingCash) DOM.modalCierreClosingCash.value = "";
        updateCierreLiveArqueoPreview();

        const closureHtml = generateCierreHTML(todayInvoices, closure);
        window._lastGeneratedReport = {
            title: `CIERRE DE CAJA #${closureNumber} — DÍA CERRADO`,
            data: closure,
            invoices: todayInvoices,
            purchases: todayPurchases,
            html: closureHtml
        };

        if (DOM.cierreReportArea) {
            DOM.cierreReportArea.innerHTML = closureHtml;
        }
        const inlineActions = document.getElementById("reporte-inline-actions");
        if (inlineActions) inlineActions.innerHTML = '<span style="color:#16a34a;font-weight:600;">✓ Cierre generado a las ' + closure.closedAt + '</span>';
        const inlineContent = document.getElementById("reporte-inline-content");
        if (inlineContent) inlineContent.innerHTML = closureHtml;
        const inlineTitle = document.getElementById("reporte-inline-title");
        if (inlineTitle) inlineTitle.textContent = "CIERRE DE CAJA #" + closureNumber + " — DÍA CERRADO";

        orders.forEach(o => {
            if (o.date === today && o.status !== "entregado" && o.status !== "facturado") {
                o.status = "entregado";
            }
        });
        saveToStorage("pi_orders", orders);

        // Archive today's active purchases
        dailyPurchases.forEach(function(p) {
            if (p.date === today && !p.archived) p.archived = true;
        });
        saveToStorage("pi_daily_purchases", dailyPurchases);

        alert(`Cierre #${closureNumber} generado exitosamente.\n\nEfectivo esperado: L ${(d.expectedCash || 0).toFixed(2)}\nEfectivo al cierre: L ${clCash.toFixed(2)}\n${diffInfo.rowTitle}: ${diffInfo.label}`);
        updateDashboardStats(); initCharts();
        renderClosureHistory();
        renderInvoicesTable();
        const soSection = document.getElementById("section-special-orders");
        if (soSection && soSection.classList.contains("active")) renderKanbanOrders();
        const activeId = (DOM.contentSections && [...DOM.contentSections].find(s => s.classList.contains("active")))?.id?.replace("section-", "") || null;
        if (activeId && activeId !== "dashboard" && activeId !== "reports" && activeId !== "invoices") {
            safeCreateIcons();
        }
    } catch (err) {
        console.error("Error en cerrarDiaHandler:", err);
        alert("ERROR AL CERRAR DÍA:\n" + err.message + "\n\nPor favor, abre la consola del navegador para ver más detalles.");
    }
}

if (DOM.btnPrintCierre) {
    DOM.btnPrintCierre.addEventListener("click", () => {
        const content = DOM.cierreReportArea ? DOM.cierreReportArea.innerHTML : "";
        if (!content) return;
        printHtmlContent(content, "Cierre de Caja");
    });
}

if (DOM.btnGenerarReporteFechas) {
    DOM.btnGenerarReporteFechas.addEventListener("click", () => {
        const from = DOM.repDateFrom ? DOM.repDateFrom.value : "";
        const to = DOM.repDateTo ? DOM.repDateTo.value : "";
        if (!from || !to) { alert("Seleccione ambas fechas del rango."); return; }
        const filtered = invoices.filter(inv => inv.date >= from && inv.date <= to);
        // OBTENER TODOS LOS GASTOS DEL RANGO (INCLUIDOS LOS ARCHIVADOS POR CIERRES, EXCLUYENDO ELIMINADOS)
        const rangePurchases = dailyPurchases.filter(p => !p.deleted && p.date >= from && p.date <= to);
        if (filtered.length === 0 && rangePurchases.length === 0) {
            alert("No hay facturas ni gastos en el rango seleccionado.");
            return;
        }
        const d = generateCierreData(filtered, rangePurchases, { from, to });
        const html = generateCierreHTML(filtered, d, { title: `REPORTE POR FECHAS: ${from} al ${to}` });

        window._isShowingPreliminaryCierre = false;
        window._lastGeneratedReport = {
            title: `Reporte_${from}_al_${to}`,
            from: from,
            to: to,
            data: d,
            invoices: filtered,
            purchases: rangePurchases,
            html: html
        };

        const inlineArea = document.getElementById("reporte-inline-area");
        const inlineContent = document.getElementById("reporte-inline-content");
        const inlineTitle = document.getElementById("reporte-inline-title");
        const inlineActions = document.getElementById("reporte-inline-actions");
        if (inlineArea) inlineArea.style.display = "block";
        if (inlineTitle) inlineTitle.textContent = `REPORTE POR FECHAS: ${from} al ${to}`;
        if (inlineContent) inlineContent.innerHTML = html;
        if (inlineActions) inlineActions.innerHTML = "";
        if (DOM.cierreReportArea) DOM.cierreReportArea.innerHTML = html;
        updateCierreStatusBar(getHNDateString());
        safeCreateIcons();
    });
}

function renderClosureHistory() {
    const list = document.getElementById("cierre-history-list");
    if (!list) return;
    if (dailyClosures.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted);font-style:italic;">No hay cierres registrados aún.</p>';
        return;
    }
    const sorted = [...dailyClosures].sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
    list.innerHTML = `<table style="width:100%;font-size:12px;border-collapse:collapse;">
        <tr style="border-bottom:2px solid var(--border-color);">
            <th style="text-align:left;padding:4px;">Cierre</th>
            <th style="text-align:left;padding:4px;">Fecha</th>
            <th style="text-align:left;padding:4px;">Hora</th>
            <th style="text-align:right;padding:4px;">Ventas</th>
            <th style="text-align:right;padding:4px;">Trans.</th>
            <th style="text-align:right;padding:4px;">Efectivo</th>
            <th style="text-align:right;padding:4px;">Tarjeta</th>
            <th style="text-align:right;padding:4px;">Transf.</th>
            <th style="text-align:right;padding:4px;">Faltante / Sobrante</th>
        </tr>
        ${sorted.slice(0, 10).map(c => {
            const hasDiff = c.cashDifference !== undefined && c.cashDifference !== null;
            const diffInfo = hasDiff ? formatCashDifferenceInfo(c.cashDifference) : null;
            const diffCell = diffInfo
                ? `<td style="padding:3px 4px;text-align:right;font-weight:600;color:${diffInfo.color};">${diffInfo.shortLabel}</td>`
                : `<td style="padding:3px 4px;text-align:right;color:var(--text-muted);">—</td>`;
            return `<tr style="border-bottom:1px solid var(--border-color);cursor:pointer;" data-closure-date="${c.date}" data-closure-number="${c.number}" data-closure-id="${c.id}">
            <td style="padding:3px 4px;font-weight:bold;">#${c.number}</td>
            <td style="padding:3px 4px;">${c.date}</td>
            <td style="padding:3px 4px;">${c.closedAt}</td>
            <td style="padding:3px 4px;text-align:right;font-weight:bold;">L ${c.totalSales.toFixed(2)}</td>
            <td style="padding:3px 4px;text-align:right;">${c.count}</td>
            <td style="padding:3px 4px;text-align:right;">L ${c.cashTotal.toFixed(2)}</td>
            <td style="padding:3px 4px;text-align:right;">L ${c.cardTotal.toFixed(2)}</td>
            <td style="padding:3px 4px;text-align:right;">L ${c.transferTotal.toFixed(2)}</td>
            ${diffCell}
        </tr>`;
        }).join('')}
        ${sorted.length > 10 ? `<tr><td colspan="9" style="text-align:center;padding:4px;color:var(--text-muted);">... y ${sorted.length - 10} cierres más</td></tr>` : ''}
    </table>
    <p style="margin:4px 0 0;font-size:11px;color:var(--text-muted);">Mostrando últimos ${Math.min(sorted.length, 10)} de ${sorted.length} cierres. Haga clic en un cierre para ver el detalle completo.</p>`;
    list.querySelectorAll("tr[data-closure-id]").forEach(row => {
        row.addEventListener("click", () => {
            const date = row.getAttribute("data-closure-date");
            const number = row.getAttribute("data-closure-number");
            const id = row.getAttribute("data-closure-id");
            const closure = dailyClosures.find(c => c.id === id);
            if (!closure) return;
            const dayInvoices = getInvoicesForClosure(closure);
            const html = generateCierreHTML(dayInvoices, closure);
            window._isShowingPreliminaryCierre = false;
            window._lastGeneratedReport = {
                title: `CIERRE #${number} — ${date} (DÍA CERRADO)`,
                data: closure,
                invoices: dayInvoices,
                purchases: closure.purchases || [],
                html: html
            };
            const inlineArea = document.getElementById("reporte-inline-area");
            const inlineContent = document.getElementById("reporte-inline-content");
            const inlineTitle = document.getElementById("reporte-inline-title");
            if (inlineArea) inlineArea.style.display = "block";
            if (inlineTitle) inlineTitle.textContent = `CIERRE #${number} — ${date} (DÍA CERRADO)`;
            if (inlineContent) inlineContent.innerHTML = html;
            safeCreateIcons();
        });
    });
}

if (DOM.btnShowMonthlyStats) {
    DOM.btnShowMonthlyStats.addEventListener("click", () => {
        populateMonthlyStatsMonths(); if (DOM.monthlyStatsSelect.value) updateMonthlyStats(DOM.monthlyStatsSelect.value);
        DOM.modalMonthlyStats.classList.add("active"); safeCreateIcons();
    });
}
if (DOM.btnCloseMonthlyStats) DOM.btnCloseMonthlyStats.addEventListener("click", () => DOM.modalMonthlyStats.classList.remove("active"));
if (DOM.btnCloseMonthlyStatsFooter) DOM.btnCloseMonthlyStatsFooter.addEventListener("click", () => DOM.modalMonthlyStats.classList.remove("active"));
if (DOM.monthlyStatsSelect) DOM.monthlyStatsSelect.addEventListener("change", (e) => updateMonthlyStats(e.target.value));

// ==========================================
// 12b. LOGIN / LOGOUT HANDLERS
// ==========================================
if (DOM.loginForm) {
    DOM.loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = DOM.loginUsername ? DOM.loginUsername.value.trim() : "";
        const password = DOM.loginPassword ? DOM.loginPassword.value : "";
        const user = doLogin(username, password);
        if (user) {
            if (DOM.modalLogin) DOM.modalLogin.style.display = "none";
            if (DOM.loginError) DOM.loginError.style.display = "none";
            updateSidebarUser();
            filterNavByRole();
            switchSection(currentUser.role === "admin" ? "dashboard" : "pos");
            safeCreateIcons();
        } else {
            if (DOM.loginError) {
                DOM.loginError.textContent = "Usuario o contraseña incorrectos.";
                DOM.loginError.style.display = "block";
            }
        }
    });
}

if (DOM.btnLogout) {
    DOM.btnLogout.addEventListener("click", () => {
        doLogout();
        if (DOM.modalLogin) DOM.modalLogin.style.display = "flex";
        filterNavByRole();
        updateSidebarUser();
    });
}

// ==========================================
// 12c. USERS MANAGEMENT (Admin only)
// ==========================================
function renderUsers() {
    if (!DOM.usersTbody) return;
    DOM.usersTbody.innerHTML = "";
    if (users.length === 0) {
        DOM.usersTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#888;">No hay usuarios registrados.</td></tr>`; return;
    }
    users.forEach(u => {
        const isCurrent = currentUser && currentUser.id === u.id;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${u.username}</strong></td>
            <td>${u.name}</td>
            <td><span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-primary'}">${u.role === 'admin' ? 'Administrador' : 'Usuario'}</span></td>
            <td>
                <div class="action-flex">
                    ${!isCurrent ? `<button class="btn btn-sm btn-outline edit-user-btn" data-id="${u.id}"><i data-lucide="edit"></i></button>` : ''}
                    ${!isCurrent && u.role !== 'admin' ? `<button class="btn btn-sm btn-danger delete-user-btn" data-id="${u.id}"><i data-lucide="trash"></i></button>` : ''}
                    ${isCurrent ? '<span style="font-size:11px;color:var(--text-muted);">Sesión actual</span>' : ''}
                </div>
            </td>
        `;
        DOM.usersTbody.appendChild(tr);
    });
    document.querySelectorAll(".edit-user-btn").forEach(b => b.addEventListener("click", () => openUserModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".delete-user-btn").forEach(b => b.addEventListener("click", () => deleteUser(b.getAttribute("data-id"))));
    safeCreateIcons();
}

if (DOM.btnAddUser) DOM.btnAddUser.addEventListener("click", () => openUserModal(null));

function openUserModal(id = null) {
    if (!DOM.userForm || !DOM.modalUser) return;
    DOM.userForm.reset();
    if (DOM.loginError) DOM.loginError.style.display = "none";
    if (id) {
        DOM.userModalTitle.textContent = "Editar Usuario";
        const u = users.find(usr => usr.id === id);
        if (u) {
            DOM.userId.value = u.id; DOM.userName.value = u.name; DOM.userUsername.value = u.username;
            DOM.userPassword.required = false; DOM.userPassword.placeholder = "Dejar vacío para no cambiar";
            DOM.userPassword.value = ""; DOM.userRole.value = u.role;
        }
    } else {
        DOM.userModalTitle.textContent = "Registrar Nuevo Usuario";
        DOM.userId.value = "";
        DOM.userPassword.required = true; DOM.userPassword.placeholder = "Mínimo 4 caracteres";
    }
    DOM.modalUser.classList.add("active");
}

if (DOM.btnCloseUserModal) DOM.btnCloseUserModal.addEventListener("click", () => DOM.modalUser.classList.remove("active"));
if (DOM.btnCancelUserModal) DOM.btnCancelUserModal.addEventListener("click", () => DOM.modalUser.classList.remove("active"));

if (DOM.userForm) {
    DOM.userForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.userId.value;
        const username = DOM.userUsername.value.trim().toLowerCase();
        const data = {
            name: DOM.userName.value.trim(),
            username: username,
            password: DOM.userPassword.value || undefined,
            role: DOM.userRole.value
        };
        if (!data.password && !id) { alert("La contraseña es requerida."); return; }
        if (id) {
            const idx = users.findIndex(u => u.id === id);
            if (idx !== -1) {
                if (data.password && data.password.length >= 4) {
                    users[idx] = { ...users[idx], name: data.name, username: data.username, password: data.password, role: data.role };
                } else {
                    users[idx] = { ...users[idx], name: data.name, username: data.username, role: data.role };
                }
            }
        } else {
            if (data.password.length < 4) { alert("La contraseña debe tener al menos 4 caracteres."); return; }
            if (users.some(u => u.username === data.username)) { alert("El nombre de usuario ya existe."); return; }
            data.id = "u_" + Date.now(); users.push(data);
        }
        saveUsers(); DOM.modalUser.classList.remove("active"); renderUsers();
    });
}

function deleteUser(id) {
    if (!confirm("¿Eliminar este usuario? No se podrá recuperar.")) return;
    users = users.filter(u => u.id !== id);
    saveUsers(); renderUsers();
}

// ==========================================
// 6. PUNTO DE VENTA (POS)
// ==========================================
function renderPOSProducts() {
    if (!DOM.posProductsGrid) return;
    DOM.posProductsGrid.innerHTML = "";
    const keyword = DOM.posSearchInput ? DOM.posSearchInput.value.toLowerCase() : "";
    const catFilter = DOM.posCategoryFilter ? DOM.posCategoryFilter.value : "";
    const filtered = products.filter(p => {
        const matchName = p.name.toLowerCase().includes(keyword) || p.code.toLowerCase().includes(keyword);
        const matchCat = !catFilter || p.category === catFilter;
        return matchName && matchCat;
    });
    if (filtered.length === 0) {
        DOM.posProductsGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No se encontraron productos.</div>';
        return;
    }
    const selectedPriceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
    filtered.forEach(p => {
        const price = p[selectedPriceType] || p.price;
        const card = document.createElement("div");
        card.className = "product-card" + (p.stock <= p.minStock ? " low-stock-alert" : "");
        card.innerHTML = `<div class="prod-card-info"><div class="prod-card-code">${p.code}</div><div class="prod-card-name">${p.name}</div><span class="prod-card-cat">${p.category}</span></div><div class="prod-card-footer"><span class="prod-card-price">L ${price.toFixed(2)}</span><span class="prod-card-stock">Stock: ${p.stock}</span></div>`;
        card.style.cursor = "pointer";
        card.addEventListener("click", () => addToCart(p));
        DOM.posProductsGrid.appendChild(card);
    });
}

function populatePOSCategories() {
    if (!DOM.posCategoryFilter) return;
    const currentVal = DOM.posCategoryFilter.value;
    const cats = [...new Set(products.map(p => p.category))];
    DOM.posCategoryFilter.innerHTML = '<option value="">Todas las Categorías</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join("");
    if (currentVal) DOM.posCategoryFilter.value = currentVal;
}

function populateTableSelect() {
    if (!DOM.posTableSelect) return;
    const currentVal = DOM.posTableSelect.value;
    DOM.posTableSelect.innerHTML = '<option value="">Sin Mesa</option>' + tables.map(t => `<option value="${t.number}">Mesa ${t.number} (${t.capacity} pers.)</option>`).join("");
    if (currentVal) DOM.posTableSelect.value = currentVal;
}

function populateWaiterSelect() {
    if (!DOM.posWaiterSelect) return;
    const currentVal = DOM.posWaiterSelect.value;
    DOM.posWaiterSelect.innerHTML = '<option value="">Sin Mesero</option>' + waiters.filter(w => w.active).map(w => `<option value="${w.id}">${w.name}</option>`).join("");
    if (currentVal) DOM.posWaiterSelect.value = currentVal;
}

if (DOM.posSearchInput) DOM.posSearchInput.addEventListener("input", renderPOSProducts);
if (DOM.posCategoryFilter) DOM.posCategoryFilter.addEventListener("change", renderPOSProducts);
if (DOM.posPriceType) DOM.posPriceType.addEventListener("change", renderPOSProducts);
if (DOM.posDinerSelect) {
    DOM._currentDiner = parseInt(DOM.posDinerSelect.value) || 1;
    DOM.posDinerSelect.addEventListener("change", () => { DOM._currentDiner = parseInt(DOM.posDinerSelect.value) || 1; });
}

function addToCart(item) {
    const existing = cart.find(i => i.product.id === item.id && i.diner === (DOM._currentDiner || 1));
    if (existing) {
        if (existing.quantity >= item.stock) { alert(`Existencia máxima alcanzada: ${item.stock}`); return; }
        existing.quantity++;
    } else {
        cart.push({ product: item, quantity: 1, type: "product", diner: DOM._currentDiner || 1 });
    }
    renderCart();
}

function updateCartQuantity(productId, newQty) {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;
    const qty = parseInt(newQty) || 0;
    if (qty <= 0) { removeFromCart(productId); return; }
    if (qty > item.product.stock) { alert(`Existencia máxima de: ${item.product.stock}`); item.quantity = item.product.stock; } else { item.quantity = qty; }
    renderCart();
}

function updateCartDiner(productId, diner) {
    const item = cart.find(i => i.product.id === productId);
    if (item) { item.diner = Math.max(1, diner || 1); renderCart(); }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.product.id !== productId);
    renderCart();
}

function renderCart() {
    if (!DOM.cartItemsTbody) return;
    DOM.cartItemsTbody.innerHTML = "";
    const selectedPriceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
    if (cart.length === 0) {
        DOM.cartItemsTbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#888;padding:30px;">Carrito vacío.</td></tr>';
        calculateCartTotals(); return;
    }
    cart.forEach(item => {
        const itemPrice = item.product[selectedPriceType] || item.product.price;
        const tr = document.createElement("tr");
        tr.innerHTML = `<td><strong style="font-size:13px;">${item.product.name}</strong><br><span style="font-size:10px;color:var(--text-muted);">${item.product.code}</span>${item.diner ? '<br><span style="font-size:10px;color:var(--color-primary);font-weight:600;">Com. #' + item.diner + '</span>' : ''}</td><td style="text-align:center;font-size:13px;font-weight:600;">L ${itemPrice.toFixed(2)}</td><td style="text-align:center;"><div class="qty-wrapper"><button class="qty-btn qty-minus" data-id="${item.product.id}">−</button><input type="number" class="form-control cart-qty-input" value="${item.quantity}" data-id="${item.product.id}"><button class="qty-btn qty-plus" data-id="${item.product.id}">+</button></div></td><td style="text-align:center;"><strong style="font-size:15px;">L ${(itemPrice * item.quantity).toFixed(2)}</strong></td><td style="text-align:center;"><button class="btn btn-sm btn-danger cart-remove-btn" data-id="${item.product.id}">&times;</button></td>`;
        DOM.cartItemsTbody.appendChild(tr);
    });
    document.querySelectorAll(".qty-minus").forEach(b => b.addEventListener("click", () => { const id = b.getAttribute("data-id"); const item = cart.find(i => i.product.id === id); if (item && item.quantity > 1) updateCartQuantity(id, item.quantity - 1); }));
    document.querySelectorAll(".qty-plus").forEach(b => b.addEventListener("click", () => { const id = b.getAttribute("data-id"); const item = cart.find(i => i.product.id === id); if (item) updateCartQuantity(id, item.quantity + 1); }));
    document.querySelectorAll(".cart-qty-input").forEach(i => i.addEventListener("change", (e) => updateCartQuantity(i.getAttribute("data-id"), e.target.value)));
    document.querySelectorAll(".cart-remove-btn").forEach(b => b.addEventListener("click", () => removeFromCart(b.getAttribute("data-id"))));
    calculateCartTotals();
}

function calculateCartTotals() {
    const priceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
    let subtotal = cart.reduce((sum, item) => sum + ((item.product[priceType] || item.product.price) * item.quantity), 0);
    let discount = DOM.cartDiscount ? parseFloat(DOM.cartDiscount.value) || 0 : 0;
    if (discount > subtotal) { discount = subtotal; if (DOM.cartDiscount) DOM.cartDiscount.value = subtotal; }
    let gravado15 = 0, gravado18 = 0, exento = 0;
    cart.forEach(item => {
        const lineTotal = (item.product[priceType] || item.product.price) * item.quantity;
        if (item.product.tax === "15%") gravado15 += lineTotal; else if (item.product.tax === "18%") gravado18 += lineTotal; else exento += lineTotal;
    });
    let isv15 = gravado15 * 0.15, isv18 = gravado18 * 0.18, totalIsv = isv15 + isv18;
    let total = subtotal - discount + totalIsv;
    if (DOM.cartSubtotal) DOM.cartSubtotal.textContent = "L " + subtotal.toFixed(2);
    if (DOM.cartIsv) DOM.cartIsv.textContent = "L " + totalIsv.toFixed(2);
    if (DOM.cartTotal) DOM.cartTotal.textContent = "L " + total.toFixed(2);
    DOM._cartTaxData = { subtotal, discount, exento, gravado15, gravado18, isv15, isv18, totalIsv, total };
}

if (DOM.btnClearCart) { DOM.btnClearCart.addEventListener("click", () => { cart = []; if (DOM.cartDiscount) DOM.cartDiscount.value = 0; renderCart(); }); }

if (DOM.btnSendKitchen) {
    DOM.btnSendKitchen.addEventListener("click", () => {
        const tableNum = DOM.posTableSelect ? parseInt(DOM.posTableSelect.value) : null;
        if (!tableNum) { alert("Seleccione una mesa primero."); return; }
        if (cart.length === 0) { alert("Agregue productos al carrito."); return; }
        const priceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
        const items = cart.map(i => ({ productId: i.product.id, name: i.product.name, price: i.product[priceType] || i.product.price, quantity: i.quantity, tax: i.product.tax || "Exento", diner: i.diner || 1 }));
        const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
        const existing = orders.find(o => o.tableNumber === tableNum && o.type === "table" && o.status !== "facturado");
        let savedOrder = existing;
        if (existing) {
            existing.items.push(...items);
            existing.total = existing.items.reduce((s, i) => s + i.price * i.quantity, 0);
        } else {
            savedOrder = { id: "to_" + Date.now(), type: "table", tableNumber: tableNum, customer: "Mesa " + tableNum, items: items, total: total, advance: 0, status: "pendiente", date: getHNDateString(), time: new Date().toLocaleTimeString("es-HN", { hour12: false }) };
            orders.push(savedOrder);
        }
        saveToStorage("pi_orders", orders);
        cart = []; if (DOM.cartDiscount) DOM.cartDiscount.value = 0;
        renderCart(); renderPOSProducts(); populateTableSelect();
        if (confirm("Pedido enviado a cocina para Mesa " + tableNum + ".\n\n¿Desea imprimir la comanda ahora?")) {
            printHtmlContent(generateTableOrderPrintHTML(savedOrder), "Comanda Mesa " + tableNum);
        }
    });
}

function checkRecipeAvailability() {
    const warnings = [], usageMap = {};
    cart.forEach(item => {
        const p = products.find(prod => prod.id === item.product.id);
        if (p && p.recipe && p.recipe.length > 0) {
            p.recipe.forEach(r => {
                const totalNeeded = r.quantity * item.quantity;
                if (!usageMap[r.rawMaterialId]) usageMap[r.rawMaterialId] = 0;
                usageMap[r.rawMaterialId] += totalNeeded;
            });
        }
    });
    Object.entries(usageMap).forEach(([rmId, needed]) => {
        const rm = rawMaterials.find(m => m.id === rmId);
        if (rm && rm.stock < needed) warnings.push(rm.name + ": disponible " + rm.stock + " " + rm.unit + ", necesario " + needed + " " + rm.unit);
    });
    return warnings;
}

if (DOM.btnCheckout) {
    DOM.btnCheckout.addEventListener("click", () => {
        if (cart.length === 0) { alert("El detalle de venta está vacío."); return; }
        const recipeWarnings = checkRecipeAvailability();
        if (recipeWarnings.length > 0 && !confirm("⚠ ADVERTENCIA DE MATERIA PRIMA\n\n" + recipeWarnings.join("\n") + "\n\n¿Desea continuar con la venta?")) return;
        DOM._paymentDinerFilter = null;
        const diners = [...new Set(cart.map(i => i.diner || 1))].sort();
        const btnContainer = document.getElementById("payment-diner-buttons");
        const section = document.getElementById("payment-diner-section");
        if (btnContainer && diners.length > 1) {
            section.style.display = "block";
            btnContainer.innerHTML = '<button class="btn-diner-filter active" data-diner="all">Todos</button>';
            diners.forEach(d => {
                const btn = document.createElement("button");
                btn.className = "btn-diner-filter";
                btn.setAttribute("data-diner", d);
                btn.textContent = "Com. " + d;
                btn.addEventListener("click", () => selectPaymentDiner(d));
                btnContainer.appendChild(btn);
            });
            document.querySelector("#payment-diner-buttons [data-diner='all']").addEventListener("click", () => selectPaymentDiner(null));
        } else if (btnContainer) {
            section.style.display = "none";
        }
        calculateCartTotals();
        if (DOM.payModalTotalLabel && DOM.cartTotal) DOM.payModalTotalLabel.textContent = DOM.cartTotal.textContent;
        if (DOM.payCashReceived) DOM.payCashReceived.value = "";
        if (DOM.payCashChange) DOM.payCashChange.textContent = "L 0.00";
        if (DOM.modalPayment) DOM.modalPayment.classList.add("active");
    });
}

function selectPaymentDiner(diner) {
    DOM._paymentDinerFilter = diner;
    document.querySelectorAll("#payment-diner-buttons .btn-diner-filter").forEach(b => {
        const val = b.getAttribute("data-diner");
        b.classList.toggle("active", (diner === null && val === "all") || (diner !== null && val === String(diner)));
    });
    const filtered = diner ? cart.filter(i => (i.diner || 1) === diner) : cart;
    const priceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
    let subtotal = filtered.reduce((s, i) => s + ((i.product[priceType] || i.product.price) * i.quantity), 0);
    let discount = DOM.cartDiscount ? parseFloat(DOM.cartDiscount.value) || 0 : 0;
    let allTotal = cart.reduce((s, i) => s + ((i.product[priceType] || i.product.price) * i.quantity), 0);
    if (discount > allTotal) discount = allTotal;
    let gravado15 = 0, gravado18 = 0, exento = 0;
    filtered.forEach(item => {
        const lt = (item.product[priceType] || item.product.price) * item.quantity;
        if (item.product.tax === "15%") gravado15 += lt; else if (item.product.tax === "18%") gravado18 += lt; else exento += lt;
    });
    let isv15 = gravado15 * 0.15, isv18 = gravado18 * 0.18, totalIsv = isv15 + isv18;
    if (diner) { const dinerRatio = subtotal / (allTotal || 1); discount = discount * Math.min(dinerRatio, 1); }
    let total = subtotal - discount + totalIsv;
    if (DOM.payModalTotalLabel) DOM.payModalTotalLabel.textContent = "L " + total.toFixed(2);
    DOM._paymentDinerData = { subtotal, discount, exento, gravado15, gravado18, isv15, isv18, totalIsv, total };
}

function closePaymentModal() {
    DOM.modalPayment.classList.remove("active");
    DOM._billingTableNumber = null; DOM._billingOrderId = null; DOM._billingDinerFilter = null;
    DOM._paymentDinerFilter = null; DOM._paymentDinerData = null;
}
if (DOM.btnClosePayment) DOM.btnClosePayment.addEventListener("click", closePaymentModal);
if (DOM.btnCancelPayment) DOM.btnCancelPayment.addEventListener("click", closePaymentModal);

if (DOM.payMethod) {
    DOM.payMethod.addEventListener("change", (e) => {
        if (DOM.paymentCashFields) DOM.paymentCashFields.style.display = e.target.value === "Efectivo" ? "block" : "none";
    });
}

if (DOM.payCashReceived) {
    DOM.payCashReceived.addEventListener("input", () => {
        const totalEl = DOM.payModalTotalLabel;
        const totalAmount = totalEl ? parseFloat(totalEl.textContent.replace("L ", "")) || 0 : 0;
        const received = parseFloat(DOM.payCashReceived.value) || 0;
        const change = received - totalAmount;
        if (change >= 0) { DOM.payCashChange.textContent = "L " + change.toFixed(2); DOM.payCashChange.style.color = "var(--color-success)"; }
        else { DOM.payCashChange.textContent = "Monto Insuficiente"; DOM.payCashChange.style.color = "var(--color-danger)"; }
    });
}

if (DOM.btnSubmitInvoice) {
    DOM.btnSubmitInvoice.addEventListener("click", () => {
        const priceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
        const dinerFilter = DOM._paymentDinerFilter;
        const itemsToBill = dinerFilter ? cart.filter(i => (i.diner || 1) === dinerFilter) : cart;
        if (itemsToBill.length === 0) { alert("No hay items facturables."); return; }
        let td;
        if (dinerFilter) {
            td = DOM._paymentDinerData || { subtotal: 0, discount: 0, exento: 0, gravado15: 0, gravado18: 0, isv15: 0, isv18: 0, totalIsv: 0, total: 0 };
        } else {
            calculateCartTotals();
            td = DOM._cartTaxData || { subtotal: 0, discount: 0, exento: 0, gravado15: 0, gravado18: 0, isv15: 0, isv18: 0, totalIsv: 0, total: 0 };
        }
        const method = DOM.payMethod ? DOM.payMethod.value : "Efectivo";
        const cashRec = DOM.payCashReceived ? parseFloat(DOM.payCashReceived.value) || 0 : 0;
        if (method === "Efectivo" && cashRec < td.total) { alert("Efectivo recibido insuficiente."); return; }
        const tableNum = DOM._billingTableNumber || (DOM.posTableSelect ? parseInt(DOM.posTableSelect.value) : null);
        const waiterId = DOM.posWaiterSelect ? DOM.posWaiterSelect.value : "";
        const waiterName = waiterId ? (waiters.find(w => w.id === waiterId)?.name || "") : "";
        const docTypeRadio = document.querySelector('input[name="doc-type"]:checked');
        const isReceipt = docTypeRadio && docTypeRadio.value === "receipt";
        const invoiceNumber = isReceipt ? "R-" + String(config.nextReceiptNum).padStart(5, '0') : config.rangeStart.substring(0, 12) + String(config.nextInvoiceNum).padStart(8, '0');
        const newInvoice = {
            id: "inv_" + Date.now(), invoiceNumber: invoiceNumber, date: getHNDateString(),
            time: get24HourTime(),
            customerName: (DOM.posCustomerName && DOM.posCustomerName.value.trim()) ? DOM.posCustomerName.value.trim() : "Consumidor Final",
            customerRtn: (DOM.posCustomerRtn && DOM.posCustomerRtn.value.trim()) ? DOM.posCustomerRtn.value.trim() : "Opcional",
            tableNumber: tableNum || null, waiterId: waiterId || null, waiterName: waiterName || null,
            items: itemsToBill.map(i => ({ name: i.product.name, price: i.product[priceType] || i.product.price, quantity: i.quantity, tax: i.product.tax || "Exento" })),
            subtotal: td.subtotal, discount: td.discount, exento: td.exento,
            gravado15: td.gravado15, gravado18: td.gravado18, isv15: td.isv15, isv18: td.isv18, totalIsv: td.totalIsv,
            total: td.total, paymentMethod: method, cashReceived: cashRec, cashChange: method === "Efectivo" ? (cashRec - td.total) : 0,
            type: isReceipt ? "receipt" : "invoice"
        };
        if (!isReceipt) { newInvoice.cai = config.cai; newInvoice.ranges = config.rangeStart + " a " + config.rangeEnd; newInvoice.deadline = config.deadline; }
        itemsToBill.forEach(item => {
            const p = products.find(prod => prod.id === item.product.id);
            if (p) {
                p.stock -= item.quantity;
                if (p.recipe && p.recipe.length > 0) p.recipe.forEach(r => { const rm = rawMaterials.find(m => m.id === r.rawMaterialId); if (rm) rm.stock -= r.quantity * item.quantity; });
            }
        });
        invoices.push(newInvoice);
        if (isReceipt) config.nextReceiptNum++; else config.nextInvoiceNum++;
        if (tableNum) {
            const tableOrder = orders.find(o => o.tableNumber === tableNum && o.type === "table" && o.status !== "facturado");
            if (tableOrder) {
                const df = DOM._billingDinerFilter;
                if (df) { tableOrder.items = tableOrder.items.filter(i => i.diner !== df); if (tableOrder.items.length === 0) tableOrder.status = "facturado"; else tableOrder.total = tableOrder.items.reduce((s, i) => s + i.price * i.quantity, 0); }
                else { tableOrder.status = "facturado"; }
            }
            saveToStorage("pi_orders", orders);
        }
        saveToStorage("pi_products", products);
        saveToStorage("pi_raw_materials", rawMaterials);
        saveToStorage("pi_invoices", invoices); saveToStorage("pi_config", config);
        if (dinerFilter) {
            cart = cart.filter(i => (i.diner || 1) !== dinerFilter);
            if (cart.length === 0 && DOM.cartDiscount) DOM.cartDiscount.value = 0;
        } else {
            cart = []; if (DOM.cartDiscount) DOM.cartDiscount.value = 0;
        }
        DOM.posCustomerName.value = ""; DOM.posCustomerRtn.value = "";
        DOM._billingTableNumber = null; DOM._billingOrderId = null; DOM._billingDinerFilter = null; DOM._paymentDinerFilter = null; DOM._paymentDinerData = null;
        renderCart(); DOM.modalPayment.classList.remove("active"); populateTableSelect(); viewInvoiceTicket(newInvoice.id); updateDashboardStats();
        if (typeof updateCierreLiveArqueoPreview === "function") updateCierreLiveArqueoPreview();
    });
}

if (DOM.btnPrintCustomerBillModal) {
    DOM.btnPrintCustomerBillModal.addEventListener("click", () => {
        const billData = getPOSCustomerBillData(DOM._paymentDinerFilter || null);
        if (!billData) { alert("No hay productos para mostrar en la cuenta."); return; }
        openCustomerBillModal(billData);
    });
}

if (DOM.btnPrintCustomerBillPos) {
    DOM.btnPrintCustomerBillPos.addEventListener("click", () => {
        const billData = getPOSCustomerBillData(null);
        if (!billData) { alert("Agregue productos al carrito o seleccione una mesa con pedido activo."); return; }
        openCustomerBillModal(billData);
    });
}

window.addEventListener("keydown", (e) => {
    if (e.key === "F8" && DOM.sectionPos.classList.contains("active") && DOM.btnCheckout) { e.preventDefault(); DOM.btnCheckout.click(); }
});

// ==========================================
// 7. INVENTORY AND CORE MASTER DATA
// ==========================================
function renderInventoryTable() {
    if (!DOM.inventoryTableTbody) return;
    DOM.inventoryTableTbody.innerHTML = "";
    const keyword = DOM.invSearchInput ? DOM.invSearchInput.value.toLowerCase() : "";
    const filtered = products.filter(p => p.name.toLowerCase().includes(keyword) || p.code.toLowerCase().includes(keyword));
    if (filtered.length === 0) { DOM.inventoryTableTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#888;padding:20px;">Sin resultados.</td></tr>'; return; }
    filtered.forEach(p => {
        const isLow = p.stock <= p.minStock;
        const tr = document.createElement("tr");
        tr.innerHTML = '<td><strong>' + p.code + '</strong></td><td>' + p.name + '</td><td>' + p.category + '</td><td>L ' + p.price.toFixed(2) + '</td><td>' + p.stock + '</td><td>' + p.minStock + '</td><td><span class="badge ' + (isLow ? 'badge-danger' : 'badge-success') + '">' + (isLow ? 'Bajo' : 'OK') + '</span></td><td><div class="action-flex"><button class="btn btn-sm btn-outline edit-prod-btn" data-id="' + p.id + '"><i data-lucide="edit"></i></button><button class="btn btn-sm btn-danger delete-prod-btn" data-id="' + p.id + '"><i data-lucide="trash"></i></button></div></td>';
        DOM.inventoryTableTbody.appendChild(tr);
    });
    document.querySelectorAll(".edit-prod-btn").forEach(b => b.addEventListener("click", () => openProductModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".delete-prod-btn").forEach(b => b.addEventListener("click", () => deleteProduct(b.getAttribute("data-id"))));
    safeCreateIcons();
}

if (DOM.invSearchInput) DOM.invSearchInput.addEventListener("input", renderInventoryTable);
if (DOM.btnAddProduct) DOM.btnAddProduct.addEventListener("click", () => openProductModal(null));

let currentRecipe = [];

function populateRecipeRawSelect() {
    const sel = DOM.recipeRawSelect;
    if (!sel) return;
    sel.innerHTML = '<option value="">-- Seleccione --</option>' + rawMaterials.map(r => '<option value="' + r.id + '">' + r.name + ' (' + r.unit + ')</option>').join("");
}

function addRecipeItem() {
    const rmId = DOM.recipeRawSelect ? DOM.recipeRawSelect.value : "";
    const qty = DOM.recipeQty ? parseFloat(DOM.recipeQty.value) : 0;
    if (!rmId || qty <= 0) { alert("Seleccione materia prima y cantidad válida."); return; }
    const rm = rawMaterials.find(r => r.id === rmId);
    if (!rm) return;
    currentRecipe.push({ rawMaterialId: rmId, quantity: qty, unit: rm.unit });
    renderRecipeList();
    if (DOM.recipeQty) DOM.recipeQty.value = "";
}

function renderRecipeList() {
    const list = DOM.recipeList;
    if (!list) return;
    if (currentRecipe.length === 0) { list.innerHTML = '<span style="color:var(--text-muted);font-size:12px;">Sin receta asignada.</span>'; return; }
    list.innerHTML = currentRecipe.map((r, i) => {
        const rm = rawMaterials.find(m => m.id === r.rawMaterialId);
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px solid var(--border-color);font-size:12px;"><span>' + (rm ? rm.name : "?") + ': ' + r.quantity + ' ' + r.unit + '</span><button class="btn btn-sm btn-danger remove-recipe-btn" data-idx="' + i + '" style="padding:2px 6px;font-size:11px;">&times;</button></div>';
    }).join("");
    document.querySelectorAll(".remove-recipe-btn").forEach(b => b.addEventListener("click", () => { const idx = parseInt(b.getAttribute("data-idx")); currentRecipe.splice(idx, 1); renderRecipeList(); }));
}

if (DOM.btnAddRecipe) DOM.btnAddRecipe.addEventListener("click", addRecipeItem);

function openProductModal(id = null) {
    if (!DOM.productForm || !DOM.modalProduct) return;
    DOM.productForm.reset(); currentRecipe = []; renderRecipeList(); populateRecipeRawSelect();
    if (id) {
        DOM.productModalTitle.textContent = "Editar Producto";
        const p = products.find(prod => prod.id === id);
        if (p) {
            DOM.prodId.value = p.id; DOM.prodCode.value = p.code; DOM.prodName.value = p.name;
            DOM.prodCategory.value = p.category; DOM.prodCost.value = p.cost; DOM.prodPrice.value = p.price;
            DOM.prodPrice2.value = p.price2 || ""; DOM.prodPrice3.value = p.price3 || "";
            DOM.prodTax.value = p.tax; DOM.prodStock.value = p.stock; DOM.prodMinstock.value = p.minStock;
            currentRecipe = (p.recipe || []).map(r => ({ ...r })); renderRecipeList();
        }
    } else {
        DOM.productModalTitle.textContent = "Registrar Nuevo Producto"; DOM.prodId.value = "";
    }
    DOM.modalProduct.classList.add("active");
}

if (DOM.btnCloseProductModal) DOM.btnCloseProductModal.addEventListener("click", () => DOM.modalProduct.classList.remove("active"));
if (DOM.btnCancelProductModal) DOM.btnCancelProductModal.addEventListener("click", () => DOM.modalProduct.classList.remove("active"));

if (DOM.productForm) {
    DOM.productForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.prodId.value;
        const data = {
            code: DOM.prodCode.value.trim(), name: DOM.prodName.value.trim(), category: DOM.prodCategory.value,
            price: parseFloat(DOM.prodPrice.value) || 0, price2: parseFloat(DOM.prodPrice2.value) || 0, price3: parseFloat(DOM.prodPrice3.value) || 0,
            cost: parseFloat(DOM.prodCost.value) || 0, stock: parseInt(DOM.prodStock.value) || 0, minStock: parseInt(DOM.prodMinstock.value) || 0,
            tax: DOM.prodTax.value, recipe: currentRecipe.map(r => ({ ...r }))
        };
        if (id) {
            const idx = products.findIndex(p => p.id === id);
            if (idx !== -1) { products[idx] = { ...products[idx], ...data }; }
        } else {
            data.id = "p" + Date.now(); products.push(data);
        }
        saveToStorage("pi_products", products); DOM.modalProduct.classList.remove("active"); renderInventoryTable(); renderPOSProducts(); populatePOSCategories();
    });
}

function deleteProduct(id) {
    if (!confirm("¿Eliminar este producto?")) return;
    products = products.filter(p => p.id !== id);
    saveToStorage("pi_products", products); renderInventoryTable(); renderPOSProducts(); populatePOSCategories();
}

// RAW MATERIALS
function renderRawMaterials() {
    if (!DOM.rawMaterialsTbody) return;
    DOM.rawMaterialsTbody.innerHTML = "";
    const keyword = DOM.rawSearchInput ? DOM.rawSearchInput.value.toLowerCase() : "";
    const filtered = rawMaterials.filter(r => r.name.toLowerCase().includes(keyword) || r.code.toLowerCase().includes(keyword));
    if (filtered.length === 0) { DOM.rawMaterialsTbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">Sin resultados.</td></tr>'; return; }
    filtered.forEach(r => {
        const isLow = r.stock <= r.minStock;
        const tr = document.createElement("tr");
        tr.innerHTML = '<td><strong>' + r.code + '</strong></td><td>' + r.name + '</td><td>' + r.unit + '</td><td>L ' + r.cost.toFixed(2) + '</td><td>' + r.stock + '</td><td>' + r.minStock + '</td><td><span class="badge ' + (isLow ? 'badge-danger' : 'badge-success') + '">' + (isLow ? 'Bajo' : 'OK') + '</span></td><td><div class="action-flex"><button class="btn btn-sm btn-outline edit-raw-btn" data-id="' + r.id + '"><i data-lucide="edit"></i></button><button class="btn btn-sm btn-danger delete-raw-btn" data-id="' + r.id + '"><i data-lucide="trash"></i></button></div></td>';
        DOM.rawMaterialsTbody.appendChild(tr);
    });
    document.querySelectorAll(".edit-raw-btn").forEach(b => b.addEventListener("click", () => openRawModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".delete-raw-btn").forEach(b => b.addEventListener("click", () => deleteRaw(b.getAttribute("data-id"))));
    safeCreateIcons();
}

if (DOM.rawSearchInput) DOM.rawSearchInput.addEventListener("input", renderRawMaterials);
if (DOM.btnAddRaw) DOM.btnAddRaw.addEventListener("click", () => openRawModal(null));

function openRawModal(id = null) {
    if (!DOM.rawForm || !DOM.modalRaw) return;
    DOM.rawForm.reset();
    if (id) {
        DOM.rawModalTitle.textContent = "Editar Materia Prima";
        const r = rawMaterials.find(m => m.id === id);
        if (r) { DOM.rawId.value = r.id; DOM.rawCode.value = r.code; DOM.rawName.value = r.name; DOM.rawUnit.value = r.unit; DOM.rawCost.value = r.cost; DOM.rawStock.value = r.stock; DOM.rawMinstock.value = r.minStock; }
    } else { DOM.rawModalTitle.textContent = "Registrar Materia Prima"; DOM.rawId.value = ""; }
    DOM.modalRaw.classList.add("active");
}

if (DOM.btnCloseRaw) DOM.btnCloseRaw.addEventListener("click", () => DOM.modalRaw.classList.remove("active"));
if (DOM.btnCancelRaw) DOM.btnCancelRaw.addEventListener("click", () => DOM.modalRaw.classList.remove("active"));

if (DOM.rawForm) {
    DOM.rawForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.rawId.value;
        const data = { code: DOM.rawCode.value.trim(), name: DOM.rawName.value.trim(), unit: DOM.rawUnit.value, cost: parseFloat(DOM.rawCost.value) || 0, stock: parseInt(DOM.rawStock.value) || 0, minStock: parseInt(DOM.rawMinstock.value) || 0 };
        if (id) { const idx = rawMaterials.findIndex(m => m.id === id); if (idx !== -1) rawMaterials[idx] = { ...rawMaterials[idx], ...data }; }
        else { data.id = "rm" + Date.now(); rawMaterials.push(data); }
        saveToStorage("pi_raw_materials", rawMaterials); DOM.modalRaw.classList.remove("active"); renderRawMaterials(); populateRecipeRawSelect();
    });
}

function deleteRaw(id) {
    if (!confirm("¿Eliminar esta materia prima?")) return;
    rawMaterials = rawMaterials.filter(m => m.id !== id);
    saveToStorage("pi_raw_materials", rawMaterials); renderRawMaterials(); populateRecipeRawSelect();
}

// ==========================================
// 8. TABLES MANAGEMENT
// ==========================================
function renderTables() {
    if (!DOM.tablesTbody) return;
    DOM.tablesTbody.innerHTML = "";
    const keyword = DOM.tableSearchInput ? DOM.tableSearchInput.value.toLowerCase() : "";
    const filtered = tables.filter(t => String(t.number).includes(keyword) || t.location.toLowerCase().includes(keyword));
    if (filtered.length === 0) { DOM.tablesTbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#888;padding:20px;">Sin resultados.</td></tr>'; return; }
    const activeStatuses = ["pendiente", "cocina", "producción", "listo"];
    filtered.forEach(t => {
        const tr = document.createElement("tr");
        const ocupada = orders.some(o => o.type === "table" && String(o.tableNumber) === String(t.number) && activeStatuses.includes(o.status));
        const estadoHtml = ocupada
            ? '<span style="color:#dc2626;font-weight:600;">Ocupada</span>'
            : '<span style="color:#16a34a;font-weight:600;">Disponible</span>';
        tr.innerHTML = '<td><strong>Mesa ' + t.number + '</strong></td><td>' + t.capacity + ' pers.</td><td>' + t.location + '</td><td>' + estadoHtml + '</td><td><div class="action-flex"><button class="btn btn-sm btn-outline edit-table-btn" data-id="' + t.id + '"><i data-lucide="edit"></i></button><button class="btn btn-sm btn-danger delete-table-btn" data-id="' + t.id + '"><i data-lucide="trash"></i></button></div></td>';
        DOM.tablesTbody.appendChild(tr);
    });
    document.querySelectorAll(".edit-table-btn").forEach(b => b.addEventListener("click", () => openTableModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".delete-table-btn").forEach(b => b.addEventListener("click", () => deleteTable(b.getAttribute("data-id"))));
    safeCreateIcons();
}

if (DOM.tableSearchInput) DOM.tableSearchInput.addEventListener("input", renderTables);
if (DOM.btnAddTable) DOM.btnAddTable.addEventListener("click", () => openTableModal(null));

function openTableModal(id = null) {
    if (!DOM.tableForm || !DOM.modalTable) return;
    DOM.tableForm.reset();
    if (id) {
        DOM.tableModalTitle.textContent = "Editar Mesa";
        const t = tables.find(tbl => tbl.id === id);
        if (t) { DOM.tableId.value = t.id; DOM.tableNumber.value = t.number; DOM.tableCapacity.value = t.capacity; DOM.tableLocation.value = t.location; }
    } else { DOM.tableModalTitle.textContent = "Registrar Nueva Mesa"; DOM.tableId.value = ""; }
    DOM.modalTable.classList.add("active");
}

if (DOM.btnCloseTable) DOM.btnCloseTable.addEventListener("click", () => DOM.modalTable.classList.remove("active"));
if (DOM.btnCancelTable) DOM.btnCancelTable.addEventListener("click", () => DOM.modalTable.classList.remove("active"));

if (DOM.tableForm) {
    DOM.tableForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.tableId.value;
        const data = { number: parseInt(DOM.tableNumber.value) || 0, capacity: parseInt(DOM.tableCapacity.value) || 0, location: DOM.tableLocation.value.trim() };
        if (id) { const idx = tables.findIndex(t => t.id === id); if (idx !== -1) tables[idx] = { ...tables[idx], ...data }; }
        else { data.id = "t" + Date.now(); tables.push(data); }
        saveToStorage("pi_tables", tables); DOM.modalTable.classList.remove("active"); renderTables(); populateTableSelect();
    });
}

function deleteTable(id) {
    if (!confirm("¿Eliminar esta mesa?")) return;
    tables = tables.filter(t => t.id !== id);
    saveToStorage("pi_tables", tables); renderTables(); populateTableSelect();
}

// ==========================================
// 9. WAITERS MANAGEMENT
// ==========================================
function renderWaiters() {
    if (!DOM.waitersTbody) return;
    DOM.waitersTbody.innerHTML = "";
    const keyword = DOM.waiterSearchInput ? DOM.waiterSearchInput.value.toLowerCase() : "";
    const filtered = waiters.filter(w => w.name.toLowerCase().includes(keyword) || w.phone.includes(keyword));
    if (filtered.length === 0) { DOM.waitersTbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#888;padding:20px;">Sin resultados.</td></tr>'; return; }
    filtered.forEach(w => {
        const tr = document.createElement("tr");
        tr.innerHTML = '<td><strong>' + w.name + '</strong></td><td>' + w.phone + '</td><td><span class="badge ' + (w.active ? 'badge-success' : 'badge-outline') + '">' + (w.active ? 'Activo' : 'Inactivo') + '</span></td><td><div class="action-flex"><button class="btn btn-sm btn-outline edit-waiter-btn" data-id="' + w.id + '"><i data-lucide="edit"></i></button><button class="btn btn-sm btn-danger delete-waiter-btn" data-id="' + w.id + '"><i data-lucide="trash"></i></button></div></td>';
        DOM.waitersTbody.appendChild(tr);
    });
    document.querySelectorAll(".edit-waiter-btn").forEach(b => b.addEventListener("click", () => openWaiterModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".delete-waiter-btn").forEach(b => b.addEventListener("click", () => deleteWaiter(b.getAttribute("data-id"))));
    safeCreateIcons();
}

if (DOM.waiterSearchInput) DOM.waiterSearchInput.addEventListener("input", renderWaiters);
if (DOM.btnAddWaiter) DOM.btnAddWaiter.addEventListener("click", () => openWaiterModal(null));

function openWaiterModal(id = null) {
    if (!DOM.waiterForm || !DOM.modalWaiter) return;
    DOM.waiterForm.reset();
    if (id) {
        DOM.waiterModalTitle.textContent = "Editar Mesero";
        const w = waiters.find(wtr => wtr.id === id);
        if (w) { DOM.waiterId.value = w.id; DOM.waiterName.value = w.name; DOM.waiterPhone.value = w.phone; }
    } else { DOM.waiterModalTitle.textContent = "Registrar Nuevo Mesero"; DOM.waiterId.value = ""; }
    DOM.modalWaiter.classList.add("active");
}

if (DOM.btnCloseWaiterModal) DOM.btnCloseWaiterModal.addEventListener("click", () => DOM.modalWaiter.classList.remove("active"));
if (DOM.btnCancelWaiterModal) DOM.btnCancelWaiterModal.addEventListener("click", () => DOM.modalWaiter.classList.remove("active"));

if (DOM.waiterForm) {
    DOM.waiterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.waiterId.value;
        const data = { name: DOM.waiterName.value.trim(), phone: DOM.waiterPhone.value.trim(), active: true };
        if (id) { const idx = waiters.findIndex(w => w.id === id); if (idx !== -1) waiters[idx] = { ...waiters[idx], ...data }; }
        else { data.id = "w" + Date.now(); waiters.push(data); }
        saveToStorage("pi_waiters", waiters); DOM.modalWaiter.classList.remove("active"); renderWaiters(); populateWaiterSelect();
    });
}

function deleteWaiter(id) {
    if (!confirm("¿Eliminar este mesero?")) return;
    waiters = waiters.filter(w => w.id !== id);
    saveToStorage("pi_waiters", waiters); renderWaiters(); populateWaiterSelect();
}

// ==========================================
// 9.5. DAILY PURCHASES
// ==========================================
var _purchasesShowHistory = false;

function renderDailyPurchases() {
    if (!DOM.purchasesTbody) return;
    DOM.purchasesTbody.innerHTML = "";
    var keyword = DOM.purchaseSearchInput ? DOM.purchaseSearchInput.value.toLowerCase() : "";
    var filtered = dailyPurchases.filter(function(p) {
        if (_purchasesShowHistory) return p.description.toLowerCase().includes(keyword) || p.date.includes(keyword);
        return !p.archived && !p.deleted && (p.description.toLowerCase().includes(keyword) || p.date.includes(keyword));
    });
    if (filtered.length === 0) {
        DOM.purchasesTbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">' + (_purchasesShowHistory ? 'No hay compras en el historial.' : 'No hay compras registradas hoy.') + '</td></tr>';
        updatePurchaseBadge();
        return;
    }
    filtered.sort(function(a, b) { return b.date.localeCompare(a.date) || b.id.localeCompare(a.id); });
    filtered.forEach(function(p) {
        var tr = document.createElement("tr");
        var estado = "";
        var claseFila = "";
        if (p.deleted) { estado = '<span style="color:#dc2626;font-size:11px;">Eliminado por ' + (p.deletedBy || "?") + '</span>'; claseFila = "opacity:0.5;"; }
        else if (p.archived) { estado = '<span style="color:#d97706;font-size:11px;">Cerrado</span>'; claseFila = "opacity:0.6;"; }
        else { estado = '<span style="color:#16a34a;font-size:11px;">Activo</span>'; }
        var creadoPor = p.createdBy || "-";
        var acciones = "";
        if (!p.archived && !p.deleted) {
            acciones = '<div class="action-flex"><button class="btn btn-sm btn-danger delete-purchase-btn" data-id="' + p.id + '"><i data-lucide="trash"></i></button></div>';
        } else {
            acciones = '<span style="font-size:11px;color:#888;">—</span>';
        }
        tr.style = claseFila;
        tr.innerHTML = '<td>' + p.date + '</td><td style="text-align:right;font-weight:bold;">L ' + parseFloat(p.amount).toFixed(2) + '</td><td>' + p.description + '</td><td style="font-size:12px;">' + creadoPor + '</td><td>' + estado + '</td><td>' + acciones + '</td>';
        DOM.purchasesTbody.appendChild(tr);
    });
    document.querySelectorAll(".delete-purchase-btn").forEach(function(b) { b.addEventListener("click", function() { deletePurchase(b.getAttribute("data-id")); }); });
    updatePurchaseBadge();
    safeCreateIcons();
}

function updatePurchaseBadge() {
    var badge = document.getElementById("purchase-showing-badge");
    if (!badge) return;
    var total = dailyPurchases.length;
    var active = dailyPurchases.filter(function(p) { return !p.archived && !p.deleted; }).length;
    if (_purchasesShowHistory) {
        badge.textContent = "Mostrando historial completo (" + total + " registros)";
    } else {
        badge.textContent = "Mostrando compras activas de hoy (" + active + " activas) — <a href='#' id='btn-show-purchase-history' style='color:var(--color-primary);'>Ver historial</a>";
        var link = document.getElementById("btn-show-purchase-history");
        if (link) link.addEventListener("click", function(e) { e.preventDefault(); _purchasesShowHistory = true; renderDailyPurchases(); });
    }
}

function openPurchaseModal(id) {
    if (!DOM.purchaseForm || !DOM.modalPurchase) return;
    DOM.purchaseForm.reset();
    var today = getHNDateString();
    if (DOM.purchaseDate) DOM.purchaseDate.value = today;
    if (id) {
        if (DOM.purchaseModalTitle) DOM.purchaseModalTitle.textContent = "Editar Compra";
        var p = dailyPurchases.find(function(px) { return px.id === id; });
        if (p) {
            if (DOM.purchaseId) DOM.purchaseId.value = p.id;
            if (DOM.purchaseAmount) DOM.purchaseAmount.value = p.amount;
            if (DOM.purchaseDescription) DOM.purchaseDescription.value = p.description;
            if (DOM.purchaseDate) DOM.purchaseDate.value = p.date;
        }
    } else {
        if (DOM.purchaseModalTitle) DOM.purchaseModalTitle.textContent = "Registrar Nueva Compra";
        if (DOM.purchaseId) DOM.purchaseId.value = "";
    }
    DOM.modalPurchase.classList.add("active");
}

function deletePurchase(id) {
    if (!confirm("¿Eliminar esta compra?")) return;
    var p = dailyPurchases.find(function(px) { return px.id === id; });
    if (!p) return;
    p.deleted = true;
    p.deletedBy = currentUser ? currentUser.username : "?";
    p.deletedAt = new Date().toISOString();
    saveToStorage("pi_daily_purchases", dailyPurchases);
    renderDailyPurchases();
    if (typeof updateCierreLiveArqueoPreview === "function") updateCierreLiveArqueoPreview();
}

if (DOM.btnClosePurchaseModal) DOM.btnClosePurchaseModal.addEventListener("click", function() { DOM.modalPurchase.classList.remove("active"); });
if (DOM.btnCancelPurchaseModal) DOM.btnCancelPurchaseModal.addEventListener("click", function() { DOM.modalPurchase.classList.remove("active"); });

if (DOM.purchaseForm) {
    DOM.purchaseForm.addEventListener("submit", function(e) {
        e.preventDefault();
        var id = DOM.purchaseId.value;
        var data = {
            amount: parseFloat(DOM.purchaseAmount.value) || 0,
            description: DOM.purchaseDescription.value.trim(),
            date: DOM.purchaseDate.value
        };
        if (id) {
            var idx = dailyPurchases.findIndex(function(p) { return p.id === id; });
            if (idx !== -1) dailyPurchases[idx] = { id: id, amount: data.amount, description: data.description, date: data.date, createdBy: dailyPurchases[idx].createdBy };
        } else {
            data.id = "p" + Date.now();
            data.createdBy = currentUser ? currentUser.username : "?";
            dailyPurchases.push(data);
        }
        saveToStorage("pi_daily_purchases", dailyPurchases);
        DOM.modalPurchase.classList.remove("active");
        renderDailyPurchases();
        if (typeof updateCierreLiveArqueoPreview === "function") updateCierreLiveArqueoPreview();
    });
}

if (DOM.purchaseSearchInput) DOM.purchaseSearchInput.addEventListener("input", renderDailyPurchases);
if (DOM.btnAddPurchase) DOM.btnAddPurchase.addEventListener("click", function() { openPurchaseModal(null); });

var btnToggleHistory = document.getElementById("btn-toggle-purchase-history");
if (btnToggleHistory) {
    btnToggleHistory.addEventListener("click", function() {
        _purchasesShowHistory = !_purchasesShowHistory;
        btnToggleHistory.innerHTML = _purchasesShowHistory ? '<i data-lucide="list"></i> Ver Activas' : '<i data-lucide="clock"></i> Ver Historial';
        if (typeof lucide !== "undefined") lucide.createIcons();
        renderDailyPurchases();
    });
}

// ==========================================
// 10. ORDERS / KANBAN
// ==========================================
function renderKanbanOrders() {
    if (!DOM.ordersPending) return;
    DOM.ordersPending.innerHTML = ""; DOM.ordersProduction.innerHTML = ""; DOM.ordersReady.innerHTML = ""; DOM.ordersDelivered.innerHTML = "";
    orders.forEach(o => {
        if (o.archived) return;
        const isTableOrder = o.type === "table";
        const prefix = isTableOrder ? '<span style="font-weight:700;color:var(--color-danger);">Mesa ' + o.tableNumber + '</span><br>' : "";
        const itemsHtml = isTableOrder && o.items ? o.items.map(i => '<span style="font-size:11px;">' + i.quantity + 'x ' + i.name + ' - L ' + (i.price * i.quantity).toFixed(2) + (i.diner ? ' <span class="badge">Com.' + i.diner + '</span>' : '') + '</span>').join("<br>") : "";
        const detailsHtml = isTableOrder ? '<div style="font-size:11px;background:#f1f5f9;padding:4px;margin:4px 0;">' + (itemsHtml || 'Sin items') + '</div>' : '<p style="font-size:12px;background:#f1f5f9;padding:4px;margin:6px 0;">' + (o.details || '') + '</p>';
        let statusOptions = "";
        if (isTableOrder) {
            statusOptions = '<option value="pendiente" ' + (o.status === 'pendiente' ? 'selected' : '') + '>Pendiente</option><option value="cocina" ' + (o.status === 'cocina' ? 'selected' : '') + '>En Cocina</option><option value="listo" ' + (o.status === 'listo' ? 'selected' : '') + '>Listo</option><option value="facturado" ' + (o.status === 'facturado' ? 'selected' : '') + '>Facturado</option>';
        } else {
            statusOptions = '<option value="pendiente" ' + (o.status === 'pendiente' ? 'selected' : '') + '>Pendiente</option><option value="producción" ' + (o.status === 'producción' ? 'selected' : '') + '>Producción</option><option value="listo" ' + (o.status === 'listo' ? 'selected' : '') + '>Listo</option><option value="entregado" ' + (o.status === 'entregado' ? 'selected' : '') + '>Entregado</option>';
        }
        let facturarBtn = "";
        if (isTableOrder && o.status === "listo") {
            const diners = [...new Set((o.items || []).map(i => i.diner).filter(Boolean))].sort();
            if (diners.length > 1) {
                facturarBtn = '<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;"><button class="btn btn-sm btn-outline btn-print-table-kitchen" data-id="' + o.id + '" style="flex:1;font-size:11px;"><i data-lucide="printer"></i> Comanda</button><button class="btn btn-sm btn-outline btn-print-table-bill" data-id="' + o.id + '" style="flex:1;font-size:11px;"><i data-lucide="receipt"></i> Cuenta</button><button class="btn btn-sm btn-success btn-bill-table" data-id="' + o.id + '" style="flex:1;font-size:11px;">Todo</button>' + diners.map(d => '<button class="btn btn-sm btn-outline btn-bill-diner" data-id="' + o.id + '" data-diner="' + d + '" style="flex:1;font-size:11px;">Com.' + d + '</button>').join("") + '</div>';
            } else {
                facturarBtn = '<div style="margin-top:4px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;"><button class="btn btn-sm btn-outline btn-print-table-kitchen" data-id="' + o.id + '" title="Imprimir Comanda"><i data-lucide="printer"></i></button><button class="btn btn-sm btn-outline btn-print-table-bill" data-id="' + o.id + '"><i data-lucide="receipt"></i> Cuenta</button><button class="btn btn-sm btn-success btn-bill-table" data-id="' + o.id + '"><i data-lucide="banknote"></i> Facturar</button></div>';
            }
        } else if (isTableOrder && o.status !== "facturado") {
            facturarBtn = '<div style="margin-top:4px;display:grid;grid-template-columns:1fr 1fr;gap:4px;"><button class="btn btn-sm btn-outline btn-print-table-kitchen" data-id="' + o.id + '"><i data-lucide="printer"></i> Comanda</button><button class="btn btn-sm btn-outline btn-print-table-bill" data-id="' + o.id + '"><i data-lucide="receipt"></i> Cuenta</button></div>';
        } else if (!isTableOrder) {
            facturarBtn = '<button class="btn btn-sm btn-primary print-special-order-btn" data-id="' + o.id + '" style="margin-top:6px;width:100%;"><i data-lucide="printer"></i> Imprimir Pedido</button>';
        }
        const cancelTableBtn = (isTableOrder && o.status !== "facturado")
            ? '<button class="btn btn-sm btn-danger btn-cancel-table-order" data-id="' + o.id + '" style="margin-top:4px;width:100%;"><i data-lucide="x-circle"></i> Cancelar Pedido</button>'
            : "";
        const editBtn = !isTableOrder ? '<button class="btn btn-sm btn-outline edit-order-btn" data-id="' + o.id + '"><i data-lucide="edit-2"></i></button>' : "";
        const card = document.createElement("div"); card.className = "order-kanban-card";
        card.innerHTML = prefix + '<strong>' + (isTableOrder ? '' : o.customer) + '</strong>' + (isTableOrder ? '' : '<br><small>Tel: ' + o.phone + '</small>') + detailsHtml + '<small>' + (isTableOrder ? 'Creado: ' + o.date : 'Entrega: ' + o.date) + '</small><br><strong>Total: L ' + o.total.toFixed(2) + '</strong>' + (o.advance > 0 ? '<br><small>Anticipo: L ' + o.advance.toFixed(2) + '</small>' : '') + '<div class="action-flex" style="margin-top:6px;"><select class="form-control status-change-select" data-id="' + o.id + '" style="flex:1;">' + statusOptions + '</select>' + editBtn + '</div>' + facturarBtn + cancelTableBtn;
        if (o.status === "pendiente") DOM.ordersPending.appendChild(card);
        else if (o.status === "cocina" || o.status === "producción") DOM.ordersProduction.appendChild(card);
        else if (o.status === "listo") DOM.ordersReady.appendChild(card);
        else if (o.status === "entregado" || o.status === "facturado") DOM.ordersDelivered.appendChild(card);
    });
    document.querySelectorAll(".status-change-select").forEach(s => s.addEventListener("change", (e) => {
        const ord = orders.find(o => o.id === s.getAttribute("data-id"));
        if (ord) {
            const prevStatus = ord.status;
            ord.status = e.target.value;
            if ((e.target.value === "cocina" || e.target.value === "producción") && prevStatus !== e.target.value) { ord.startedAt = new Date().toISOString(); }
            if (e.target.value === "listo" && (prevStatus === "cocina" || prevStatus === "producción")) {
                ord.completedAt = new Date().toISOString();
                if (ord.startedAt) ord.elapsedMinutes = Math.round((new Date(ord.completedAt) - new Date(ord.startedAt)) / 60000);
            }
            saveToStorage("pi_orders", orders); renderKanbanOrders(); populateTableSelect();
        }
    }));
    document.querySelectorAll(".edit-order-btn").forEach(b => b.addEventListener("click", () => openOrderModal(b.getAttribute("data-id"))));
    document.querySelectorAll(".print-special-order-btn").forEach(b => b.addEventListener("click", () => {
        const ord = orders.find(o => o.id === b.getAttribute("data-id"));
        if (ord) printHtmlContent(generateSpecialOrderPrintHTML(ord), "Pedido Especial");
    }));
    document.querySelectorAll(".btn-print-table-kitchen").forEach(b => b.addEventListener("click", () => {
        const ord = orders.find(o => o.id === b.getAttribute("data-id"));
        if (ord) printHtmlContent(generateTableOrderPrintHTML(ord), "Comanda Mesa " + ord.tableNumber);
    }));
    document.querySelectorAll(".btn-print-table-bill").forEach(b => b.addEventListener("click", () => {
        const ord = orders.find(o => o.id === b.getAttribute("data-id"));
        const billData = getTableOrderBillData(ord, null);
        if (billData) openCustomerBillModal(billData);
    }));
    document.querySelectorAll(".btn-cancel-table-order").forEach(b => b.addEventListener("click", () => cancelTableOrder(b.getAttribute("data-id"))));
    document.querySelectorAll(".btn-bill-table").forEach(b => b.addEventListener("click", () => billTableOrder(b.getAttribute("data-id"))));
    document.querySelectorAll(".btn-bill-diner").forEach(b => b.addEventListener("click", () => billTableOrder(b.getAttribute("data-id"), parseInt(b.getAttribute("data-diner")))));
    safeCreateIcons();
}

function cancelTableOrder(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    const msg = `¿Está seguro de cancelar el pedido de la Mesa ${order.tableNumber}?\n\nSe borrará el pedido de este panel y la mesa quedará disponible.`;
    if (!confirm(msg)) return;
    orders = orders.filter(o => o.id !== orderId);
    saveToStorage("pi_orders", orders);
    if (DOM._billingOrderId === orderId) {
        cart = [];
        if (DOM.cartDiscount) DOM.cartDiscount.value = 0;
        DOM._billingOrderId = null;
        DOM._billingTableNumber = null;
        DOM._billingDinerFilter = null;
        renderCart();
    }
    renderKanbanOrders();
    populateTableSelect();
    renderTables();
}

function billTableOrder(orderId, dinerFilter) {
    const order = orders.find(o => o.id === orderId);
    if (!order || !order.items) return;
    DOM._billingOrderId = null; DOM._billingDinerFilter = null; DOM._billingTableNumber = null;
    let items = order.items;
    if (dinerFilter) items = order.items.filter(i => i.diner === dinerFilter);
    cart = items.map(i => { const prod = products.find(p => p.id === i.productId); return prod ? { product: prod, quantity: i.quantity, type: "product", diner: i.diner || 1 } : null; }).filter(Boolean);
    if (DOM.posTableSelect) DOM.posTableSelect.value = order.tableNumber;
    DOM._billingTableNumber = order.tableNumber;
    DOM._billingOrderId = orderId;
    DOM._billingDinerFilter = dinerFilter || null;
    switchSection("pos");
    renderCart();
    calculateCartTotals();
    if (DOM.payModalTotalLabel && DOM.cartTotal) DOM.payModalTotalLabel.textContent = DOM.cartTotal.textContent;
    if (DOM.payCashReceived) DOM.payCashReceived.value = "";
    if (DOM.payCashChange) DOM.payCashChange.textContent = "L 0.00";
    if (DOM.modalPayment) DOM.modalPayment.classList.add("active");
}

if (DOM.btnAddOrder) DOM.btnAddOrder.addEventListener("click", () => openOrderModal(null));

function openOrderModal(orderId = null) {
    if (!DOM.orderForm || !DOM.modalOrder) return; DOM.orderForm.reset();
    if (orderId) {
        DOM.orderModalTitle.textContent = "Editar Encargo Especial";
        const o = orders.find(ord => ord.id === orderId);
        if (o) { DOM.orderId.value = o.id; DOM.orderCustomer.value = o.customer; DOM.orderPhone.value = o.phone; DOM.orderDate.value = o.date; DOM.orderTime.value = o.time; DOM.orderDetails.value = o.details; DOM.orderTotal.value = o.total; DOM.orderAdvance.value = o.advance; DOM.orderStatus.value = o.status; }
    } else { DOM.orderModalTitle.textContent = "Registrar Nuevo Pedido"; DOM.orderId.value = ""; DOM.orderStatus.value = "pendiente"; }
    DOM.modalOrder.classList.add("active");
}

if (DOM.btnCloseOrderModal) DOM.btnCloseOrderModal.addEventListener("click", () => DOM.modalOrder.classList.remove("active"));
if (DOM.btnCancelOrderModal) DOM.btnCancelOrderModal.addEventListener("click", () => DOM.modalOrder.classList.remove("active"));

document.getElementById("btn-print-order-modal")?.addEventListener("click", () => {
    const orderData = {
        customer: DOM.orderCustomer ? DOM.orderCustomer.value.trim() : "",
        phone: DOM.orderPhone ? DOM.orderPhone.value.trim() : "",
        date: DOM.orderDate ? DOM.orderDate.value : "",
        time: DOM.orderTime ? DOM.orderTime.value : "",
        details: DOM.orderDetails ? DOM.orderDetails.value.trim() : "",
        total: DOM.orderTotal ? parseFloat(DOM.orderTotal.value) || 0 : 0,
        advance: DOM.orderAdvance ? parseFloat(DOM.orderAdvance.value) || 0 : 0,
        status: DOM.orderStatus ? DOM.orderStatus.value : "pendiente"
    };
    if (!orderData.customer && !orderData.details) {
        alert("Complete al menos el cliente o los detalles del pedido para imprimir.");
        return;
    }
    printHtmlContent(generateSpecialOrderPrintHTML(orderData), "Pedido Especial");
});

function generateSpecialOrderPrintHTML(o) {
    if (!o) return "";
    const total = parseFloat(o.total) || 0;
    const advance = parseFloat(o.advance) || 0;
    const balance = Math.max(0, total - advance);
    const statusLabels = {
        "pendiente": "Pendiente por Iniciar",
        "producción": "En Preparación",
        "listo": "Listo para Servir",
        "entregado": "Entregado / Cerrado"
    };
    const statusText = statusLabels[o.status] || o.status || "";
    return `
<div style="text-align:center;margin-bottom:8px;">
    <h2 style="margin:0;font-size:15px;font-weight:bold;">${(config.companyName || "PIAZZA ITALIA").toUpperCase()}</h2>
    <p style="margin:2px 0;">RTN: ${config.companyRtn || ""}</p>
    <p style="margin:2px 0;font-size:10px;">${config.companyAddress || ""}</p>
</div>
<div style="border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;margin-bottom:6px;text-align:center;">
    <p style="margin:0;font-size:13px;font-weight:bold;">PEDIDO ESPECIAL / ENCARGO</p>
    <p style="margin:2px 0 0;font-size:10px;">Impreso: ${getHNDateString()} ${get24HourTime()}</p>
</div>
<div style="border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:6px;">
    <p style="margin:2px 0;"><strong>Cliente:</strong> ${o.customer || "-"}</p>
    <p style="margin:2px 0;"><strong>Teléfono:</strong> ${o.phone || "-"}</p>
    <p style="margin:2px 0;"><strong>Entrega:</strong> ${o.date || "-"} ${o.time || ""}</p>
    <p style="margin:2px 0;"><strong>Estado:</strong> ${statusText}</p>
</div>
<div style="border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:6px;">
    <p style="margin:2px 0;font-weight:bold;">Detalle del Encargo:</p>
    <p style="margin:2px 0;white-space:pre-wrap;">${o.details || "-"}</p>
</div>
<div style="text-align:right;margin-bottom:8px;">
    <p style="margin:2px 0;">Total del Encargo: <strong>L ${total.toFixed(2)}</strong></p>
    <p style="margin:2px 0;">Anticipo / Prima: <strong>L ${advance.toFixed(2)}</strong></p>
    <p style="margin:4px 0 2px;font-size:13px;font-weight:bold;">SALDO PENDIENTE: L ${balance.toFixed(2)}</p>
</div>
<div style="text-align:center;border-top:1px dashed #000;padding-top:6px;font-size:10px;">
    <p style="margin:2px 0;">${config.invoiceFooter || "¡Gracias por su preferencia!"}</p>
</div>`;
}

function generateTableOrderPrintHTML(o) {
    if (!o) return "";
    const itemsHtml = (o.items || []).map(i =>
        `<tr>
            <td style="font-weight:bold;">${i.quantity}x</td>
            <td>${i.name}${i.diner ? ` (Com.${i.diner})` : ""}</td>
            <td style="text-align:right;">L ${(i.price * i.quantity).toFixed(2)}</td>
        </tr>`
    ).join("");
    const totals = buildBillTotalsFromItems(
        (o.items || []).map(i => {
            const prod = products.find(p => p.id === i.productId);
            return { name: i.name, price: i.price, quantity: i.quantity, tax: i.tax || (prod ? prod.tax : "Exento") };
        }),
        0
    );
    return `
<div style="text-align:center;margin-bottom:8px;">
    <h2 style="margin:0;font-size:15px;font-weight:bold;">${(config.companyName || "PIAZZA ITALIA").toUpperCase()}</h2>
</div>
<div style="border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0;margin-bottom:6px;text-align:center;">
    <p style="margin:0;font-size:13px;font-weight:bold;">COMANDA — MESA ${o.tableNumber}</p>
    <p style="margin:2px 0 0;font-size:10px;">${o.date || getHNDateString()} ${o.time || get24HourTime()}</p>
</div>
<table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:6px;">
    <thead>
        <tr style="border-bottom:1px solid #000;">
            <th style="text-align:left;">Cant</th>
            <th style="text-align:left;">Producto</th>
            <th style="text-align:right;">Subt.</th>
        </tr>
    </thead>
    <tbody>${itemsHtml}</tbody>
</table>
<div style="border-top:1px dashed #000;padding-top:4px;text-align:right;">
    <p style="margin:2px 0;">Subtotal: L ${totals.subtotal.toFixed(2)}</p>
    <p style="margin:2px 0;">ISV: L ${totals.totalIsv.toFixed(2)}</p>
    <p style="margin:2px 0;font-weight:bold;font-size:13px;">TOTAL: L ${totals.total.toFixed(2)}</p>
</div>`;
}

if (DOM.orderForm) {
    DOM.orderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = DOM.orderId.value;
        const data = { customer: DOM.orderCustomer.value.trim(), phone: DOM.orderPhone.value.trim(), date: DOM.orderDate.value, time: DOM.orderTime.value, details: DOM.orderDetails.value.trim(), total: parseFloat(DOM.orderTotal.value) || 0, advance: parseFloat(DOM.orderAdvance.value) || 0, status: DOM.orderStatus.value };
        if (id) { const idx = orders.findIndex(o => o.id === id); if (idx !== -1) orders[idx] = { ...orders[idx], ...data }; }
        else { data.id = "o" + Date.now(); data.type = "special"; orders.push(data); }
        saveToStorage("pi_orders", orders); DOM.modalOrder.classList.remove("active"); renderKanbanOrders();
    });
}

document.getElementById("btn-close-day-orders")?.addEventListener("click", () => {
    let count = 0;
    orders.forEach(o => {
        if ((o.status === "entregado" || o.status === "facturado") && !o.archived) {
            o.archived = true;
            count++;
        }
    });
    if (count === 0) { alert("No hay pedidos finalizados para archivar."); return; }
    saveToStorage("pi_orders", orders);
    renderKanbanOrders();
    alert(count + " pedido(s) archivado(s).");
});

// ==========================================
// 11. INVOICES
// ==========================================
function renderInvoicesTable() {
    if (!DOM.invoicesTableTbody) return;
    DOM.invoicesTableTbody.innerHTML = "";
    const sorted = [...invoices].reverse();
    if (sorted.length === 0) { DOM.invoicesTableTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#888;padding:20px;">No hay facturas registradas.</td></tr>'; return; }
    sorted.forEach(inv => {
        const tr = document.createElement("tr");
        tr.innerHTML = '<td><strong>' + inv.invoiceNumber + '</strong></td><td>' + inv.date + '</td><td>' + inv.customerName + '</td><td>' + (inv.tableNumber ? 'Mesa ' + inv.tableNumber : '-') + '</td><td>L ' + inv.total.toFixed(2) + '</td><td><span class="badge ' + (inv.type === 'receipt' ? 'badge-outline' : 'badge-primary') + '">' + (inv.type === 'receipt' ? 'Recibo' : 'Factura') + '</span></td><td><div class="action-flex"><button class="btn btn-sm btn-outline view-inv-btn" data-id="' + inv.id + '"><i data-lucide="eye"></i></button></div></td>';
        DOM.invoicesTableTbody.appendChild(tr);
    });
    document.querySelectorAll(".view-inv-btn").forEach(b => b.addEventListener("click", () => viewInvoiceTicket(b.getAttribute("data-id"))));
    safeCreateIcons();
}

function viewInvoiceTicket(invoiceId) {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;
    if (DOM.pCompanyName) DOM.pCompanyName.textContent = config.companyName;
    if (DOM.pCompanyRtn) DOM.pCompanyRtn.textContent = "RTN: " + config.companyRtn;
    if (DOM.pCompanyAddress) DOM.pCompanyAddress.textContent = config.companyAddress;
    if (DOM.pCompanyEmail) DOM.pCompanyEmail.textContent = config.companyEmail || "";
    if (DOM.pInvoiceFooter) DOM.pInvoiceFooter.textContent = config.invoiceFooter || "¡Gracias por su preferencia!";
    if (DOM.pInvoiceNum) DOM.pInvoiceNum.textContent = inv.type === "receipt" ? "RECIBO: " + inv.invoiceNumber : "FACTURA: " + inv.invoiceNumber;
    if (DOM.pInvoiceDate) DOM.pInvoiceDate.textContent = inv.date + " " + inv.time;
    if (DOM.pCai && inv.cai) DOM.pCai.textContent = "CAI: " + inv.cai; else if (DOM.pCai) DOM.pCai.textContent = "";
    if (DOM.pRanges && inv.ranges) DOM.pRanges.textContent = "Rango: " + inv.ranges; else if (DOM.pRanges) DOM.pRanges.textContent = "";
    if (DOM.pDeadline && inv.deadline) DOM.pDeadline.textContent = "Vence: " + inv.deadline; else if (DOM.pDeadline) DOM.pDeadline.textContent = "";
    if (DOM.pCustomerName) DOM.pCustomerName.textContent = inv.customerName;
    if (DOM.pCustomerRtn) DOM.pCustomerRtn.textContent = "RTN: " + inv.customerRtn;
    if (DOM.pTableNumber) DOM.pTableNumber.textContent = inv.tableNumber ? "Mesa: " + inv.tableNumber : "";
    if (DOM.pWaiterName) DOM.pWaiterName.textContent = inv.waiterName ? "Mesero: " + inv.waiterName : "";
    if (DOM.pInvoiceItems) {
        DOM.pInvoiceItems.innerHTML = (inv.items || []).map(i => '<tr><td>' + i.quantity + '</td><td>' + i.name + '</td><td style="text-align:right;">' + i.price.toFixed(2) + '</td><td style="text-align:right;">' + (i.price * i.quantity).toFixed(2) + '</td></tr>').join("");
    }
    if (DOM.pSubtotal) DOM.pSubtotal.textContent = "L " + (inv.subtotal || 0).toFixed(2);
    if (DOM.pDiscount) DOM.pDiscount.textContent = "L " + (inv.discount || 0).toFixed(2);
    if (DOM.pExento) DOM.pExento.textContent = "L " + (inv.exento || 0).toFixed(2);
    if (DOM.pGravado) DOM.pGravado.textContent = "L " + ((inv.gravado15 || 0) + (inv.gravado18 || 0)).toFixed(2);
    if (DOM.pIsv) DOM.pIsv.textContent = "L " + (inv.totalIsv || 0).toFixed(2);
    if (DOM.pTotal) DOM.pTotal.textContent = "L " + (inv.total || 0).toFixed(2);
    if (DOM.pPaymentMethod) DOM.pPaymentMethod.textContent = inv.paymentMethod;
    if (DOM.pCashReceived) DOM.pCashReceived.textContent = inv.cashReceived ? "L " + inv.cashReceived.toFixed(2) : "";
    if (DOM.pCashChange) DOM.pCashChange.textContent = inv.cashChange ? "L " + inv.cashChange.toFixed(2) : "";
    if (DOM.modalInvoiceView) DOM.modalInvoiceView.classList.add("active");
    safeCreateIcons();
}

if (DOM.btnCloseInvoiceView) DOM.btnCloseInvoiceView.addEventListener("click", () => DOM.modalInvoiceView.classList.remove("active"));

if (DOM.btnPrintInvoice) {
    DOM.btnPrintInvoice.addEventListener("click", () => {
        const content = DOM.printInvoiceArea ? DOM.printInvoiceArea.innerHTML : "";
        if (!content) return;
        printHtmlContent(content, "Factura / Recibo");
    });
}

if (DOM.btnPrintInvoicePdf) {
    DOM.btnPrintInvoicePdf.addEventListener("click", () => {
        if (typeof html2pdf === "undefined") { alert("La librería PDF no está disponible."); return; }
        const el = DOM.printInvoiceArea;
        if (el) { html2pdf().set({ margin: 5, filename: 'factura.pdf', html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: [80, 297], orientation: 'portrait' } }).from(el).save(); }
    });
}

function buildBillTotalsFromItems(items, discountAmount = 0) {
    let subtotal = items.reduce((s, i) => s + (i.price * i.quantity), 0);
    let discount = Math.min(parseFloat(discountAmount) || 0, subtotal);
    let gravado15 = 0, gravado18 = 0, exento = 0;
    items.forEach(item => {
        const lt = item.price * item.quantity;
        if (item.tax === "15%") gravado15 += lt;
        else if (item.tax === "18%") gravado18 += lt;
        else exento += lt;
    });
    const isv15 = gravado15 * 0.15;
    const isv18 = gravado18 * 0.18;
    const totalIsv = isv15 + isv18;
    const total = subtotal - discount + totalIsv;
    return { subtotal, discount, exento, gravado15, gravado18, isv15, isv18, totalIsv, total };
}

function openCustomerBillModal(billData) {
    if (!billData || !billData.items || billData.items.length === 0) {
        alert("No hay productos para mostrar en la cuenta del cliente.");
        return;
    }
    const totals = billData.totals || buildBillTotalsFromItems(billData.items, billData.discount || 0);
    if (DOM.bCompanyName) DOM.bCompanyName.textContent = (config.companyName || "PIAZZA ITALIA").toUpperCase();
    if (DOM.bCompanyRtn) DOM.bCompanyRtn.textContent = "RTN: " + (config.companyRtn || "");
    if (DOM.bCompanyAddress) DOM.bCompanyAddress.textContent = config.companyAddress || "";
    if (DOM.bCompanyEmail) {
        DOM.bCompanyEmail.textContent = config.companyEmail || "";
        DOM.bCompanyEmail.style.display = config.companyEmail ? "" : "none";
    }
    if (DOM.bBillDate) DOM.bBillDate.textContent = "Fecha: " + getHNDateString() + " " + get24HourTime();
    if (DOM.bCustomerName) DOM.bCustomerName.textContent = "Cliente: " + (billData.customerName || "Consumidor Final");
    if (DOM.bTableNumber) {
        DOM.bTableNumber.textContent = billData.tableNumber ? "Mesa: " + billData.tableNumber : "";
        DOM.bTableNumber.style.display = billData.tableNumber ? "" : "none";
    }
    if (DOM.bWaiterName) {
        DOM.bWaiterName.textContent = billData.waiterName ? "Mesero: " + billData.waiterName : "";
        DOM.bWaiterName.style.display = billData.waiterName ? "" : "none";
    }
    if (DOM.bDinerLabel) {
        DOM.bDinerLabel.textContent = billData.dinerLabel || "";
        DOM.bDinerLabel.style.display = billData.dinerLabel ? "" : "none";
    }
    if (DOM.bBillItems) {
        DOM.bBillItems.innerHTML = billData.items.map(i =>
            '<tr><td>' + i.quantity + '</td><td>' + i.name + '</td><td style="text-align:right;">' + i.price.toFixed(2) + '</td><td style="text-align:right;">' + (i.price * i.quantity).toFixed(2) + '</td></tr>'
        ).join("");
    }
    if (DOM.bSubtotal) DOM.bSubtotal.textContent = "L " + (totals.subtotal || 0).toFixed(2);
    if (DOM.bDiscount) DOM.bDiscount.textContent = "L " + (totals.discount || 0).toFixed(2);
    if (DOM.bDiscountRow) DOM.bDiscountRow.style.display = (totals.discount || 0) > 0 ? "" : "none";
    if (DOM.bExento) DOM.bExento.textContent = "L " + (totals.exento || 0).toFixed(2);
    if (DOM.bGravado) DOM.bGravado.textContent = "L " + ((totals.gravado15 || 0) + (totals.gravado18 || 0)).toFixed(2);
    if (DOM.bIsv) DOM.bIsv.textContent = "L " + (totals.totalIsv || 0).toFixed(2);
    if (DOM.bTotal) DOM.bTotal.textContent = "L " + (totals.total || 0).toFixed(2);
    if (DOM.bBillFooter) DOM.bBillFooter.textContent = config.invoiceFooter || "¡Gracias por su preferencia!";
    if (DOM.modalBillView) DOM.modalBillView.classList.add("active");
    safeCreateIcons();
}

function getPOSCustomerBillData(dinerFilter = null) {
    const priceType = DOM.posPriceType ? DOM.posPriceType.value : "price";
    const waiterId = DOM.posWaiterSelect ? DOM.posWaiterSelect.value : "";
    const waiterName = waiterId ? (waiters.find(w => w.id === waiterId)?.name || "") : "";
    const tableNum = DOM._billingTableNumber || (DOM.posTableSelect && DOM.posTableSelect.value ? parseInt(DOM.posTableSelect.value) : null);
    const customerName = (DOM.posCustomerName && DOM.posCustomerName.value.trim()) ? DOM.posCustomerName.value.trim() : "Consumidor Final";

    if (cart.length > 0) {
        const filteredCart = dinerFilter ? cart.filter(i => (i.diner || 1) === dinerFilter) : cart;
        if (filteredCart.length === 0) return null;
        const items = filteredCart.map(i => ({
            name: i.product.name,
            price: i.product[priceType] || i.product.price,
            quantity: i.quantity,
            tax: i.product.tax || "Exento"
        }));
        let totals;
        if (dinerFilter && DOM._paymentDinerData) {
            totals = DOM._paymentDinerData;
        } else if (dinerFilter) {
            const allTotal = cart.reduce((s, i) => s + ((i.product[priceType] || i.product.price) * i.quantity), 0);
            const sub = items.reduce((s, i) => s + (i.price * i.quantity), 0);
            const rawDisc = DOM.cartDiscount ? parseFloat(DOM.cartDiscount.value) || 0 : 0;
            const disc = Math.min(rawDisc, allTotal) * Math.min(sub / (allTotal || 1), 1);
            totals = buildBillTotalsFromItems(items, disc);
        } else {
            calculateCartTotals();
            totals = DOM._cartTaxData;
        }
        const activeDiner = dinerFilter || DOM._billingDinerFilter || null;
        return {
            items,
            totals,
            customerName,
            tableNumber: tableNum,
            waiterName,
            dinerLabel: activeDiner ? "Comensal #" + activeDiner : ""
        };
    }

    if (tableNum) {
        const tableOrder = orders.find(o => o.tableNumber === tableNum && o.type === "table" && o.status !== "facturado" && !o.archived);
        if (tableOrder && tableOrder.items && tableOrder.items.length > 0) {
            return getTableOrderBillData(tableOrder, dinerFilter);
        }
    }
    return null;
}

function getTableOrderBillData(order, dinerFilter = null) {
    if (!order || !order.items) return null;
    const filtered = dinerFilter ? order.items.filter(i => i.diner === dinerFilter) : order.items;
    if (filtered.length === 0) return null;
    const items = filtered.map(i => {
        const prod = products.find(p => p.id === i.productId);
        return {
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            tax: i.tax || (prod ? prod.tax : "Exento")
        };
    });
    return {
        items,
        totals: buildBillTotalsFromItems(items, 0),
        customerName: "Mesa " + order.tableNumber,
        tableNumber: order.tableNumber,
        waiterName: "",
        dinerLabel: dinerFilter ? "Comensal #" + dinerFilter : ""
    };
}

if (DOM.btnCloseBillView) DOM.btnCloseBillView.addEventListener("click", () => DOM.modalBillView.classList.remove("active"));
if (DOM.btnCloseBillFooter) DOM.btnCloseBillFooter.addEventListener("click", () => DOM.modalBillView.classList.remove("active"));

if (DOM.btnPrintBill) {
    DOM.btnPrintBill.addEventListener("click", () => {
        const content = DOM.printBillArea ? DOM.printBillArea.innerHTML : "";
        if (!content) return;
        printHtmlContent(content, "Cuenta del Cliente");
    });
}

if (DOM.btnPrintBillPdf) {
    DOM.btnPrintBillPdf.addEventListener("click", () => {
        if (typeof html2pdf === "undefined") { alert("La librería PDF no está disponible."); return; }
        const el = DOM.printBillArea;
        if (el) { html2pdf().set({ margin: 5, filename: `cuenta_cliente_${getHNDateString()}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: [80, 297], orientation: 'portrait' } }).from(el).save(); }
    });
}

// ==========================================
// 12. CHARTS (Chart.js)
// ==========================================
function initCharts() {
    if (typeof Chart === "undefined") return;
    const today = getHNDateString();
    const actionsToday = invoices.filter(inv => inv.date === today && !inv.closureId);

    if (weeklySalesChart) { weeklySalesChart.destroy(); weeklySalesChart = null; }
    const ctxWeekly = document.getElementById("chart-sales-weekly");
    if (ctxWeekly) {
        const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
        const weekData = days.map((_, idx) => {
            const d = new Date(); d.setDate(d.getDate() - (6 - idx));
            const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            return invoices.filter(inv => inv.date === ds).reduce((s, inv) => s + inv.total, 0);
        });
        weeklySalesChart = new Chart(ctxWeekly, {
            type: 'bar',
            data: { labels: days, datasets: [{ label: 'Ventas (L)', data: weekData, backgroundColor: 'hsl(350, 75%, 45%)', borderRadius: 6 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => 'L' + v } } } }
        });
    }

    if (categoriesPieChart) { categoriesPieChart.destroy(); categoriesPieChart = null; }
    const ctxPie = document.getElementById("chart-categories-pie");
    if (ctxPie) {
        const catSales = {};
        actionsToday.forEach(inv => (inv.items || []).forEach(i => { if (!catSales[i.name]) catSales[i.name] = 0; catSales[i.name] += i.quantity * i.price; }));
        const labels = Object.keys(catSales).slice(0, 8);
        const data = labels.map(l => catSales[l]);
        const colors = ['#d32f2f', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
        categoriesPieChart = new Chart(ctxPie, {
            type: 'doughnut',
            data: { labels: labels.length ? labels : ['Sin datos'], datasets: [{ data: labels.length ? data : [1], backgroundColor: colors.slice(0, labels.length || 1) }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { font: { size: 10 } } } } }
        });
    }
}

function populateMonthlyStatsMonths() {
    const sel = DOM.monthlyStatsSelect;
    if (!sel) return;
    const invoiceMonths = invoices.map(i => i.date ? i.date.substring(0, 7) : "");
    const purchaseMonths = dailyPurchases.filter(p => !p.deleted).map(p => p.date ? p.date.substring(0, 7) : "");
    const months = [...new Set([...invoiceMonths, ...purchaseMonths])].filter(Boolean).sort().reverse();
    sel.innerHTML = '<option value="">-- Seleccione --</option>' + months.map(m => {
        const parts = m.split('-');
        const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
        return '<option value="' + m + '">' + d.toLocaleDateString("es-HN", { year: 'numeric', month: 'long' }) + '</option>';
    }).join("");
}

window._monthlyReportData = null;

function updateMonthlyStats(month) {
    if (!month) return;
    const filteredInvoices = invoices.filter(i => i.date && i.date.startsWith(month));
    const totalSales = filteredInvoices.reduce((s, i) => s + i.total, 0);
    const count = filteredInvoices.length;

    // Obtener TODOS los gastos del mes (no eliminados, incluidos archivados)
    const monthPurchases = dailyPurchases.filter(p => !p.deleted && p.date && p.date.startsWith(month));
    const totalExpenses = monthPurchases.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    const netProfit = totalSales - totalExpenses;

    if (DOM.monthlyStatTotal) DOM.monthlyStatTotal.textContent = "L " + totalSales.toFixed(2);
    if (DOM.monthlyStatCount) DOM.monthlyStatCount.textContent = count + " Facturas";
    if (DOM.monthlyStatExpenses) DOM.monthlyStatExpenses.textContent = "-L " + totalExpenses.toFixed(2);
    if (DOM.monthlyStatNet) {
        DOM.monthlyStatNet.textContent = (netProfit >= 0 ? "L " : "-L ") + Math.abs(netProfit).toFixed(2);
        DOM.monthlyStatNet.style.color = netProfit >= 0 ? "#16a34a" : "#dc2626";
    }

    const parts = month.split('-');
    const dObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
    const monthTitle = dObj.toLocaleDateString("es-HN", { year: 'numeric', month: 'long' });

    const d = generateCierreData(filteredInvoices, monthPurchases, null);
    const html = generateCierreHTML(filteredInvoices, d, { title: `REPORTE MENSUAL: ${monthTitle.toUpperCase()}` });

    window._monthlyReportData = {
        title: `Reporte_Mensual_${month}`,
        month: month,
        data: d,
        invoices: filteredInvoices,
        purchases: monthPurchases,
        html: html
    };
}

if (DOM.btnViewMonthlyDetails) {
    DOM.btnViewMonthlyDetails.addEventListener("click", () => {
        if (!window._monthlyReportData) { alert("Seleccione un mes primero."); return; }
        if (DOM.modalMonthlyStats) DOM.modalMonthlyStats.classList.remove("active");
        window._lastGeneratedReport = window._monthlyReportData;
        const inlineArea = document.getElementById("reporte-inline-area");
        const inlineContent = document.getElementById("reporte-inline-content");
        const inlineTitle = document.getElementById("reporte-inline-title");
        if (inlineArea) inlineArea.style.display = "block";
        if (inlineTitle) inlineTitle.textContent = window._monthlyReportData.title;
        if (inlineContent) inlineContent.innerHTML = window._monthlyReportData.html;
        switchSection("reports");
        inlineArea?.scrollIntoView({ behavior: 'smooth' });
        safeCreateIcons();
    });
}

if (DOM.btnDownloadMonthlyExcel) {
    DOM.btnDownloadMonthlyExcel.addEventListener("click", () => {
        if (!window._monthlyReportData) { alert("Seleccione un mes primero."); return; }
        exportReportToExcel(window._monthlyReportData, `reporte_mensual_${window._monthlyReportData.month}.csv`);
    });
}

if (DOM.btnDownloadMonthlyPdf) {
    DOM.btnDownloadMonthlyPdf.addEventListener("click", () => {
        if (!window._monthlyReportData || !window._monthlyReportData.html) { alert("Seleccione un mes primero."); return; }
        exportHtmlToPdf(window._monthlyReportData.html, `reporte_mensual_${window._monthlyReportData.month}.pdf`);
    });
}

// ==========================================
// 12a. SETTINGS FORM
// ==========================================
function loadSettingsFormValues() {
    if (DOM.setCompanyName) DOM.setCompanyName.value = config.companyName || "";
    if (DOM.setCompanyRtn) DOM.setCompanyRtn.value = config.companyRtn || "";
    if (DOM.setCompanyAddress) DOM.setCompanyAddress.value = config.companyAddress || "";
    if (DOM.setCompanyEmail) DOM.setCompanyEmail.value = config.companyEmail || "";
    if (DOM.setInvoiceFooter) DOM.setInvoiceFooter.value = config.invoiceFooter || "";
    if (DOM.setCai) DOM.setCai.value = config.cai || "";
    if (DOM.setRangeStart) DOM.setRangeStart.value = config.rangeStart || "";
    if (DOM.setRangeEnd) DOM.setRangeEnd.value = config.rangeEnd || "";
    if (DOM.setDeadline) DOM.setDeadline.value = config.deadline || "";
    loadFirebaseConfigFields();
    updateFirebaseUI();
}

if (DOM.settingsForm) {
    DOM.settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        config.companyName = DOM.setCompanyName.value.trim(); config.companyRtn = DOM.setCompanyRtn.value.trim();
        config.companyAddress = DOM.setCompanyAddress.value.trim(); config.companyEmail = DOM.setCompanyEmail ? DOM.setCompanyEmail.value.trim() : "";
        config.invoiceFooter = DOM.setInvoiceFooter ? DOM.setInvoiceFooter.value.trim() : "";
        config.cai = DOM.setCai.value.trim();
        config.rangeStart = DOM.setRangeStart.value.trim(); config.rangeEnd = DOM.setRangeEnd.value.trim(); config.deadline = DOM.setDeadline.value;
        saveToStorage("pi_config", config); alert("Configuración guardada correctamente.");
    });
}

// Firebase config handlers
const fbStatus = document.getElementById("fb-status");
function setFbStatus(msg, ok) { if (fbStatus) { fbStatus.textContent = msg; fbStatus.style.color = ok ? "#16a34a" : "#dc2626"; } }

const btnSaveFb = document.getElementById("btn-save-firebase-config");
const btnTestFb = document.getElementById("btn-test-firebase");
const btnClearFb = document.getElementById("btn-clear-firebase");

function updateFirebaseUI() {
    if (firebaseReady && firestoreDb) {
        if (btnSaveFb) { btnSaveFb.className = "btn btn-success"; btnSaveFb.innerHTML = '<i data-lucide="cloud-off"></i> Desconectar'; }
        if (btnTestFb) btnTestFb.style.display = "none";
        if (btnClearFb) btnClearFb.style.display = "none";
        setFbStatus("✓ Conectado a Firebase Firestore", true);
        if (typeof lucide !== "undefined") lucide.createIcons();
    } else {
        if (btnSaveFb) { btnSaveFb.className = "btn btn-primary"; btnSaveFb.innerHTML = '<i data-lucide="cloud"></i> Guardar Conexión'; }
        if (btnTestFb) btnTestFb.style.display = "";
        if (btnClearFb) btnClearFb.style.display = "";
        if (typeof lucide !== "undefined") lucide.createIcons();
    }
}

btnSaveFb?.addEventListener("click", async () => {
    // If already connected, disconnect
    if (firebaseReady && firestoreDb) {
        if (!confirm("¿Desconectar Firebase? Los datos locales no se verán afectados.")) return;
        if (typeof unlistenFirebase === "function") unlistenFirebase();
        saveToStorage("pi_firebase_config", null);
        firebaseConfigData = null;
        firebaseReady = false;
        firestoreDb = null;
        firebaseApp = null;
        try { var ex = firebase.app("piazzaItalia"); if (ex) ex.delete().catch(function(){}); } catch (ed) {}
        updateFirebaseUI();
        return;
    }
    const cfg = {
        apiKey: document.getElementById("fb-api-key")?.value?.trim() || "",
        authDomain: document.getElementById("fb-auth-domain")?.value?.trim() || "",
        projectId: document.getElementById("fb-project-id")?.value?.trim() || "",
        storageBucket: document.getElementById("fb-storage-bucket")?.value?.trim() || "",
        messagingSenderId: document.getElementById("fb-messaging-sender-id")?.value?.trim() || "",
        appId: document.getElementById("fb-app-id")?.value?.trim() || ""
    };
    if (!cfg.apiKey || !cfg.projectId) { setFbStatus("Ingrese al menos API Key y Project ID.", false); return; }
    window._fbLastError = "";
    saveToStorage("pi_firebase_config", cfg);
    firebaseConfigData = cfg;
    const ok = initFirebase(cfg);
    if (ok) {
        setFbStatus("✓ Conectado a Firebase Firestore", true);
        updateFirebaseUI();
    } else {
        var errMsg = window._fbLastError || "";
        setFbStatus("✗ Error: " + (errMsg || "Verifique los datos e intente de nuevo."), false);
    }
});

btnTestFb?.addEventListener("click", async () => {
    if (firebaseReady && firestoreDb) {
        setFbStatus("✓ Ya está conectado.", true);
        return;
    }
    const cfg = {
        apiKey: document.getElementById("fb-api-key")?.value?.trim() || firebaseConfigData?.apiKey || "",
        projectId: document.getElementById("fb-project-id")?.value?.trim() || firebaseConfigData?.projectId || "",
        authDomain: document.getElementById("fb-auth-domain")?.value?.trim() || "",
        storageBucket: document.getElementById("fb-storage-bucket")?.value?.trim() || "",
        messagingSenderId: document.getElementById("fb-messaging-sender-id")?.value?.trim() || "",
        appId: document.getElementById("fb-app-id")?.value?.trim() || ""
    };
    if (!cfg.apiKey || !cfg.projectId) { setFbStatus("Ingrese API Key y Project ID primero.", false); return; }
    setFbStatus("Conectando...", true);
    window._fbLastError = "";
    const ok = initFirebase(cfg);
    if (!ok) {
        var errMsg = window._fbLastError || "";
        setFbStatus("✗ Error: " + (errMsg || "Verifique los datos."), false);
        return;
    }
    const data = await loadFirebaseData();
    if (data !== null) {
        setFbStatus("✓ Conexión exitosa. Datos sincronizados desde la nube.", true);
        await applyFirebaseData(data);
        updateFirebaseUI();
    } else {
        setFbStatus("✓ Conexión exitosa. No hay datos en la nube aún.", true);
        updateFirebaseUI();
    }
});

btnClearFb?.addEventListener("click", () => {
    if (!confirm("¿Eliminar la configuración de Firebase? Los datos locales no se verán afectados.")) return;
    if (typeof unlistenFirebase === "function") unlistenFirebase();
    saveToStorage("pi_firebase_config", null);
    firebaseConfigData = null;
    firebaseReady = false;
    firestoreDb = null;
    firebaseApp = null;
    try { var ex = firebase.app("piazzaItalia"); if (ex) ex.delete().catch(function(){}); } catch (ed) {}
    updateFirebaseUI();
    document.querySelectorAll("#fb-api-key, #fb-auth-domain, #fb-project-id, #fb-storage-bucket, #fb-messaging-sender-id, #fb-app-id").forEach(function(el) { el.value = ""; });
});

// ==========================================
// 13. RUNTIME BOOTSTRAP INITIALIZATION
// ==========================================

// Load Firebase config from Settings form fields
function loadFirebaseConfigFields() {
    if (!firebaseConfigData) return;
    const fields = ["fb-api-key", "fb-auth-domain", "fb-project-id", "fb-storage-bucket", "fb-messaging-sender-id", "fb-app-id"];
    const map = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
    fields.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && firebaseConfigData[map[i]]) el.value = firebaseConfigData[map[i]];
    });
}
loadFirebaseConfigFields();
updateFirebaseUI();

// Try Firebase if configured
(async function tryFirebase() {
    var cfg = null;
    if (firebaseConfigData && firebaseConfigData.apiKey && firebaseConfigData.projectId) {
        cfg = firebaseConfigData;
    } else {
        var apiKey = document.getElementById("fb-api-key")?.value?.trim();
        var projectId = document.getElementById("fb-project-id")?.value?.trim();
        if (apiKey && projectId) {
            cfg = {
                apiKey: apiKey,
                authDomain: document.getElementById("fb-auth-domain")?.value?.trim() || "",
                projectId: projectId,
                storageBucket: document.getElementById("fb-storage-bucket")?.value?.trim() || "",
                messagingSenderId: document.getElementById("fb-messaging-sender-id")?.value?.trim() || "",
                appId: document.getElementById("fb-app-id")?.value?.trim() || ""
            };
            saveToStorage("pi_firebase_config", cfg);
            firebaseConfigData = cfg;
        }
    }
    if (cfg) {
        const ok = initFirebase(firebaseConfigData);
        if (ok) {
            updateFirebaseUI();
            const data = await loadFirebaseData();
            if (data) {
                await applyFirebaseData(data);
                orders.forEach(function(o) { if (o.date === "2026-05-24") o.date = getHNDateString(); });
                // Re-render with Firebase data
                if (currentUser) {
                    if (DOM.modalLogin) DOM.modalLogin.style.display = "none";
                    updateSidebarUser();
                    filterNavByRole();
                    switchSection(currentUser.role === "admin" ? "dashboard" : "pos");
                } else {
                    if (DOM.modalLogin) DOM.modalLogin.style.display = "flex";
                    switchSection("pos");
                    filterNavByRole();
                    updateSidebarUser();
                }
                renderCart();
                updateDashboardStats();
                initCharts();
                updateFirebaseUI();
            }
        }
    }
})();

if (currentUser) {
    if (DOM.modalLogin) DOM.modalLogin.style.display = "none";
    updateSidebarUser();
    filterNavByRole();
    switchSection(currentUser.role === "admin" ? "dashboard" : "pos");
} else {
    if (DOM.modalLogin) DOM.modalLogin.style.display = "flex";
    switchSection("pos");
    filterNavByRole();
    updateSidebarUser();
}
renderCart();
updateClock();
safeCreateIcons();
updateFirebaseUI();