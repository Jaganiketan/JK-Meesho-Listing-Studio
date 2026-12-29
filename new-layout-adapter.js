(() => {
  if (window.__JK_MEESHO_STUDIO_ADAPTER__) return;
  window.__JK_MEESHO_STUDIO_ADAPTER__ = true;
  const norm = s => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const visible = el => !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));
  const textOf = el => (el?.innerText || el?.textContent || "").trim();
  const labels = () => [...document.querySelectorAll("label,[role=combobox],button,[aria-label],input,textarea")]
    .filter(visible).map(el => ({
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute("role") || "",
      label: textOf(el.closest("label")) || el.getAttribute("aria-label") || el.getAttribute("placeholder") || "",
      text: textOf(el).slice(0,100),
      type: el.getAttribute("type") || "",
      placeholder: el.getAttribute("placeholder") || ""
    })).filter(x => x.label || x.text || x.placeholder);
  function detect() {
    const body = norm(document.body?.innerText || "");
    const has = s => body.includes(s);
    if (has("add variants") || has("pack size") || has("for similar products")) return "variants";
    if (has("prices & stock details") || has("size chart") || has("government required details") || has("shipping & price")) return "shipping-price";
    if (has("product images & details") || has("product details") || has("additional information")) return "product-details";
    return "unknown";
  }
  function report() {
    const page = detect();
    const found = labels();
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,[role=heading]")]
      .filter(visible).map(textOf).filter(Boolean);
    return {
      ok:true, page,
      url: location.href,
      title: document.title,
      headings: [...new Set(headings)].slice(0,30),
      controls: found.slice(0,180),
      counts: {
        inputs: document.querySelectorAll("input,textarea").length,
        selects: document.querySelectorAll("select").length,
        comboboxes: document.querySelectorAll('[role="combobox"]').length,
        buttons: document.querySelectorAll("button").length
      },
      note:"Diagnostic only. This first adapter does not change fields or submit a catalogue."
    };
  }
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.action === "jkstudio_scan_layout") {
      try { sendResponse(report()); }
      catch (e) { sendResponse({ok:false,error:String(e)}); }
      return true;
    }
  });
})();