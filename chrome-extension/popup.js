document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const target = tab.dataset.tab;
    document.getElementById("panel-reply").hidden = target !== "reply";
    document.getElementById("panel-pi").hidden = target !== "pi";
  });
});

const rules = [
  { re: /\b(moq|pcs|pieces|units)\b|\$\s*\d|\busd\s*\d/i, vague: /\b(depends on quantity|best price|flexible moq)\b/i, label: "Exact MOQ and tiered unit price", q: "What is the exact MOQ and unit price by quantity tier?" },
  { re: /\b(material|grade|mm|cm|aluminum|steel|silicone|abs|drawing|spec)\b/i, label: "Material grade, dimensions & spec version", q: "Which exact material grade, dimensions, and drawing version does this quote cover?" },
  { re: /\b(stock sample|custom sample|sample fee|sample cost)\b/i, label: "Sample type (stock vs. custom) & fee credit", q: "Is the sample stock or custom, and is the sample fee deductible from bulk?" },
  { re: /\b(production time|lead time|after deposit|after sample approval)\b/i, vague: /\b(\d+\s*(days?|weeks?)|next week|soon)\b/i, label: "Lead-time scope & start trigger", q: "Does lead time start after deposit and sample approval?" },
  { re: /\b(packaging|carton|box|label|barcode)\b/i, label: "Included packaging & labeling scope", q: "What packaging and labeling are included vs. billed extra?" },
  { re: /\b(exw|fob|cif|ddp|port|ningbo|shenzhen|shanghai)\b/i, label: "Incoterm & named port", q: "Which Incoterm (EXW/FOB/CIF/DDP) and named port apply?" },
  { re: /\b(beneficiary|company name|invoice|trade assurance)\b/i, vague: /\b(t\/t|wire|deposit|hk account|bank)\b/i, label: "Legal bank beneficiary company name", q: "Please confirm the exact legal company name on the invoice and bank beneficiary account." }
];

document.getElementById("run-reply").addEventListener("click", () => {
  const text = document.getElementById("reply-input").value.trim();
  const status = document.getElementById("reply-status");
  const list = document.getElementById("reply-missing");
  const email = document.getElementById("reply-email");
  const copy = document.getElementById("copy-reply");
  if (!text) { status.textContent = "Paste a supplier reply first."; return; }
  const missing = [], qs = [];
  rules.forEach((r) => {
    const ok = r.re.test(text) && !(r.vague && r.vague.test(text));
    if (!ok) { missing.push(r.label); qs.push(r.q); }
  });
  status.textContent = `${missing.length} open item(s) flagged.`;
  list.innerHTML = (missing.length ? missing : ["All 7 core points referenced."]).map((m) => `<li>${m}</li>`).join("");
  email.textContent = qs.length ? `Subject: Clarification before next step\n\nHello,\n\nPlease confirm in writing:\n${qs.map((q, i) => `${i + 1}. ${q}`).join("\n")}\n\nThank you.` : "Ask for one signed PI confirming specs, Incoterm, and beneficiary.";
  email.hidden = false;
  copy.hidden = false;
});

document.getElementById("copy-reply").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(document.getElementById("reply-email").textContent); } catch {}
  document.getElementById("copy-reply").textContent = "Copied ✓";
});

document.getElementById("run-pi").addEventListener("click", () => {
  const qs = Array.from(document.querySelectorAll(".pi-box")).filter((el) => !el.checked).map((el) => el.dataset.q);
  const email = document.getElementById("pi-email");
  const copy = document.getElementById("copy-pi");
  email.textContent = qs.length ? `Subject: Proforma Invoice Clarification Before Deposit\n\nHello,\n\nBefore wiring, please confirm on the updated PI:\n${qs.map((q, i) => `${i + 1}. ${q}`).join("\n")}\n\nThank you.` : "All 6 quick PI checks confirmed.";
  email.hidden = false;
  copy.hidden = false;
});

document.getElementById("copy-pi").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(document.getElementById("pi-email").textContent); } catch {}
  document.getElementById("copy-pi").textContent = "Copied ✓";
});
