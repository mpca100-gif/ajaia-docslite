// DocsLite — lightweight Google-Docs-inspired editor (Ajaia assignment)
// Seeded users (mock auth): switch user in the header to test sharing.
const SEEDED_USERS = [
  { id: "siddharth", name: "Siddharth (owner)", email: "siddharth@docslite.demo" },
  { id: "priya", name: "Priya Sharma", email: "priya@docslite.demo" },
  { id: "rahul", name: "Rahul Verma", email: "rahul@docslite.demo" },
];
const STORE_KEY = "docslite-v1";

function seedState() {
  return {
    currentUser: "siddharth",
    docs: [
      {
        id: "doc-welcome", title: "Welcome to DocsLite", owner: "siddharth",
        sharedWith: ["priya"],
        content: "<h1>Welcome</h1><p>This document is <b>owned by Siddharth</b> and shared with Priya. Switch the user in the header to see it under <i>Shared with me</i>.</p>",
        updatedAt: Date.now(),
      },
    ],
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through to seed */ }
  const s = seedState(); saveState(s); return s;
}
function saveState(s) { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }

// Pure helpers (also unit-tested in tests/test_app.js via the same logic)
function ownedDocs(state, userId) { return state.docs.filter(d => d.owner === userId); }
function sharedDocs(state, userId) {
  return state.docs.filter(d => d.owner !== userId && d.sharedWith.includes(userId));
}
function canAccess(doc, userId) { return doc.owner === userId || doc.sharedWith.includes(userId); }
function grantAccess(doc, userId) {
  if (doc.owner === userId || doc.sharedWith.includes(userId)) return false;
  doc.sharedWith.push(userId); return true;
}
function textToHtml(text) {
  return text.split(/\n{2,}/).map(p =>
    "<p>" + p.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>") + "</p>"
  ).join("");
}
function markdownToHtml(md) {
  return md.split(/\n/).map(line => {
    if (line.startsWith("# ")) return "<h1>" + line.slice(2) + "</h1>";
    if (line.startsWith("## ")) return "<h2>" + line.slice(3) + "</h2>";
    if (line.startsWith("- ")) return "<ul><li>" + line.slice(2) + "</li></ul>";
    return line.trim() ? "<p>" + line + "</p>" : "";
  }).join("");
}

if (typeof document !== "undefined") {
  let state = loadState();
  let openId = null;
  const $ = id => document.getElementById(id);

  function persist(msg) {
    saveState(state);
    $("saveState").textContent = msg || ("Saved " + new Date().toLocaleTimeString());
  }
  function userName(id) { const u = SEEDED_USERS.find(u => u.id === id); return u ? u.name : id; }

  function renderUsers() {
    $("userSelect").innerHTML = SEEDED_USERS.map(u =>
      `<option value="${u.id}" ${u.id === state.currentUser ? "selected" : ""}>${u.name}</option>`).join("");
    $("shareUser").innerHTML = SEEDED_USERS.filter(u => u.id !== state.currentUser)
      .map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join("");
  }
  function docButton(doc, badge) {
    return `<button data-open="${doc.id}" class="w-full text-left border rounded px-3 py-2 hover:bg-blue-50 ${doc.id === openId ? "border-blue-500 bg-blue-50" : ""}">
      <span class="font-medium text-sm">${doc.title || "Untitled"}</span>
      <span class="block text-xs text-gray-400">${badge} · ${new Date(doc.updatedAt).toLocaleString()}</span></button>`;
  }
  function renderLists() {
    const owned = ownedDocs(state, state.currentUser);
    const shared = sharedDocs(state, state.currentUser);
    $("ownedList").innerHTML = owned.length ? owned.map(d => docButton(d, "Owner")).join("")
      : '<p class="text-xs text-gray-400">No documents yet.</p>';
    $("sharedList").innerHTML = shared.length ? shared.map(d => docButton(d, "Shared by " + userName(d.owner))).join("")
      : '<p class="text-xs text-gray-400">Nothing shared with you.</p>';
    document.querySelectorAll("[data-open]").forEach(b =>
      b.addEventListener("click", () => openDoc(b.dataset.open)));
  }
  function openDoc(id) {
    const doc = state.docs.find(d => d.id === id);
    if (!doc || !canAccess(doc, state.currentUser)) return;
    openId = id;
    $("noDoc").classList.add("hidden"); $("docView").classList.remove("hidden");
    $("docTitle").value = doc.title; $("editor").innerHTML = doc.content;
    renderShareInfo(); renderLists();
  }
  function currentDoc() { return state.docs.find(d => d.id === openId); }
  function renderShareInfo() {
    const doc = currentDoc(); if (!doc) return;
    $("shareInfo").textContent = "Owner: " + userName(doc.owner) +
      (doc.sharedWith.length ? " · Shared with: " + doc.sharedWith.map(userName).join(", ") : " · Not shared yet");
  }

  $("userSelect").addEventListener("change", e => {
    state.currentUser = e.target.value; openId = null;
    $("docView").classList.add("hidden"); $("noDoc").classList.remove("hidden");
    persist(); renderUsers(); renderLists();
  });
  $("newDoc").addEventListener("click", () => {
    const doc = { id: "doc-" + Date.now(), title: "Untitled document", owner: state.currentUser,
      sharedWith: [], content: "", updatedAt: Date.now() };
    state.docs.push(doc); persist(); openDoc(doc.id); $("docTitle").select();
  });
  $("docTitle").addEventListener("input", e => {
    const doc = currentDoc(); if (!doc) return;
    doc.title = e.target.value; doc.updatedAt = Date.now(); persist(); renderLists();
  });
  $("editor").addEventListener("input", e => {
    const doc = currentDoc(); if (!doc) return;
    doc.content = e.target.innerHTML; doc.updatedAt = Date.now(); persist();
  });
  document.querySelectorAll("#toolbar button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.cmd) document.execCommand(b.dataset.cmd, false, null);
    if (b.dataset.block) document.execCommand("formatBlock", false, b.dataset.block);
    $("editor").focus();
    const doc = currentDoc();
    if (doc) { doc.content = $("editor").innerHTML; doc.updatedAt = Date.now(); persist(); }
  }));
  $("shareBtn").addEventListener("click", () => {
    const doc = currentDoc(); if (!doc) return;
    const target = $("shareUser").value;
    if (grantAccess(doc, target)) { persist("Shared with " + userName(target)); renderShareInfo(); }
    else $("shareInfo").textContent = userName(target) + " already has access.";
  });
  $("upload").addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    const title = file.name.replace(/\.[^.]+$/, "");
    let html = "";
    if (file.name.toLowerCase().endsWith(".docx")) {
      const buf = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer: buf });
      html = result.value;
    } else {
      const text = await file.text();
      html = file.name.toLowerCase().endsWith(".md") ? markdownToHtml(text) : textToHtml(text);
    }
    const doc = { id: "doc-" + Date.now(), title, owner: state.currentUser,
      sharedWith: [], content: html, updatedAt: Date.now() };
    state.docs.push(doc); persist(); openDoc(doc.id);
    e.target.value = "";
  });

  renderUsers(); renderLists();
}

if (typeof module !== "undefined") {
  module.exports = { SEEDED_USERS, seedState, ownedDocs, sharedDocs, canAccess, grantAccess, textToHtml, markdownToHtml };
}
