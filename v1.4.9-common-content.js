(()=>{
if(window.__JK_TEMPLATE_MANAGER_V149__)return;
window.__JK_TEMPLATE_MANAGER_V149__=true;

const SIZES=["S","M","L","XL","XXL","XXXL","4XL","5XL","6XL","7XL"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>{
  if(!e)return false;
  const r=e.getBoundingClientRect(),s=getComputedStyle(e);
  return r.width>0&&r.height>0&&s.display!=="none"&&s.visibility!=="hidden";
};
const text=e=>(e?.innerText||e?.textContent||"").replace(/\s+/g," ").trim();
const norm=s=>String(s??"").replace(/\s+/g," ").trim().toLowerCase();
const key=e=>e?.getAttribute("name")||e?.getAttribute("data-testid")||e?.getAttribute("aria-label")||e?.getAttribute("placeholder")||"";
const val=e=>{
  if(!e)return "";
  if("value" in e)return String(e.value??"").trim();
  return text(e);
};
const controlsOf=root=>[...root.querySelectorAll('input:not([type="hidden"]),textarea,select,[role="combobox"]')].filter(vis);
function allControls(){return controlsOf(document);}
function labelFor(e){
  if(!e)return "";
  const id=e.id;
  if(id){const l=document.querySelector(`label[for="${CSS.escape(id)}"]`);if(l&&vis(l))return text(l);}
  let p=e.parentElement;
  for(let i=0;i<3&&p;i++,p=p.parentElement){
    const ls=[...p.querySelectorAll("label")].filter(vis);if(ls.length)return text(ls[ls.length-1]);
  }
  return "";
}
function controlDescriptor(e,index){return{index,key:key(e),value:val(e),placeholder:e.getAttribute("placeholder")||"",label:labelFor(e),tag:e.tagName,type:e.getAttribute("type")||""};}
function isSizeSelectorElement(e){
  if(!e)return false;
  const own=(key(e)+" "+(e.getAttribute("placeholder")||"")+" "+labelFor(e)).toLowerCase();
  if(/\bsize\b/.test(own) && !/price|inventory/.test(own))return true;
  let p=e.parentElement;
  for(let i=0;i<5&&p;i++,p=p.parentElement){
    const t=norm(text(p));
    if(t.length<=180 && /\bsize\b/.test(t) && !/meesho price|return price|mrp|inventory/.test(t)){
      const r=p.getBoundingClientRect();
      if(r.width>120 && r.height>20)return true;
    }
  }
  return false;
}

// v1.4.9 COMMON-ONLY SAFETY:
// The separate Price + Size extension owns ALL size selectors, size rows,
// measurements, price, return price, MRP and inventory. This extension must
// never capture or apply any of those controls.
function isPriceOrSizeField(el){
  if(!el) return false;

  const own = [
    el.getAttribute?.("name"),
    el.getAttribute?.("id"),
    el.getAttribute?.("aria-label"),
    el.getAttribute?.("placeholder"),
    el.getAttribute?.("title"),
    el.getAttribute?.("data-testid"),
    el.getAttribute?.("data-field"),
    labelFor(el),
    key(el)
  ].filter(Boolean).join(" ").toLowerCase();

  // Direct field names belonging to the separate Price + Size extension.
  if(/\b(meesho price|wrong\/defective returns price|return price|mrp|inventory|sku)\b/i.test(own)) return true;
  if(/\b(size|bust size|waist size|hip size|length size|shoulder width)\b/i.test(own)) return true;

  // Meesho's size selector.
  if(isSizeSelectorElement(el)) return true;

  // Measurement/price grid detection.
  // A normal common field is usually isolated; Meesho's size/price rows contain
  // several controls together. Walk only nearby ancestors so the whole page
  // container is never classified as a size/price table.
  let p = el.parentElement;
  for(let level=0; level<7 && p; level++, p=p.parentElement){
    const controls=[...p.querySelectorAll("input,select,textarea,[role='combobox'],[role='spinbutton']")]
      .filter(vis);

    if(controls.length >= 4){
      const t=norm(text(p));
      const hasMeasurementHeader =
        /\bbust\s*size\b/.test(t) ||
        /\bwaist\s*size\b/.test(t) ||
        /\bhip\s*size\b/.test(t) ||
        /\blength\s*size\b/.test(t) ||
        /\bshoulder\s*(width|size)\b/.test(t);

      const hasPriceHeader =
        /\bmeesho\s*price\b/.test(t) ||
        /\bwrong\/defective\s*returns?\s*price\b/.test(t) ||
        /\bmrp\b/.test(t) ||
        /\binventory\b/.test(t);

      if(hasMeasurementHeader || hasPriceHeader) return true;

      // A compact row with 4+ dropdown/input controls is also treated as a
      // size/price row when its controls are mostly selects/numeric inputs.
      const selects=controls.filter(x =>
        x.tagName==="SELECT" ||
        x.getAttribute("role")==="combobox" ||
        /select|choose/i.test(x.getAttribute("placeholder")||"")
      ).length;
      const numeric=controls.filter(x => x.tagName==="INPUT" && x.type==="number").length;
      if(selects >= 4 || numeric >= 4) return true;
    }
  }

  return false;
}
function common(){
  return allControls()
    .filter(e=>!isSizeSelectorElement(e) && !isPriceOrSizeField(e))
    .map(controlDescriptor)
    .filter(x=>x.key||x.value||x.label);
}
function findHeader(term){
  const n=norm(term), els=[...document.querySelectorAll("th,[role=columnheader],div,span,p,label")].filter(vis);
  let best=null,bs=1e9;
  for(const e of els){
    const t=norm(text(e));
    if(!t||!t.includes(n))continue;
    const childSame=[...e.children].some(c=>norm(text(c))===t);
    if(childSame)continue;
    const area=e.getBoundingClientRect().width*e.getBoundingClientRect().height;
    if(area<bs){bs=area;best=e;}
  }
  return best;
}
function nearestRegion(headers){
  if(!headers.length)return null;
  let p=headers[0].parentElement;
  for(let level=0;level<9&&p;level++,p=p.parentElement){
    const t=norm(text(p));
    if(headers.every(h=>t.includes(norm(text(h)))))return p;
  }
  return headers[0].parentElement;
}

// Proven price-row mapper from JK_Meesho_Size_Price_Autofill_v1.3.
// Meesho's catalog grid uses 11 controls per size row: 4 number inputs
// (Price/Return/MRP/Inventory), 6 text/custom controls and 1 Delete button.
function provenRows(){
  const out=[];
  const all=[...document.querySelectorAll("tr,[role='row'],div")];
  for(const el of all){
    if(!vis(el))continue;
    const c=[...el.querySelectorAll("input,button")].filter(vis);
    if(c.length!==11)continue;
    const nums=c.filter(x=>x.tagName==="INPUT"&&x.type==="number");
    const ins=c.filter(x=>x.tagName==="INPUT");
    const btn=c.filter(x=>x.tagName==="BUTTON");
    const sel=ins.filter(x=>norm(x.placeholder)==="select");
    if(nums.length!==4||ins.length!==10||btn.length!==1||sel.length<5)continue;
    let size=null,node=el;
    for(let k=0;k<3&&!size&&node;k++,node=node.parentElement){
      const t=" "+text(node)+" ";
      for(const candidate of SIZES){
        if(new RegExp("\\s"+candidate.replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&")+"\\s").test(t.toUpperCase())){size=candidate;break;}
      }
    }
    if(!size)continue;
    out.push({el,size,controls:c,top:el.getBoundingClientRect().top});
  }
  out.sort((a,b)=>a.top-b.top);
  const result=[];
  for(const r of out){
    if(result.some(x=>x.size===r.size))continue;
    if(result.some(x=>x.el.contains(r.el)||r.el.contains(x.el)))continue;
    result.push(r);
  }
  return result.sort((a,b)=>SIZES.indexOf(a.size)-SIZES.indexOf(b.size));
}
function provenSnapshot(){
  const rows=provenRows();
  if(!rows.length)return null;
  const data=rows.map(r=>{
    const nums=r.controls.filter(x=>x.tagName==="INPUT"&&x.type==="number");
    const sels=r.controls.filter(x=>x.tagName==="INPUT"&&norm(x.placeholder)==="select").slice(0,5);
    return {
      size:r.size,
      price:val(nums[0]),
      returnPrice:val(nums[1]),
      mrp:val(nums[2]),
      inventory:val(nums[3]),
      measurements:sels.map(val)
    };
  });
  return data;
}
async function applyProvenPriceRows(savedRows){
  const live=provenRows();
  if(!live.length)return {used:false,filled:0,failed:0,verified:0};
  const bySize=new Map(savedRows.map(x=>[String(x.size).toUpperCase(),x]));
  let filled=0,failed=0,verified=0;
  for(const row of live){
    const d=bySize.get(row.size);
    if(!d)continue;
    const nums=row.controls.filter(x=>x.tagName==="INPUT"&&x.type==="number");
    const values=[d.price,d.returnPrice,d.mrp,d.inventory];
    for(let i=0;i<4;i++){
      if(values[i]===""||values[i]==null)continue;
      if(nums[i]){nativeSet(nums[i],values[i]);filled++;}else failed++;
    }
  }
  await sleep(350);
  const check=provenRows();
  for(const row of check){
    const d=bySize.get(row.size);if(!d)continue;
    const nums=row.controls.filter(x=>x.tagName==="INPUT"&&x.type==="number");
    const values=[d.price,d.returnPrice,d.mrp,d.inventory];
    if(nums.length>=4 && values.every((v,i)=>v===""||v==null||String(nums[i].value).trim()===String(v).trim()))verified++;
  }
  return {used:true,filled,failed,verified};
}

function tableInfo(){
  const tables=[...document.querySelectorAll('table,[role="table"]')].filter(vis);
  for(const table of tables){
    const heads=[...table.querySelectorAll('th,[role="columnheader"]')].filter(vis).map(text);
    const blob=norm(heads.join(" | "));
    if(blob.includes("meesho price")&&blob.includes("mrp")&&blob.includes("inventory"))return {table,heads,kind:"table"};
  }
  const wanted=["Meesho Price","Wrong/Defective Returns Price","MRP","Inventory"];
  const headers=wanted.map(findHeader);
  if(headers.every(Boolean)){
    const region=nearestRegion(headers);
    return {table:region,heads:headers.map(text),kind:"grid",headers};
  }
  return null;
}
function getTableRows(info){
  if(!info?.table)return [];
  if(info.kind==="table"){
    const rs=[...info.table.querySelectorAll('tbody tr,[role="row"]')].filter(vis);
    if(rs.length)return rs;
  }
  const cs=controlsOf(info.table);
  const groups=[];
  for(const c of cs){
    const top=Math.round(c.getBoundingClientRect().top/6)*6;
    let g=groups.find(x=>Math.abs(x.top-top)<=8);
    if(!g){g={top,els:[]};groups.push(g);}g.els.push(c);
  }
  return groups.sort((a,b)=>a.top-b.top).map(g=>g.els.sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left));
}
function cellControls(row){return row instanceof Element?controlsOf(row):(row?.els||[]);}
function sizeFromText(t){
  const s=String(t||"").toUpperCase().replace(/\s+/g," ");
  const m=s.match(/(?:^|\s)(7XL|6XL|5XL|4XL|XXXL|XXL|XL|L|M|S)(?:\s|$)/);
  return m&&SIZES.includes(m[1])?m[1]:"";
}
function rowSize(row, index){
  if(row instanceof Element){
    const direct=[...row.querySelectorAll("td,[role=cell],div,span")].filter(vis);
    for(const e of direct){const s=sizeFromText(text(e));if(s)return s;}
    const s=sizeFromText(text(row));if(s)return s;
  }else{
    const y=row.top;
    const near=[...document.querySelectorAll("td,div,span,label,p")].filter(vis).filter(e=>Math.abs(e.getBoundingClientRect().top-y)<16).sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left);
    for(const e of near){const s=sizeFromText(text(e));if(s)return s;}
  }
  return SIZES[index]||"";
}
function columnMap(info){
  if(info.kind==="table"){
    const heads=[...info.table.querySelectorAll('th,[role="columnheader"]')].filter(vis);
    const wanted={price:["meesho price","price"],returnPrice:["wrong/defective returns price","return price"],mrp:["mrp"],inventory:["inventory"]};
    const out={};
    for(const k in wanted){out[k]=-1;for(const w of wanted[k]){const i=heads.findIndex(h=>norm(text(h)).includes(w));if(i>=0){out[k]=i;break;}}}
    return out;
  }
  const terms={price:"meesho price",returnPrice:"wrong/defective returns price",mrp:"mrp",inventory:"inventory"};
  const out={};
  for(const k in terms){const h=findHeader(terms[k]);out[k]=h?h.getBoundingClientRect().left+h.getBoundingClientRect().width/2:-1;}
  return out;
}
function valueByGrid(row,info,map,k,used){
  const cs=cellControls(row).filter(vis); if(!cs.length)return null;
  if(info.kind==="table"){
    const i=map[k];return i>=0?cs[i]||null:null;
  }
  const x=map[k];if(x<0)return null;
  let best=null,bd=1e9;
  for(const c of cs){if(used?.has(c))continue;const r=c.getBoundingClientRect(),d=Math.abs((r.left+r.width/2)-x);if(d<bd){bd=d;best=c;}}
  return best;
}
function tableSnapshot(){
  const proven=provenSnapshot();
  if(proven){
    return {headers:["Size","Meesho Price","Wrong/Defective Returns Price","MRP","Inventory"],rows:proven,selectedSizes:proven.map(x=>x.size),_kind:"proven"};
  }
  const info=tableInfo();if(!info)return null;
  const rows=getTableRows(info);if(!rows.length)return null;
  const map=columnMap(info), data=[];
  for(let i=0;i<rows.length;i++){
    const row=rows[i], used=new Set();
    const get=k=>{const e=valueByGrid(row,info,map,k,used);if(e)used.add(e);return e?val(e):"";};
    const d={row:i,size:rowSize(row,i),price:get("price"),returnPrice:get("returnPrice"),mrp:get("mrp"),inventory:get("inventory")};
    if(d.price||d.returnPrice||d.mrp||d.inventory||d.size)data.push(d);
  }
  return {headers:info.heads,rows:data,selectedSizes:data.map(x=>x.size),_kind:info.kind};
}
function capture(){
  const c = common().filter(x => {
    try {
      const raw = JSON.stringify(x).toLowerCase();
      return !/(meesho price|return price|defective|mrp|inventory|\bsize\b|bust size|waist size|hip size|length size|shoulder width|sku)/.test(raw);
    } catch(e) { return true; }
  });
  return {
    version: 7,
    meta:{
      createdAt:new Date().toISOString(),
      fieldsCaptured:c.length,
      sizeRows:0,
      priceRows:0
    },
    common:c,
    sizeRows:[],
    table:{headers:[],rows:[],selectedSizes:[]}
  };
}
function sameValue(a,b){return norm(a)===norm(b);}
function fieldScore(e,f,index){
  let score=0;const k=key(e),v=val(e),p=e.getAttribute("placeholder")||"",l=labelFor(e);
  if(f.key&&k===f.key)score+=100;if(f.label&&norm(l)===norm(f.label))score+=80;if(f.placeholder&&norm(p)===norm(f.placeholder))score+=40;if(f.value&&sameValue(v,f.value))score+=20;if(f.index===index)score+=8;return score;
}
function findField(f){
  // Reject legacy Price/Size descriptors before DOM matching.
  const fd=[f?.key,f?.label,f?.placeholder,f?.name].filter(Boolean).join(" ").toLowerCase();
  if(/\b(meesho price|wrong\/defective|return price|mrp|inventory|sku|size|bust size|waist size|hip size|length size|shoulder width)\b/i.test(fd)) return null;
  const a=allControls().filter(e=>!isPriceOrSizeField(e));
  if(!a.length)return null;if(Number.isInteger(f.index)&&a[f.index]){const e=a[f.index];if((f.key&&key(e)===f.key)||(f.label&&norm(labelFor(e))===norm(f.label)))return e;}let best=null,bs=0;a.forEach((e,i)=>{const s=fieldScore(e,f,i);if(s>bs){bs=s;best=e;}});return bs>=20?best:null;}
function nativeSet(e,v){const str=String(v??"");try{e.focus({preventScroll:true});}catch{}const proto=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const d=Object.getOwnPropertyDescriptor(proto,"value");if(d?.set)d.set.call(e,str);else e.value=str;for(const type of ["input","change","blur"])e.dispatchEvent(new Event(type,{bubbles:true}));}
function visibleOptions(){return [...document.querySelectorAll('[role="option"],[role="listbox"] li,li,button')].filter(vis);}
function optionMatch(want){const n=norm(want),opts=visibleOptions();return opts.find(x=>norm(text(x))===n)||opts.find(x=>norm(text(x)).startsWith(n))||opts.find(x=>norm(text(x)).includes(n))||null;}
async function chooseDropdown(e,want){const target=String(want??"").trim();if(!target)return false;try{e.scrollIntoView({block:"center",inline:"nearest"});}catch{}await sleep(60);try{e.focus({preventScroll:true});e.click();}catch{}await sleep(180);let o=optionMatch(target);if(o){o.click();await sleep(220);return true;}const active=document.activeElement;if(active&&active!==e&&active.matches('input:not([type="hidden"] )')){nativeSet(active,target);await sleep(220);o=optionMatch(target);if(o){o.click();await sleep(220);return true;}}try{e.focus({preventScroll:true});for(let i=0;i<40;i++){e.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",code:"ArrowDown",bubbles:true}));await sleep(10);o=optionMatch(target);if(o){o.click();await sleep(180);return true;}}e.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",bubbles:true}));}catch{}return false;}
function isDropdown(e){return e.tagName==="SELECT"||e.getAttribute("role")==="combobox"||/select|choose|option/i.test(e.getAttribute("placeholder")||"")||e.hasAttribute("aria-haspopup");}
async function applyTable(t){
  const saved=t?.table?.rows||[];if(!saved.length)return {ok:false,filled:0,failed:0,message:"Template me price table data nahi hai."};
  const proven=await applyProvenPriceRows(saved);
  if(proven.used){
    return {ok:true,filled:proven.filled,failed:proven.failed,verified:proven.verified,rows:saved.length,mode:"proven-v1.3"};
  }
  const info=tableInfo();if(!info)return {ok:false,filled:0,failed:saved.length,message:"Price table nahi mila."};
  const rows=getTableRows(info),map=columnMap(info);let filled=0,failed=0;
  for(let i=0;i<saved.length;i++){
    const row=rows[i];if(!row){failed++;continue;}const used=new Set(),d=saved[i];
    for(const k of ["price","returnPrice","mrp","inventory"]){if(d[k]===""||d[k]==null)continue;const e=valueByGrid(row,info,map,k,used);if(e){nativeSet(e,d[k]);used.add(e);filled++;}else failed++;}
  }
  await sleep(500);return {ok:true,filled,failed,rows:saved.length};
}
async function closeOpenMenus(){
  try{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",keyCode:27,which:27,bubbles:true}));}catch{}
  await sleep(80);
}
async function apply(t){
  const result={text:0,dropdown:0,verified:0,failed:[],price:0,priceFailed:0,priceVerified:0,priceMode:"fallback"};
  await closeOpenMenus();
  const fields=t?.common||[];
  for(let i=0;i<fields.length;i++){
    const f=fields[i],e=findField(f);
    if(e && (isSizeSelectorElement(e) || isPriceOrSizeField(e)))continue;
    if(!e){result.failed.push(f.label||f.key||f.value||`field ${i+1}`);continue;}
    if(isDropdown(e)){
      if(await chooseDropdown(e,f.value))result.dropdown++;
      else result.failed.push(f.label||f.key||f.value);
    }else{
      nativeSet(e,f.value);result.text++;
    }
  }
  await sleep(300);
  for(const f of fields){const e=findField(f);if(e&&!isPriceOrSizeField(e)&&sameValue(val(e),f.value))result.verified++;}
  // Price/Size extension is separate. This Template Manager intentionally
  // does NOT apply price, inventory, size, or measurement-table fields.
  await closeOpenMenus();
  return result;
}
chrome.runtime.onMessage.addListener((m,s,send)=>{
  (async()=>{
    try{
      if(m.action==="scan"){
        const t=capture();
        send({ok:true,message:`Scan complete.\nCommon fields: ${t.meta.fieldsCaptured}\nPrice/Size section: NOT SCANNED`});
        return;
      }
      if(m.action==="capture"){
        send({ok:true,template:capture()});
        return;
      }
      if(m.action==="apply"){
        const r=await apply(m.data.template);
        const total=(m.data.template.common||[]).length;
        const notApplied=r.failed.length?`Not applied: ${r.failed.slice(0,15).join(", ")}`:"All captured fields verified.";
        send({ok:true,result:r,message:`Template applied.\nText fields: ${r.text}\nDropdowns: ${r.dropdown}\nVerified: ${r.verified}/${total}\n${notApplied}\nPrice/Size section: NOT TOUCHED`});
        return;
      }
      if(m.action==="ping"){
        send({ok:true,message:"Ready"});
        return;
      }
    }catch(e){
      send({ok:false,message:"Error: "+(e?.message||e)});
    }
  })();
  return true;
});
})();
