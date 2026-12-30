// Run: node tests/test_app.js
const assert = require("assert");
const { seedState, ownedDocs, sharedDocs, canAccess, grantAccess, textToHtml, markdownToHtml } = require("../app.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("PASS", name); }

check("seeded welcome doc is owned by siddharth, shared with priya", () => {
  const s = seedState();
  assert.strictEqual(ownedDocs(s, "siddharth").length, 1);
  assert.strictEqual(sharedDocs(s, "priya").length, 1);
  assert.strictEqual(sharedDocs(s, "rahul").length, 0);
});
check("access control: owner and shared user only", () => {
  const doc = seedState().docs[0];
  assert.ok(canAccess(doc, "siddharth"));
  assert.ok(canAccess(doc, "priya"));
  assert.ok(!canAccess(doc, "rahul"));
});
check("grantAccess adds once, rejects duplicates and owner", () => {
  const doc = seedState().docs[0];
  assert.strictEqual(grantAccess(doc, "rahul"), true);
  assert.strictEqual(grantAccess(doc, "rahul"), false);
  assert.strictEqual(grantAccess(doc, "siddharth"), false);
  assert.ok(canAccess(doc, "rahul"));
});
check("txt upload converts paragraphs and escapes html", () => {
  assert.strictEqual(textToHtml("a <b>\n\nsecond"), "<p>a &lt;b&gt;</p><p>second</p>");
});
check("md upload converts headings and lists", () => {
  const html = markdownToHtml("# Title\n## Sub\n- item\nplain");
  assert.ok(html.includes("<h1>Title</h1>"));
  assert.ok(html.includes("<h2>Sub</h2>"));
  assert.ok(html.includes("<li>item</li>"));
});
console.log(`\n${passed}/5 tests passed`);
