// Firebase integration for Piazza Italia
// Loaded before app.js

// ==========================================
// STATE
// ==========================================
let firebaseConfigData = null;
let firebaseApp = null;
let firestoreDb = null;
let firebaseReady = false;
let firebaseLoading = false;
let _firebaseUnsubscribe = null;
let _lastDataStr = "";

// Load config from localStorage
try {
    const v = localStorage.getItem("pi_firebase_config");
    firebaseConfigData = v ? JSON.parse(v) : null;
} catch (e) { firebaseConfigData = null; }

// ==========================================
// INIT
// ==========================================
function initFirebase(cfg) {
    if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
    try {
        if (typeof firebase === "undefined") return false;
        if (typeof firebase.firestore !== "function") {
            console.warn("Firebase Firestore compat no está cargado");
            return false;
        }
        var app;
        try {
            app = firebase.app("piazzaItalia");
        } catch (e) {
            app = firebase.initializeApp({
                apiKey: cfg.apiKey,
                authDomain: cfg.authDomain || cfg.projectId + ".firebaseapp.com",
                projectId: cfg.projectId,
                storageBucket: cfg.storageBucket || cfg.projectId + ".appspot.com",
                messagingSenderId: cfg.messagingSenderId || "",
                appId: cfg.appId || ""
            }, "piazzaItalia");
        }
        firebaseApp = app;
        firestoreDb = firebase.firestore(app);
        try { firestoreDb.settings({ merge: true }); } catch (es) {}
        firebaseReady = true;
        listenFirebase();
        return true;
    } catch (e) {
        console.warn("Firebase init error:", e);
        firebaseReady = false;
        window._fbLastError = e.message || String(e);
        return false;
    }
}

function listenFirebase() {
    if (!firebaseReady || !firestoreDb) return;
    if (_firebaseUnsubscribe) { _firebaseUnsubscribe(); _firebaseUnsubscribe = null; }
    _firebaseUnsubscribe = firestoreDb.collection("piazza_italia").doc("data").onSnapshot(function(doc) {
        if (!doc.exists) return;
        var fbData = doc.data();
        var dataStr = JSON.stringify(fbData);
        if (dataStr === _lastDataStr) {
            return; // Skip if no real data change occurred (prevents feedback loops)
        }
        _lastDataStr = dataStr;
        
        window.isApplyingRemoteUpdate = true;
        if (window.applyFirebaseDataCallback) {
            window.applyFirebaseDataCallback(fbData);
        }
        if (window._onFirebaseUpdate) {
            window._onFirebaseUpdate(fbData);
        }
        window.isApplyingRemoteUpdate = false;
    }, function(err) {
        console.warn("Firebase snapshot error:", err);
    });
}

function unlistenFirebase() {
    if (_firebaseUnsubscribe) { _firebaseUnsubscribe(); _firebaseUnsubscribe = null; }
}

async function loadFirebaseData() {
    if (!firebaseReady || !firestoreDb) return null;
    firebaseLoading = true;
    try {
        const doc = await firestoreDb.collection("piazza_italia").doc("data").get();
        firebaseLoading = false;
        return doc.exists ? doc.data() : null;
    } catch (e) { console.warn("Firebase load error:", e); firebaseLoading = false; return null; }
}

async function saveToFirebase(data) {
    if (!firebaseReady || !firestoreDb) return;
    try {
        await firestoreDb.collection("piazza_italia").doc("data").set(data, { merge: true });
    } catch (e) { console.warn("Firebase save error:", e); }
}

async function applyFirebaseData(fbData) {
    if (!fbData) return;
    if (window.applyFirebaseDataCallback) {
        window.applyFirebaseDataCallback(fbData);
    }
}

// Wrap saveToStorage to sync to Firebase
let _origSaveToStorage = null;
function enableFirebaseSync() {
    if (typeof saveToStorage !== "function") return;
    _origSaveToStorage = saveToStorage;
    saveToStorage = function(key, data) {
        _origSaveToStorage(key, data);
        if (firebaseReady && firestoreDb && !firebaseLoading && !window.isApplyingRemoteUpdate) {
            var fieldKey = key.replace("pi_", "");
            
            // Update _lastDataStr locally first to avoid re-triggering our own updates
            try {
                let currentData = {};
                if (_lastDataStr) currentData = JSON.parse(_lastDataStr);
                currentData[fieldKey] = data;
                _lastDataStr = JSON.stringify(currentData);
            } catch (e) {}
            
            var fbPayload = {};
            fbPayload[fieldKey] = data;
            saveToFirebase(fbPayload);
        }
    };
}
