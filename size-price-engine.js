(() => {
  if (window.__JK_MEESHO_SIZE_PRICE_V330__) return;
  window.__JK_MEESHO_SIZE_PRICE_V330__ = true;

  const MASTER_SIZE_ORDER = ["XS","S","M","L","XL","XXL","XXS","XXXL","4XL","5XL","6XL","7XL"];
  let SIZE_ORDER = ["XS","S","M","L","XL","XXL","XXS"];
  const MEASURE = {
    XXS:{bust:"32",waist:"26",hip:"36",length:"50",shoulder:"14"},
    XS:{bust:"34",waist:"28",hip:"38",length:"52",shoulder:"14.5"},
    S:{bust:"36",waist:"30",hip:"40",length:"54",shoulder:"15"},
    M:{bust:"38",waist:"32",hip:"42",length:"55",shoulder:"15.5"},
    L:{bust:"40",waist:"34",hip:"44",length:"55",shoulder:"16"},
    XL:{bust:"42",waist:"36",hip:"46",length:"56",shoulder:"16.5"},
    XXL:{bust:"44",waist:"38",hip:"48",length:"56",shoulder:"17"},
    XXXL:{bust:"46",waist:"40",hip:"50",length:"57",shoulder:"17.5"},
    "4XL":{bust:"48",waist:"42",hip:"52",length:"58",shoulder:"18"},
    "5XL":{bust:"50",waist:"44",hip:"54",length:"59",shoulder:"18.5"},
    "6XL":{bust:"52",waist:"46",hip:"56",length:"60",shoulder:"19"},
    "7XL":{bust:"54",waist:"48",hip:"58",length:"61",shoulder:"19.5"}
  };
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const norm=s=>String(s??"").replace(/\s+/g," ").trim().toLowerCase();
  const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=="none"&&s.visibility!=="hidden"&&s.opacity!=="0";};
  const txt=e=>(e?.innerText||e?.textContent||"").replace(/\s+/g," ").trim();
  const read=e=>{if(!e)return "";if("value" in e)return String(e.value??"").trim();return txt(e);};
  const interactive=e=>{if(!e||!vis(e))return false;const t=e.tagName,role=norm(e.getAttribute("role"));if(["INPUT","SELECT","BUTTON","TEXTAREA"].includes(t))return true;if(["combobox","gridcell","option","menuitem"].includes(role))return true;return e.hasAttribute("tabindex")&&e.getAttribute("tabindex")!=="-1";};
  const root=()=>document.querySelector("#inventorySection")||document.body;

  function findPriceRows(){
    const map=new Map();
    const sizes=[...new Set([...document.querySelectorAll("div,span,p,label,button")].map(txt).flatMap(t=>MASTER_SIZE_ORDER.filter(s=>new RegExp("(^|[^A-Z0-9])"+s+"([^A-Z0-9]|$)").test(" "+String(t).toUpperCase()+" "))))];
    const anchors=[...document.querySelectorAll("div,span,p,label,button")].filter(vis).map(el=>({el,size:MASTER_SIZE_ORDER.find(s=>new RegExp("(^|[^A-Z0-9])"+s+"([^A-Z0-9]|$)").test(" "+String(txt(el)).toUpperCase()+" "))})).filter(x=>x.size&&(x.el.children.length<=1||["SPAN","P","LABEL","BUTTON"].includes(x.el.tagName)));
    for(const a of anchors){let el=a.el;for(let d=0;el&&d<10;d++,el=el.parentElement){if(!vis(el))continue;const r=el.getBoundingClientRect();if(r.height<25||r.height>190||r.width<250)continue;const nums=[...el.querySelectorAll("input")].filter(x=>vis(x)&&x.type==="number");if(nums.length>=4){const old=map.get(a.size);if(!old||d<old.depth)map.set(a.size,{el,size:a.size,nums:nums.slice(0,4),top:r.top,depth:d});break;}}}
    let rows=[...map.values()].sort((a,b)=>a.top-b.top);
    if(rows.length<7){
      const candidates=[...root().querySelectorAll("input[type=number]")].filter(vis);
      const byY=[];for(const n of candidates){const r=n.getBoundingClientRect();let g=byY.find(q=>Math.abs(q.y-(r.top+r.height/2))<18);if(!g){g={y:r.top+r.height/2,nums:[]};byY.push(g)}g.nums.push(n)}
      const seven=byY.filter(g=>g.nums.length>=4).sort((a,b)=>a.y-b.y).slice(0,7);
      if(seven.length===7) rows=seven.map((g,i)=>({el:g.nums[0].closest("div")||root(),size:SIZE_ORDER[i],nums:g.nums.slice(0,4),top:g.y,depth:0}));
    }
    return rows;
  }

  function getInventoryScroller(){
    const r=root();
    const els=[r,...r.querySelectorAll('*')].filter(e=>vis(e));
    return els.find(e=>e.scrollWidth>e.clientWidth+20 && getComputedStyle(e).overflowX!=='visible') ||
           els.find(e=>e.scrollWidth>e.clientWidth+20) || null;
  }

  function rowY(row){
    const r=row?.nums?.[0]?.getBoundingClientRect();
    return r ? r.top+r.height/2 : NaN;
  }

  function forensicSizeCandidates(row){
    const first=row?.nums?.[0]; if(!first)return [];
    const fr=first.getBoundingClientRect(), fy=fr.top+fr.height/2;
    const inv=root();
    const sels='input,select,button,textarea,[role], [aria-haspopup], [aria-label], [tabindex], [data-value], [class*="MuiSelect"], [class*="MuiAutocomplete"]';
    const all=[...inv.querySelectorAll(sels)].filter(interactive);
    const seen=new Set(); const out=[];
    for(const c of all){
      if(seen.has(c))continue; seen.add(c);
      const r=c.getBoundingClientRect();
      const cy=r.top+r.height/2;
      if(Math.abs(cy-fy)>34 || r.width<8 || r.height<10)continue;
      const text=txt(c), role=c.getAttribute('role')||'', aria=c.getAttribute('aria-label')||'', name=c.getAttribute('name')||'', id=c.id||'';
      const cls=String(c.className||'').slice(0,180);
      const parent=c.parentElement;
      const pr=parent?.getBoundingClientRect();
      out.push({tag:c.tagName,id,name,role,aria,text:text.slice(0,100),value:read(c).slice(0,80),type:c.getAttribute('type')||'',x:Math.round(r.left+r.width/2),y:Math.round(cy),w:Math.round(r.width),h:Math.round(r.height),tabindex:c.getAttribute('tabindex')||'',hasPopup:c.getAttribute('aria-haspopup')||'',cls,parentTag:parent?.tagName||'',parentText:txt(parent).slice(0,120),parentX:pr?Math.round(pr.left+pr.width/2):null});
    }
    return out.sort((a,b)=>a.x-b.x || a.y-b.y);
  }

  function elementHtml(c){
    try{return String(c?.outerHTML||'').replace(/\s+/g,' ').slice(0,700)}catch(_){return ''}
  }

  function rowSizeCandidates(row){
    const first=row?.nums?.[0]; if(!first)return [];
    const fr=first.getBoundingClientRect(), fy=fr.top+fr.height/2;
    const inv=root();
    // Meesho's Size cell can be a non-form MUI div/button. Inspect every
    // element around the row, not only native inputs/selects.
    const all=[...inv.querySelectorAll('*')].filter(e=>vis(e));
    const out=[]; const seen=new Set();
    for(const c of all){
      if(seen.has(c))continue; seen.add(c);
      if(c===first || row.nums.includes(c))continue;
      const r=c.getBoundingClientRect();
      const cy=r.top+r.height/2;
      if(Math.abs(cy-fy)>26 || r.width<18 || r.height<12)continue;
      if(r.right > fr.left+12)continue;
      // Skip large row/container wrappers; keep compact field-like elements.
      if(r.width>260 || r.height>70)continue;
      const text=txt(c), role=norm(c.getAttribute('role')), id=norm(c.id);
      const aria=norm(c.getAttribute('aria-label')), ph=norm(c.getAttribute('placeholder'));
      const cls=String(c.className||'');
      const sizeText=/^(xxs|xs|s|m|l|xl|xxl|xxxl)$/i.test(text);
      const sizeHint=/(size|select|dropdown|combobox|MuiSelect|MuiAutocomplete)/i.test([id,role,aria,ph,cls].join(' '));
      const clickish=['BUTTON','INPUT','SELECT','TEXTAREA'].includes(c.tagName)||role==='button'||role==='combobox'||c.hasAttribute('tabindex')||c.hasAttribute('aria-haspopup')||sizeText||sizeHint;
      if(!clickish)continue;
      out.push({c,r,score:(sizeText?100:0)+(sizeHint?30:0)+(c.tagName==='BUTTON'?20:0)+(role==='combobox'?40:0)+(r.width>=60&&r.width<=150?10:0)});
    }
    return out.sort((a,b)=>b.score-a.score || b.r.right-a.r.right);
  }

  function geometrySizeCandidates(row){
    const first=row?.nums?.[0]; if(!first)return [];
    const fr=first.getBoundingClientRect(), fy=fr.top+fr.height/2;
    // In the current Meesho layout the Size cell is immediately to the
    // left of the price column. Its center is typically ~200px left of
    // the price center. Do not require the Size node to be interactive.
    const targetX=(fr.left+fr.width/2)-208;
    const inv=root();
    const all=[...inv.querySelectorAll('*')].filter(vis);
    const out=[]; const seen=new Set();
    for(const c of all){
      if(seen.has(c)||c===first||row.nums.includes(c))continue; seen.add(c);
      const r=c.getBoundingClientRect(); if(r.width<10||r.height<10||r.width>180||r.height>65)continue;
      const cy=r.top+r.height/2, cx=r.left+r.width/2;
      if(Math.abs(cy-fy)>32||Math.abs(cx-targetX)>75)continue;
      const t=txt(c), role=norm(c.getAttribute('role')), id=norm(c.id), aria=norm(c.getAttribute('aria-label'));
      const exact=/^(xxxs|xxl|xxs|xl|xs|s|m|l|xxxl)$/i.test(t);
      const hint=/(size|select|dropdown|combobox|autocomplete)/i.test([t,id,role,aria,String(c.className||'')].join(' '));
      let score=(exact?100:0)+(hint?35:0)+(Math.max(0,75-Math.abs(cx-targetX)));
      if(['P','SPAN','DIV','BUTTON','INPUT'].includes(c.tagName))score+=5;
      out.push({c,r,score});
    }
    return out.sort((a,b)=>b.score-a.score);
  }

  function climbClickable(el){
    let c=el;
    for(let i=0;c&&i<7;i++,c=c.parentElement){
      const role=norm(c.getAttribute?.('role'));
      if(c.tagName==='BUTTON'||role==='button'||role==='combobox'||c.hasAttribute?.('tabindex')||c.hasAttribute?.('aria-haspopup')) return c;
    }
    return el;
  }

  function exactSizeLabelsForRow(row, expected){
    const first=row?.nums?.[0]; if(!first) return [];
    const fr=first.getBoundingClientRect(), fy=fr.top+fr.height/2;
    const inv=root(); const target=norm(expected);
    const all=[...inv.querySelectorAll('p,span,div,button,label')].filter(vis);
    const out=[]; const seen=new Set();
    for(const c of all){
      if(seen.has(c)) continue; seen.add(c);
      const t=norm(txt(c)); if(t!==target) continue;
      const r=c.getBoundingClientRect(), cy=r.top+r.height/2;
      if(Math.abs(cy-fy)>38 || r.width>180 || r.height>65) continue;
      out.push({c,r,score:100-Math.abs(cy-fy)});
    }
    // Ancestor/row text fallback: virtualization may omit the visible label node
    // while the row wrapper still contains the size text.
    let a=first.parentElement;
    for(let d=0;a&&d<12;d++,a=a.parentElement){
      const ar=a.getBoundingClientRect();
      if(Math.abs((ar.top+ar.height/2)-fy)>70) continue;
      const at=norm(txt(a));
      if(new RegExp('(^|\\s)'+target.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\$&')+'(\\s|$)','i').test(at)){
        const children=[...a.querySelectorAll('p,span,div,button,label')].filter(vis).filter(x=>norm(txt(x))===target);
        for(const c of children){const r=c.getBoundingClientRect();out.push({c,r,score:80});}
      }
    }
    return out.sort((a,b)=>b.score-a.score);
  }

  function nearestClickableOrLabel(c){
    let cur=c;
    for(let i=0;cur&&i<8;i++,cur=cur.parentElement){
      const role=norm(cur.getAttribute?.('role'));
      const cls=String(cur.className||'');
      if(cur.tagName==='BUTTON'||role==='button'||role==='combobox'||cur.hasAttribute?.('aria-haspopup')||cur.hasAttribute?.('tabindex')) return cur;
      if(/select|dropdown|combobox|autocomplete|MuiSelect/i.test(cls)) return cur;
    }
    return c;
  }

  function sizeControlForRow(row, expected){
    const expectedSize=expected||row?.size||'';
    // First use exact size text tied to this row's Y coordinate. This works even
    // when Meesho renders the Size cell as a non-form MUI node.
    if(expectedSize){
      const labels=exactSizeLabelsForRow(row, expectedSize);
      for(const x of labels){
        const c=nearestClickableOrLabel(x.c);
        const id=norm(c.id), t=norm(txt(c));
        if(id==='supplier_gst_percent'||id==='hsn_code'||id==='supplier_product_id'||t==='delete') continue;
        return c;
      }
    }
    const cands=rowSizeCandidates(row);
    for(const x of cands){
      const c=x.c;
      const id=norm(c.id), role=norm(c.getAttribute('role')), t=norm(txt(c));
      if(id==='supplier_gst_percent'||id==='hsn_code'||id==='supplier_product_id')continue;
      if(c.tagName==='INPUT' && c.type==='number')continue;
      if(t==='delete')continue;
      return nearestClickableOrLabel(c);
    }
    const geo=geometrySizeCandidates(row);
    for(const x of geo){
      const c=nearestClickableOrLabel(x.c);
      const id=norm(c.id), t=norm(txt(c));
      if(id==='supplier_gst_percent'||id==='hsn_code'||id==='supplier_product_id'||t==='delete')continue;
      if(/^(xxxs|xxl|xxs|xl|xs|s|m|l|xxxl)$/i.test(t))return c;
    }
    return null;
  }


  function nativeSet(el,v){
    if(!el)return false;const s=String(v??"");
    try{el.focus({preventScroll:true})}catch(_){ }
    if(el.tagName==="SELECT"){const o=[...el.options].find(x=>norm(x.textContent)===norm(s)||norm(x.value)===norm(s));if(!o)return false;el.value=o.value;el.dispatchEvent(new Event("change",{bubbles:true}));return true;}
    const proto=el.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    const d=Object.getOwnPropertyDescriptor(proto,"value");if(d?.set)d.set.call(el,s);else el.value=s;
    try{el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:s}))}catch(_){el.dispatchEvent(new Event("input",{bubbles:true}))}
    el.dispatchEvent(new Event("change",{bubbles:true}));return true;
  }
  function click(el){if(!el)return;try{el.scrollIntoView({block:"center",inline:"nearest"})}catch(_){ }try{el.click()}catch(_){ }}
  async function choose(target,value){
    if(!target)return false;
    const s=String(value).trim(), n=norm(s);
    for(let attempt=0;attempt<4;attempt++){
      try{target.scrollIntoView({block:"center",inline:"nearest"});}catch(_){ }
      await sleep(120);
      if(target.tagName==="SELECT") return nativeSet(target,s);
      const before=read(target);
      // Prefer the actual MUI trigger/combobox around the read-only input.
      let trigger=target;
      let p=target;
      for(let i=0;p&&i<6;i++,p=p.parentElement){
        const role=norm(p.getAttribute?.("role"));
        const cls=String(p.className||"");
        if(role==="combobox"||p.getAttribute?.("aria-haspopup")||/MuiSelect|combobox|dropdown/i.test(cls)){trigger=p;break;}
      }
      try{trigger.click();}catch(_){try{target.click()}catch(__){}}
      await sleep(300);
      let opts=[...document.querySelectorAll('[role="option"],[role="menuitem"],[role="listbox"] li,[data-value],li,button')].filter(vis);
      let cand=opts.filter(o=>norm(txt(o))===n||norm(o.getAttribute("data-value"))===n);
      // Some MUI options have nested text, so also inspect the visible text node/label.
      if(!cand.length) cand=opts.filter(o=>norm(txt(o)).replace(/\s+/g,"")===n.replace(/\s+/g,""));
      if(cand.length){
        try{cand[0].scrollIntoView({block:"nearest"});}catch(_){ }
        try{cand[0].click();}catch(_){ }
        await sleep(350);
        if(norm(read(target))===n) return true;
      }
      // Input-backed fallback: type + Enter after the menu attempt.
      if(target.tagName==="INPUT"){
        nativeSet(target,s);
        target.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",bubbles:true}));
        target.dispatchEvent(new KeyboardEvent("keyup",{key:"Enter",code:"Enter",bubbles:true}));
        await sleep(250);
        if(norm(read(target))===n || before!==read(target)) return true;
      }
      await sleep(250);
    }
    return false;
  }
  function setPrice(row,vals){for(let i=0;i<4;i++)nativeSet(row.nums[i],vals[i]);}
  // New Meesho Size Chart uses custom dropdown buttons inside a table, not
  // the old input#bust_size / input#waist_size controls. Find each cell by its
  // accessible group label, then operate the actual button in that group.
  const MEASURE_LABELS={
    bust:/^bust size(?: \(inch\))?$/i,
    waist:/^waist size(?: \(inch\))?$/i,
    hip:/^hip size(?: \(inch\))?$/i,
    length:/^length size(?: \(inch\))?$/i,
    shoulder:/^shoulder width(?: \(inch\))?$/i
  };
  function measurementTable(){
    return document.querySelector('table[aria-label="Size chart measurements"]') ||
      [...document.querySelectorAll('table')].find(t=>/size chart measurements/i.test(t.getAttribute('aria-label')||'')) || null;
  }
  function measurementTrigger(group){
    if(!group)return null;
    return [...group.querySelectorAll('button,[role="combobox"],[aria-haspopup]')].find(vis) ||
      (group.matches('button,[role="combobox"],[aria-haspopup]')&&vis(group)?group:null);
  }
  function measurementRows(){
    const table=measurementTable();
    if(!table)return [];
    const trs=[...table.querySelectorAll('tr')];
    const rows=[];
    for(const tr of trs){
      const groups=[...tr.querySelectorAll('[role="group"][aria-label]')];
      if(!groups.length)continue;
      const row={bust:null,waist:null,hip:null,length:null,shoulder:null};
      for(const group of groups){
        const label=norm(group.getAttribute('aria-label'));
        for(const [key,re] of Object.entries(MEASURE_LABELS)){
          if(re.test(label)){row[key]=measurementTrigger(group);break;}
        }
      }
      if(Object.values(row).some(Boolean))rows.push(row);
    }
    return rows;
  }
  function getMeasurementControls(){
    const rows=measurementRows();
    return ['bust','waist','hip','length','shoulder'].map(key=>rows.map(row=>row[key]).filter(Boolean));
  }

  function sizeTokenMatch(text, size){
    const t=String(text||'').toUpperCase().replace(/[|/]+/g,',');
    const s=String(size||'').toUpperCase().trim();
    if(!s) return false;
    return new RegExp('(^|[^A-Z0-9])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^A-Z0-9]|$)').test(t);
  }

  function findProductSizeSelector(){
    const known=[...MASTER_SIZE_ORDER];
    const all=[...document.querySelectorAll('button,[role="combobox"],input,[aria-haspopup],select,div,span')].filter(vis);
    let best=null, bestScore=-1;
    for(const e of all){
      const r=e.getBoundingClientRect();
      if(r.width<70 || r.width>650 || r.height<12 || r.height>90) continue;
      const text=(txt(e)+' '+(e.getAttribute('aria-label')||'')+' '+(read(e))).replace(/\s+/g,' ').trim();
      const hits=known.filter(s=>sizeTokenMatch(text,s)).length;
      if(hits<1) continue;
      let score=hits*20;
      const role=norm(e.getAttribute('role')), cls=String(e.className||'');
      if(role==='combobox'||e.tagName==='SELECT'||e.hasAttribute('aria-haspopup')) score+=35;
      if(/select|dropdown|combobox|autocomplete/i.test(cls)) score+=20;
      if(/size/i.test(text)) score+=8;
      // Product-level Size selector is normally above the inventory rows.
      const inv=root().getBoundingClientRect();
      if(r.top < inv.top + 360) score+=18;
      if(r.width>=180) score+=5;
      // Prefer the smallest element that actually carries the selected-size text,
      // rather than its large parent container.
      score-=Math.max(0,(r.width-320)/80);
      if(score>bestScore){best={e,hits,text,rect:r};bestScore=score;}
    }
    return best;
  }

  function readSelectedProductSizes(){
    const hit=findProductSizeSelector();
    if(!hit) return {sizes:[],selector:null,raw:''};
    const raw=(hit.text+' '+(hit.e.getAttribute('aria-label')||'')+' '+read(hit.e)).replace(/\s+/g,' ').trim();
    const sizes=MASTER_SIZE_ORDER.filter(s=>sizeTokenMatch(raw,s));
    return {sizes:[...new Set(sizes)],selector:hit.e,raw};
  }

  async function fillSizes(customSizes){
    if(Array.isArray(customSizes)&&customSizes.length) SIZE_ORDER=[...new Set(customSizes.map(x=>String(x).trim().toUpperCase()).filter(Boolean))];
    // IMPORTANT: Meesho's Size column is generated from the product-level
    // Size selector. The rendered row labels are not editable inputs.
    // Therefore never try to write to the <p> labels or invent row controls.
    const r=root();
    const detected=readSelectedProductSizes();
    let selector=detected.selector;
    if(!selector){
      return {rows:findPriceRows().length,filled:0,failed:SIZE_ORDER.slice(),mode:'product-selector-not-found'};
    }
    const current=detected.raw || read(selector);
    const selected=SIZE_ORDER.filter(z=>sizeTokenMatch(current,z));
    const exact=SIZE_ORDER.every(z=>selected.includes(z)) && selected.length===SIZE_ORDER.length;
    if(exact){
      return {rows:findPriceRows().length,filled:SIZE_ORDER.length,failed:[],mode:'selector-already-complete',detail:{selector:selector.id||'(no id)',value:current}};
    }
    // Only when the selector is genuinely incomplete do we interact with it.
    try{selector.scrollIntoView({block:'center',inline:'nearest'});}catch(_){ }
    try{selector.click();}catch(_){ }
    await sleep(180);
    let clickedOptions=0;
    const beforeSelected=new Set(SIZE_ORDER.filter(z=>sizeTokenMatch(current,z)));
    const desired=new Set(SIZE_ORDER);
    // Toggle only the sizes whose state actually needs changing. Clicking an
    // already-selected checkbox would otherwise deselect it.
    const toggles=[...beforeSelected].filter(s=>!desired.has(s)).concat(
      [...desired].filter(s=>!beforeSelected.has(s))
    );
    for(const size of toggles){
      const opts=[...document.querySelectorAll('[role="option"],[role="menuitem"],li,button,[data-value],label')].filter(vis).filter(o=>{
        const t=norm(txt(o)),dv=norm(o.getAttribute('data-value'));
        return t===norm(size)||dv===norm(size);
      });
      if(!opts.length)continue;
      const opt=opts.sort((a,b)=>{
        const ar=a.getBoundingClientRect(), br=b.getBoundingClientRect();
        const ac=a.querySelector('input[type="checkbox"]'), bc=b.querySelector('input[type="checkbox"]');
        return (bc?1:0)-(ac?1:0) || Math.abs(ar.width-120)-Math.abs(br.width-120);
      })[0];
      try{opt.click();clickedOptions++;}catch(_){continue;}
      await sleep(160);
    }
    // Meesho's size picker is a staged multi-select: checkbox changes are not
    // committed to the product until the popup's "Apply" button is pressed.
    const applyButtons=[...document.querySelectorAll('button,[role="button"]')].filter(vis)
      .filter(b=>norm(txt(b))==='apply');
    if(applyButtons.length){
      try{applyButtons[applyButtons.length-1].click();}catch(_){}
      await sleep(900);
    } else {
      // Some builds auto-commit on option click.
      await sleep(500);
    }
    const freshSelector=findProductSizeSelector()?.e || selector;
    const after=(read(freshSelector)||txt(freshSelector)||'');

    const final=SIZE_ORDER.filter(z=>sizeTokenMatch(after,z));
    const ok=final.length===SIZE_ORDER.length;
    return {rows:findPriceRows().length,filled:ok?SIZE_ORDER.length:final.length,failed:SIZE_ORDER.filter(z=>!final.includes(z)),mode:'product-selector-sync',detail:{selector:selector.id||'(no id)',before:current,after,clickedOptions}};
  }

  async function waitForMeasurementRows(minRows,timeout=15000){
    const t0=Date.now();
    while(Date.now()-t0<timeout){
      const rows=measurementRows();
      if(rows.length>=minRows) return rows;
      await sleep(250);
    }
    return measurementRows();
  }

  function measurementInputAt(rowIndex,key){
    const cols=getMeasurementControls();
    const index=["bust","waist","hip","length","shoulder"].indexOf(key);
    return index>=0 ? (cols[index]?.[rowIndex]||null) : null;
  }

  async function fillMeasurements(data){
    const expectedRows=SIZE_ORDER.length;
    let rows=await waitForMeasurementRows(expectedRows,15000);
    let count=0,attempted=0,failed=[];
    // Re-query the DOM before EVERY cell. Meesho/React can replace MUI controls
    // after a selection; keeping old element references can silently target a
    // detached node, which is especially common on newly-added custom rows.
    for(let i=0;i<expectedRows;i++){
      const size=SIZE_ORDER[i],key=Object.keys(data||{}).find(k=>norm(k)===norm(size))||size,v=data?.[key]||MEASURE[size]||{bust:"",waist:"",hip:"",length:"",shoulder:""};
      for(const k of ["bust","waist","hip","length","shoulder"]){
        const value=v?.[k];
        if(value===undefined||value==="") continue;
        attempted++;
        let ok=false;
        for(let pass=0;pass<4&&!ok;pass++){
          rows=measurementRows();
          const target=measurementInputAt(i,k);
          if(!target){await sleep(300);continue;}
          ok=await choose(target,value);
          if(ok){
            await sleep(180);
            const fresh=measurementInputAt(i,k);
            const shown=norm(read(fresh||target));
            ok=shown===norm(value);
          }
          if(!ok) await sleep(350);
        }
        if(ok) count++; else failed.push(size+"."+k);
      }
    }
    return {rows:measurementRows().length,cells:count,attempted,failed};
  }
  async function applyComplete(msg){
    const savedSizes=Array.isArray(msg.values?.sizes)&&msg.values.sizes.length
      ? [...new Set(msg.values.sizes.map(x=>String(x).trim().toUpperCase()).filter(Boolean))] : [];
    // Meesho's product-level selector is the source of truth when it can be read.
    // If it cannot be read, fall back to the sizes saved in the template.
    const detected=readSelectedProductSizes().sizes;
    const detectedKnown=detected.filter(s=>savedSizes.includes(s));
    SIZE_ORDER = detectedKnown.length ? detectedKnown : (savedSizes.length ? savedSizes : SIZE_ORDER);
    const rows=findPriceRows();
    for(const r of rows)setPrice(r,[msg.values?.price,msg.values?.returns,msg.values?.mrp,msg.values?.inventory]);
    const s=await fillSizes(SIZE_ORDER);
    // Meesho/React may render newly-added size rows asynchronously after the
    // product selector is complete. Give the table time to materialize all
    // expected rows before touching measurement cells.
    await waitForMeasurementRows(SIZE_ORDER.length,15000);
    const m=await fillMeasurements(msg.measurements);
    return `APPLY complete.\nRequested sizes: ${SIZE_ORDER.join(", ")}\nPrice rows: ${rows.length}\nSize selector: ${s.mode} (${s.filled}/${SIZE_ORDER.length})${s.failed.length?"\nSize selector missing: "+s.failed.join(", "):""}\nMeasurement rows detected: ${m.rows}/${SIZE_ORDER.length}\nMeasurement cells written: ${m.cells}/${m.attempted}\n${m.failed.length?"Measurement failures: "+m.failed.join(", ")+"\n":""}SKU/Delete: NOT TOUCHED`;
  }

  function deepMeasurementForensics(){
    const ntext=e=>norm(txt(e));
    const heads=[...document.querySelectorAll('h1,h2,h3,h4,p,span,div')].filter(vis).filter(e=>ntext(e)==='size chart');
    let section=null;
    for(const h of heads){let p=h;for(let d=0;p&&d<9;d++,p=p.parentElement){const t=ntext(p);if(t.includes('bust size')&&t.includes('waist size')&&t.includes('hip size')&&t.includes('length size')&&t.includes('shoulder width')){section=p;break;}}if(section)break;}
    if(!section){const cs=[...document.querySelectorAll('div,section,main')].filter(vis).filter(e=>{const t=ntext(e);return t.includes('bust size')&&t.includes('waist size')&&t.includes('hip size')&&t.includes('length size')&&t.includes('shoulder width');}).sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length);section=cs[0]||null;}
    if(!section)return {found:false,headingCount:heads.length,items:[],labels:[]};
    const sels='input,select,button,textarea,[role],[aria-haspopup],[aria-label],[tabindex],[data-value],[contenteditable="true"]';
    const items=[...section.querySelectorAll(sels)].filter(vis).slice(0,120).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id||'',role:e.getAttribute('role')||'',aria:e.getAttribute('aria-label')||'',label:e.getAttribute('aria-labelledby')||'',name:e.getAttribute('name')||'',type:e.getAttribute('type')||'',value:read(e).slice(0,80),text:txt(e).slice(0,100),placeholder:e.getAttribute('placeholder')||'',popup:e.getAttribute('aria-haspopup')||'',expanded:e.getAttribute('aria-expanded')||'',tabindex:e.getAttribute('tabindex')||'',x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:Math.round(r.width),h:Math.round(r.height),class:String(e.className||'').slice(0,140),html:String(e.outerHTML||'').replace(/\s+/g,' ').slice(0,500)};});
    const labels=[...section.querySelectorAll('label,p,span,th,div')].filter(vis).filter(e=>/^(bust|waist|hip|length|shoulder) size( \(inch\))?$/.test(ntext(e))).slice(0,30).map(e=>{const r=e.getBoundingClientRect();return {text:txt(e),x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),tag:e.tagName};});
    return {found:true,headingCount:heads.length,interactiveCount:items.length,labels,items,sectionText:txt(section).slice(0,1200)};
  }

  async function scan(){
    const sc=getInventoryScroller();const oldScroll=sc?.scrollLeft||0;
    if(sc){sc.scrollLeft=0;await sleep(180);}
    const rows=findPriceRows();const ms=measurementRows();const measurementForensics=deepMeasurementForensics();
    const sizeControls=rows.map((r,i)=>{const c=sizeControlForRow(r,SIZE_ORDER[i]);const rr=c?.getBoundingClientRect();return {row:i+1,expected:SIZE_ORDER[i],found:!!c,current:read(c),tag:c?.tagName||"",role:c?.getAttribute("role")||"",x:rr?Math.round(rr.left+rr.width/2):null,y:rr?Math.round(rr.top+rr.height/2):null};});
    const forensicRows=rows.map((r,i)=>({row:i+1,expected:SIZE_ORDER[i],rowY:Math.round(rowY(r)),candidates:forensicSizeCandidates(r),geometryCandidates:geometrySizeCandidates(r).slice(0,12).map(x=>({tag:x.c.tagName,id:x.c.id||"",role:x.c.getAttribute("role")||"",text:txt(x.c).slice(0,100),x:Math.round(x.r.left+x.r.width/2),y:Math.round(x.r.top+x.r.height/2),w:Math.round(x.r.width),h:Math.round(x.r.height),class:String(x.c.className||"").slice(0,160),outerHTML:String(x.c.outerHTML||"").replace(/\s+/g," ").slice(0,500)})),sizeCandidates:exactSizeLabelsForRow(r,SIZE_ORDER[i]).slice(0,8).map(x=>({tag:x.c.tagName,id:x.c.id||"",role:x.c.getAttribute("role")||"",aria:x.c.getAttribute("aria-label")||"",text:txt(x.c).slice(0,100),value:read(x.c).slice(0,80),type:x.c.getAttribute("type")||"",x:Math.round(x.r.left+x.r.width/2),y:Math.round(x.r.top+x.r.height/2),w:Math.round(x.r.width),h:Math.round(x.r.height),tabindex:x.c.getAttribute("tabindex")||"",popup:x.c.getAttribute("aria-haspopup")||"",class:String(x.c.className||"").slice(0,160),outerHTML:String(x.c.outerHTML||"").replace(/\s+/g," ").slice(0,500)}))}));
    if(sc)sc.scrollLeft=oldScroll;
    const selectedNow=readSelectedProductSizes();
    return {version:"3.30",measurementForensics,priceRows:rows.length,sizes:SIZE_ORDER,selectedSizes:selectedNow.sizes,selectedSizeRaw:selectedNow.raw,measurementRows:ms.length,measurementControls:{bust:ms.filter(r=>r.bust).length,waist:ms.filter(r=>r.waist).length,hip:ms.filter(r=>r.hip).length,length:ms.filter(r=>r.length).length,shoulder:ms.filter(r=>r.shoulder).length},sizeControls,forensicRows,noFieldsModified:true};
  }
  chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{(async()=>{try{
    if(msg.action==="jk321_scan_sizes"){
      const d=readSelectedProductSizes();
      sendResponse({ok:true,selectedSizes:d.sizes,message:
        `Selected sizes detected: ${d.sizes.length?d.sizes.join(", "):"NOT DETECTED"}\n`+
        `Selector: ${d.selector?.id||d.selector?.tagName||"NOT FOUND"}\n`+
        `No fields modified.`});
      return;
    }
    if(msg.action==="jk321_scan"){
      const d=await scan();
      const detail=d.forensicRows.map(r=>{
        const cs=r.candidates.map((c,j)=>
          `  #${j+1} ${c.tag} id=${c.id||"-"} role=${c.role||"-"} aria=${c.aria||"-"} type=${c.type||"-"} value="${c.value}" text="${c.text}" x=${c.x} y=${c.y} w=${c.w} h=${c.h} tabindex=${c.tabindex||"-"} popup=${c.hasPopup||"-"} class="${c.cls}" parent=${c.parentTag||"-"} parentText="${c.parentText}"`
        ).join("\n");
        const gc=r.geometryCandidates.map((c,j)=>`  #${j+1} ${c.tag} id=${c.id||"-"} role=${c.role||"-"} text="${c.text}" x=${c.x} y=${c.y} w=${c.w} h=${c.h} class="${c.class}"\n      HTML: ${c.outerHTML}`).join("\n");
        const sc=r.sizeCandidates.map((c,j)=>
          `  #${j+1} ${c.tag} id=${c.id||"-"} role=${c.role||"-"} aria=${c.aria||"-"} type=${c.type||"-"} value="${c.value}" text="${c.text}" x=${c.x} y=${c.y} w=${c.w} h=${c.h} tabindex=${c.tabindex||"-"} popup=${c.popup||"-"} class="${c.class}"\n      HTML: ${c.outerHTML}`
        ).join("\n");
        return `\nROW ${r.row} (${r.expected}) Y=${r.rowY}\n=== GEOMETRY SIZE CANDIDATES ===\n${gc||"  NONE"}\n=== ALL SIZE-AREA CANDIDATES ===\n${sc||"  NONE"}\n=== PREVIOUS INTERACTIVE CANDIDATES ===\n${cs||"  NONE"}`;      }).join("\n");
      sendResponse({ok:true,data:d,message:
        `DOM FORENSIC v3.30 — NO FIELDS MODIFIED\n`+
        `Detected selected Meesho sizes: ${d.selectedSizes?.length?d.selectedSizes.join(", "):"NOT DETECTED"}\n`+
        `Inventory section: inventorySection\n`+
        `Price rows: ${d.priceRows}\n`+
        `Expected Size rows: ${d.sizes.join(", ")}\n`+
        `Measurement rows: ${d.measurementRows}\n`+
        `Bust/Waist/Hip/Length/Shoulder: ${d.measurementControls.bust}/${d.measurementControls.waist}/${d.measurementControls.hip}/${d.measurementControls.length}/${d.measurementControls.shoulder}\n`+
        `Size selector / generated rows: checked separately from editable fields\n`+
        `\n=== DEEP SIZE ROW FORENSICS ===${detail}\n`+
        `\n=== DEEP SIZE CHART FORENSICS ===\n`+
        (d.measurementForensics && d.measurementForensics.found ?
          ["Section found: YES", "Interactive controls: "+d.measurementForensics.interactiveCount, "Labels: "+JSON.stringify(d.measurementForensics.labels), "Controls and HTML:", ...d.measurementForensics.items.map((c,i)=>"#"+(i+1)+" "+c.tag+" id="+(c.id||"-")+" role="+(c.role||"-")+" aria="+(c.aria||"-")+" name="+(c.name||"-")+" type="+(c.type||"-")+" value="+c.value+" text="+c.text+" placeholder="+(c.placeholder||"-")+" popup="+(c.popup||"-")+" expanded="+(c.expanded||"-")+" x="+c.x+" y="+c.y+" w="+c.w+" h="+c.h+" class="+c.class+"\nHTML: "+c.html)].join("\n") :
          "Section found: NO (heading matches: "+(d.measurementForensics?.headingCount||0)+")\nNo fields modified.")
      });
      return;
    }
    if(msg.action==="jk321_apply"){sendResponse({ok:true,message:await applyComplete(msg)});return;}
    if(msg.action==="jk321_fill_measurements"){const m=await fillMeasurements(msg.measurements);sendResponse({ok:true,message:`Measurements filled: ${m.cells} cells across ${m.rows} rows.`});return;}
    if(msg.action==="jk321_fill_sizes"){
      const s=await fillSizes(msg.sizes||SIZE_ORDER);
      const m=await fillMeasurements(msg.measurements||MEASURE);
      sendResponse({ok:true,message:
        `SIZE TABLE FILL v3.23\\n`+
        `Product sizes: ${s.filled}/${SIZE_ORDER.length}${s.failed.length?" — Missing: "+s.failed.join(", "):""}\\n`+
        `Measurement cells: ${m.cells}/${m.attempted}${m.failed.length?" — Failed: "+m.failed.join(", "):""}\\n`+
        `SKU/Delete: NOT TOUCHED`});
      return;
    }
    if(msg.action==="jk321_fill_price"){const rows=findPriceRows();for(const r of rows)setPrice(r,[msg.values?.price,msg.values?.returns,msg.values?.mrp,msg.values?.inventory]);sendResponse({ok:true,message:`Price/stock filled: ${rows.length} rows. SKU/Delete: NOT TOUCHED`});return;}
  }catch(e){sendResponse({ok:false,error:true,message:e?.message||String(e)});}})();return true;});
})();
