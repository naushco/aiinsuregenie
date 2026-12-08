import React, { useState, useEffect, useRef } from "react";

var STORAGE_KEY = "aiinsuregenie-partners-v3";
var SHARED = true; // Both dashboard and chatbot read from this

// On a live site the dashboard talks to your backend. Set the address in public/config.js.
// Inside Claude's preview it keeps using shared storage, so demos still work.
var API_BASE = (typeof window !== "undefined" && window.AIG_CONFIG && window.AIG_CONFIG.apiBase) || "https://api.aiinsuregenie.com";
var PREVIEW_MODE = typeof window !== "undefined" && !!window.storage;
function getToken() { try { return sessionStorage.getItem("aig_admin") || ""; } catch (e) { return ""; } }
function putToken(t) { try { if (t) sessionStorage.setItem("aig_admin", t); else sessionStorage.removeItem("aig_admin"); } catch (e) {} }

var DEFAULT_PARTNERS = [
  {id:"p1",name:"Super Budget Insurance",logo:"🧞",badge:"BEST VALUE",bc:"#0074D4",rating:4.5,payout:6.00,link:"https://superbudgetinsurance.com",enabled:true,leads:1247,revenue:7482,cr:6.9, priority:3,boost:0,pinned:false,featured:false,customTag:"",features:"Snapshot discount, Name Your Price, Multi-car discount",bestFor:"budget",supportsPrefill:false},
  {id:"p2",name:"QuoteWizard",logo:"🔮",badge:"TOP MATCH",bc:"#6D28D9",rating:4.4,payout:10.00,link:"https://auto.quotewizard.com",enabled:true,leads:834,revenue:8340,cr:8.2, priority:1,boost:0,pinned:false,featured:false,customTag:"",features:"Fast comparison, 10+ carriers, Best rate guarantee",bestFor:"comparison",supportsPrefill:false},
  {id:"p3",name:"LendingTree",logo:"🌳",badge:"PREMIUM",bc:"#059669",rating:4.6,payout:15.00,link:"https://lendingtree.com/auto",enabled:true,leads:621,revenue:9315,cr:12.1, priority:2,boost:0,pinned:false,featured:false,customTag:"",features:"Multiple offers, Trusted brand, Easy comparison",bestFor:"comprehensive",supportsPrefill:false},
  {id:"p4",name:"Value Seeker",logo:"🔍",badge:"SAVINGS",bc:"#D97706",rating:3.9,payout:2.50,link:"https://value-seeker.com",enabled:false,leads:156,revenue:390,cr:1.2, priority:5,boost:0,pinned:false,featured:false,customTag:"",features:"Budget options, State minimum rates",bestFor:"budget",supportsPrefill:false},
  {id:"p5",name:"Solvant Auto",logo:"🚗",badge:"FAST QUOTE",bc:"#DC2626",rating:4.1,payout:4.00,link:"https://solvantauto.com",enabled:true,leads:934,revenue:3736,cr:4.8, priority:4,boost:0,pinned:false,featured:false,customTag:"",features:"Quick quotes, Instant coverage, Affordable",bestFor:"quick",supportsPrefill:false},
  {id:"p6",name:"SmartFinancial",logo:"💡",badge:"HIGHEST PAY",bc:"#0891B2",rating:4.7,payout:12.00,link:"https://smartfinancial.com",enabled:false,leads:0,revenue:0,cr:0, priority:2,boost:0,pinned:false,featured:false,customTag:"",features:"Top rates, Premium service, Smart matching",bestFor:"service",supportsPrefill:false},
];

// First-time list for a brand-new live site: everything OFF until you add real links and switch it on.
var SEED_PARTNERS = DEFAULT_PARTNERS.map(function(p) {
  return Object.assign({}, p, { enabled: false, leads: 0, revenue: 0, cr: 0 });
});

function Login(props) {
  var [pw, setPw] = useState("");
  var [err, setErr] = useState("");
  var [busy, setBusy] = useState(false);
  var go = async function() {
    if (!pw) return;
    setBusy(true); setErr("");
    try {
      var r = await fetch(API_BASE + "/api/partners?admin=1", { headers: { Authorization: "Bearer " + pw } });
      var j = {};
      try { j = await r.json(); } catch (e) {}
      if (r.ok) { putToken(pw); props.onSignedIn(pw); }
      else if (r.status === 401 || r.status === 429 || r.status === 503) setErr(j.error || "Couldn't sign in.");
      else setErr("Your backend returned an error. Check that it is deployed and that storage is connected.");
    } catch (e) { setErr("Can't reach your backend. Check the address in config.js."); }
    setBusy(false);
  };
  return (
    <div style={{minHeight:"100vh",background:"#faf8f3",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',sans-serif",padding:20}}>
      <div style={{width:"100%",maxWidth:360,background:"#FFF",border:"1px solid #e3e6ec",borderRadius:16,padding:28}}>
        <div style={{width:40,height:40,borderRadius:10,background:"#1e3a5f",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3.2l6.6 2.8v4.8c0 4.4-2.8 8-6.6 9.7-3.8-1.7-6.6-5.3-6.6-9.7V6z" fill="#ffc247"/><path d="M8.2 11.6l2 2 3.8-3.9" fill="none" stroke="#0f1b2d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div style={{fontSize:20,fontWeight:700,color:"#0f1b2d",marginBottom:4}}>AI InsureGenie admin</div>
        <div style={{fontSize:13,color:"#4a5a70",marginBottom:18}}>Enter your admin password to continue.</div>
        <label htmlFor="admin-pw" style={{display:"block",fontSize:12,fontWeight:600,color:"#0f1b2d",marginBottom:6}}>Password</label>
        <input id="admin-pw" type="password" autoFocus value={pw} onChange={function(e){setPw(e.target.value);}} onKeyDown={function(e){if(e.key==="Enter")go();}} style={{width:"100%",height:44,padding:"0 12px",borderRadius:10,border:"1px solid #c5ccd6",background:"#FFF",color:"#0f1b2d",fontSize:16,fontFamily:"inherit",boxSizing:"border-box"}} />
        {err ? <div role="alert" style={{fontSize:13,color:"#b42318",marginTop:10}}>{err}</div> : null}
        <button type="button" onClick={go} disabled={busy||!pw} style={{width:"100%",height:44,marginTop:16,border:"none",borderRadius:10,background:busy||!pw?"#c5ccd6":"#ffc247",color:busy||!pw?"#4a5a70":"#3d2600",fontSize:15,fontWeight:700,cursor:busy||!pw?"default":"pointer",fontFamily:"inherit"}}>{busy ? "Checking..." : "Sign in"}</button>
      </div>
    </div>
  );
}

// Shows the partner's uploaded logo, or the fallback emoji when there isn't one.
function LogoMark(props) {
  var size = props.size || 36;
  if (props.p.logoUrl) {
    return <img src={props.p.logoUrl} alt="" style={{width:size,height:size,objectFit:"contain",background:"#fff",borderRadius:Math.round(size*0.28),border:"1px solid #E2E8F0",padding:Math.round(size*0.12),boxSizing:"border-box",display:"block"}} />;
  }
  return <span style={{fontSize:Math.round(size*0.6)}}>{props.p.logo}</span>;
}

function EditModal({partner, onSave, onClose}) {
  var [form, setForm] = useState(Object.assign({priority:3,boost:0,pinned:false,featured:false,customTag:"",features:"",bestFor:"budget",placement:"top",weight:50,goals:[],states:""}, partner));
  var [tab, setTab] = useState("basic");
  var [logoErr, setLogoErr] = useState("");
  var update = function(field, val) { setForm(function(f) { var n = Object.assign({}, f); n[field] = val; return n; }); };
  var labelSt = {fontSize:11,fontWeight:600,color:"#64748B",display:"block",marginBottom:4,textTransform:"uppercase",letterSpacing:.5};
  var inputSt = {width:"100%",padding:"10px 12px",border:"1.5px solid #E2E8F0",borderRadius:10,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box"};
  // Reads an uploaded logo, shrinks it (so saved data stays small), and stores it on the partner.
  var onPickLogo = function(e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setLogoErr("");
    if (file.size > 2 * 1024 * 1024) { setLogoErr("That file is over 2 MB. Choose a smaller image."); return; }
    var reader = new FileReader();
    reader.onerror = function() { setLogoErr("Couldn't read that file."); };
    reader.onload = function() {
      var dataUrl = reader.result;
      if (file.type === "image/svg+xml") {
        if (dataUrl.length > 150000) { setLogoErr("That SVG is too large. Use a simpler SVG or a PNG."); return; }
        update("logoUrl", dataUrl);
        return;
      }
      var img = new Image();
      img.onerror = function() { setLogoErr("That doesn't look like a valid image."); };
      img.onload = function() {
        var scale = Math.min(1, 240 / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        update("logoUrl", c.toDataURL("image/png"));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };
  var tabBtnSt = function(active) { return {padding:"7px 14px",borderRadius:8,border:"none",background:active?"#0f1b2d":"transparent",color:active?"#FFF":"#94A3B8",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}; };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(15,27,45,.55)",backdropFilter:"blur(4px)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#FFF",borderRadius:16,maxWidth:520,width:"100%",boxShadow:"0 25px 60px rgba(0,0,0,.2)",overflow:"hidden",maxHeight:"90vh",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"20px 24px",borderBottom:"1px solid #F1F5F9",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <div style={{fontSize:17,fontWeight:700,color:"#0f1b2d",display:"flex",alignItems:"center",gap:10}}><LogoMark p={form} size={28} /> Edit Partner</div>
          <button onClick={onClose} style={{background:"#F1F5F9",border:"none",borderRadius:8,width:32,height:32,fontSize:16,cursor:"pointer",color:"#64748B"}}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{padding:"10px 24px",display:"flex",gap:4,borderBottom:"1px solid #F1F5F9",background:"#f7f9fc",flexShrink:0}}>
          {[["basic","Basic Info"],["placement","Chat placement"],["promote","Promote & Boost"],["display","Display & Features"]].map(function(t) {
            return <button key={t[0]} onClick={function(){setTab(t[0]);}} style={tabBtnSt(tab===t[0])}>{t[1]}</button>;
          })}
        </div>

        <div style={{padding:"20px 24px",display:"flex",flexDirection:"column",gap:14,overflowY:"auto",flex:1}}>

          {/* BASIC TAB */}
          {tab === "basic" && (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={labelSt}>Partner Name</label><input value={form.name} onChange={function(e){update("name",e.target.value);}} style={inputSt} /></div>
                <div><label style={labelSt}>Badge Text</label><input value={form.badge} onChange={function(e){update("badge",e.target.value);}} style={inputSt} /></div>
              </div>
              <div>
                <label style={labelSt}>Logo</label>
                <div style={{display:"flex",alignItems:"center",gap:14}}>
                  <div style={{width:68,height:68,borderRadius:14,border:"1.5px dashed #CBD5E1",background:"#f7f9fc",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <LogoMark p={form} size={52} />
                  </div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                      <label style={{padding:"8px 14px",borderRadius:10,background:"#0f1b2d",color:"#FFF",fontSize:13,fontWeight:600,cursor:"pointer"}}>
                        {form.logoUrl ? "Replace logo" : "Upload logo"}
                        <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onPickLogo} style={{display:"none"}} />
                      </label>
                      {form.logoUrl ? <button type="button" onClick={function(){update("logoUrl","");setLogoErr("");}} style={{padding:"8px 14px",borderRadius:10,border:"1.5px solid #E2E8F0",background:"#FFF",color:"#64748B",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Remove</button> : null}
                    </div>
                    <div style={{fontSize:11,color:"#94A3B8",marginTop:6,lineHeight:1.5}}>PNG, JPG, WebP or SVG. Square and wide logos both work. Use the logo file the advertiser gave you.</div>
                    {logoErr ? <div style={{fontSize:12,color:"#DC2626",marginTop:4}}>{logoErr}</div> : null}
                  </div>
                </div>
                <input value={form.logoUrl && form.logoUrl.indexOf("data:") === 0 ? "" : (form.logoUrl || "")} onChange={function(e){update("logoUrl",e.target.value.trim());}} placeholder="Or paste an image URL (https://...)" style={Object.assign({},inputSt,{marginTop:10,fontSize:13})} />
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={labelSt}>Fallback Emoji</label><input value={form.logo} onChange={function(e){update("logo",e.target.value);}} style={inputSt} /></div>
                <div>
                  <label style={labelSt}>Brand Color</label>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <input type="color" value={form.bc} onChange={function(e){update("bc",e.target.value);}} style={{width:40,height:40,border:"none",borderRadius:8,cursor:"pointer",padding:0}} />
                    <input value={form.bc} onChange={function(e){update("bc",e.target.value);}} style={Object.assign({},inputSt,{flex:1,width:"auto",fontFamily:"monospace",fontSize:13})} />
                  </div>
                </div>
              </div>
              <div><label style={labelSt}>Redirect / Quote Link</label><input value={form.link} onChange={function(e){update("link",e.target.value);}} placeholder="https://..." style={Object.assign({},inputSt,{fontSize:13})} /></div>

              <div style={{background:form.supportsPrefill?"#F0FDF4":"#FFFBEB",border:"1.5px solid "+(form.supportsPrefill?"#BBF7D0":"#FDE68A"),borderRadius:12,padding:14}}>
                <label style={{display:"flex",alignItems:"flex-start",gap:10,cursor:"pointer"}}>
                  <input type="checkbox" checked={form.supportsPrefill||false} onChange={function(e){update("supportsPrefill",e.target.checked);}} style={{width:18,height:18,marginTop:2,accentColor:"#0a6b50",flexShrink:0}} />
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:form.supportsPrefill?"#166534":"#92400E"}}>{form.supportsPrefill ? "✅ Pre-fill Verified" : "⚠️ Pre-fill Not Verified"}</div>
                    <div style={{fontSize:10.5,color:form.supportsPrefill?"#166534":"#92400E",opacity:.8,marginTop:3,lineHeight:1.5}}>
                      Only check this once you've manually confirmed their form actually reads your URL params and pre-fills name/phone/zip. Test by opening their link with ?first_name=Test&zip=10001 appended. Until verified, the chatbot shows honest "opens in a new tab" copy instead of promising pre-filled details.
                    </div>
                  </div>
                </label>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div><label style={labelSt}>CPL Payout ($)</label><input type="number" step="0.50" value={form.payout} onChange={function(e){update("payout",parseFloat(e.target.value)||0);}} style={inputSt} /></div>
                <div><label style={labelSt}>Rating (1-5)</label><input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={function(e){update("rating",parseFloat(e.target.value)||4);}} style={inputSt} /></div>
              </div>
              <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",padding:"8px 0"}}>
                <input type="checkbox" checked={form.enabled} onChange={function(e){update("enabled",e.target.checked);}} style={{width:18,height:18,accentColor:"#1e3a5f"}} />
                <span style={{fontSize:14,fontWeight:600,color:form.enabled?"#0a6b50":"#94A3B8"}}>{form.enabled ? "Enabled — Receiving Leads" : "Disabled — Paused"}</span>
              </label>
            </div>
          )}

          {/* CHAT PLACEMENT TAB */}
          {tab === "placement" && (
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              <div>
                <label style={labelSt}>How this partner appears in the chat</label>
                <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:6}}>
                  {[["top","Top pick","Can be shown as the one main recommendation."],["other","Other options only","Only shown when the user taps \"See other options\"."],["hidden","Hidden from chat","Kept in the dashboard but never shown."]].map(function(o) {
                    var on = (form.placement || "top") === o[0];
                    return <label key={o[0]} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 12px",borderRadius:10,border:on?"2px solid #1e3a5f":"1.5px solid #E2E8F0",background:on?"#e8eef6":"#FFF",cursor:"pointer"}}>
                      <input type="radio" name="placement" checked={on} onChange={function(){update("placement",o[0]);}} style={{marginTop:3,accentColor:"#1e3a5f"}} />
                      <span><span style={{display:"block",fontSize:13,fontWeight:700,color:"#0f1b2d"}}>{o[1]}</span><span style={{display:"block",fontSize:11,color:"#64748B",marginTop:2}}>{o[2]}</span></span>
                    </label>;
                  })}
                </div>
              </div>
              {(form.placement || "top") === "top" ? (
                <div>
                  <label style={labelSt}>Share of top-pick traffic</label>
                  <input type="range" min="0" max="100" step="5" value={form.weight == null ? 50 : form.weight} onChange={function(e){update("weight",parseInt(e.target.value));}} style={{width:"100%",accentColor:"#1e3a5f"}} />
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#94A3B8"}}><span>Never</span><span style={{fontSize:14,fontWeight:700,color:"#1e3a5f"}}>{form.weight == null ? 50 : form.weight}</span><span>Most</span></div>
                  <div style={{fontSize:11,color:"#94A3B8",marginTop:4,lineHeight:1.5}}>When several top-pick partners fit the same driver, the chat rotates between them by these numbers. Example: 70 and 30 means about 70% and 30% of drivers. A pinned partner always wins.</div>
                </div>
              ) : null}
              <div>
                <label style={labelSt}>Show for these goals</label>
                <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:4}}>
                  {[["price","Lowest price"],["coverage","Best coverage"],["service","Best service"]].map(function(g) {
                    var list = form.goals || []; var on = list.indexOf(g[0]) >= 0;
                    return <button key={g[0]} type="button" aria-pressed={on} onClick={function(){ update("goals", on ? list.filter(function(x){return x!==g[0];}) : list.concat([g[0]])); }} style={{padding:"8px 12px",borderRadius:10,border:on?"2px solid #1e3a5f":"1.5px solid #E2E8F0",background:on?"#e8eef6":"#FFF",color:on?"#1e3a5f":"#64748B",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{g[1]}</button>;
                  })}
                </div>
                <div style={{fontSize:11,color:"#94A3B8",marginTop:4}}>{(form.goals||[]).length ? "Only shown to drivers who pick these goals." : "None selected = shown for every goal."}</div>
              </div>
              <div>
                <label style={labelSt}>States served</label>
                <input value={form.states||""} onChange={function(e){update("states",e.target.value.toUpperCase());}} placeholder="Leave empty for all states, or e.g. VA, NC, TX" style={inputSt} />
                <div style={{fontSize:11,color:"#94A3B8",marginTop:4}}>Use 2-letter state codes, separated by commas.</div>
              </div>
            </div>
          )}

          {/* PROMOTE TAB */}
          {tab === "promote" && (
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              {/* Priority */}
              <div>
                <label style={labelSt}>Priority (1 = shown first, 5 = shown last)</label>
                <div style={{display:"flex",gap:6,marginTop:6}}>
                  {[1,2,3,4,5].map(function(n) {
                    return <button key={n} onClick={function(){update("priority",n);}} style={{width:44,height:44,borderRadius:10,border:form.priority===n?"2px solid #1e3a5f":"1.5px solid #E2E8F0",background:form.priority===n?"#e8eef6":"#FFF",color:form.priority===n?"#1e3a5f":"#64748B",fontSize:16,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}>{n}</button>;
                  })}
                </div>
                <div style={{fontSize:11,color:"#94A3B8",marginTop:4}}>Lower number = higher position in chatbot results</div>
              </div>

              {/* Boost */}
              <div>
                <label style={labelSt}>Boost Score (+0 to +50)</label>
                <input type="range" min="0" max="50" value={form.boost||0} onChange={function(e){update("boost",parseInt(e.target.value));}} style={{width:"100%",accentColor:"#1e3a5f"}} />
                <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                  <span style={{fontSize:11,color:"#94A3B8"}}>No boost</span>
                  <span style={{fontSize:14,fontWeight:700,color:form.boost>0?"#1e3a5f":"#94A3B8",fontFamily:"'JetBrains Mono',monospace"}}>+{form.boost||0}</span>
                  <span style={{fontSize:11,color:"#94A3B8"}}>Max boost</span>
                </div>
                <div style={{fontSize:11,color:"#94A3B8",marginTop:2}}>Adds extra score to push this partner higher in matching algorithm</div>
              </div>

              {/* Pin to Top */}
              <div style={{background:"#F0F9FF",border:"1.5px solid #BAE6FD",borderRadius:12,padding:14}}>
                <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
                  <input type="checkbox" checked={form.pinned||false} onChange={function(e){update("pinned",e.target.checked);}} style={{width:20,height:20,accentColor:"#1e3a5f"}} />
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:"#0369A1"}}>📌 Pin to #1 Position</div>
                    <div style={{fontSize:11,color:"#0369A1",opacity:.7,marginTop:2}}>Always show this partner as the first card. Overrides priority & scoring.</div>
                  </div>
                </label>
              </div>

              {/* Featured Highlight */}
              <div style={{background:"#FFFBEB",border:"1.5px solid #FDE68A",borderRadius:12,padding:14}}>
                <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
                  <input type="checkbox" checked={form.featured||false} onChange={function(e){update("featured",e.target.checked);}} style={{width:20,height:20,accentColor:"#D97706"}} />
                  <div>
                    <div style={{fontSize:14,fontWeight:700,color:"#92400E"}}>⭐ Featured Partner</div>
                    <div style={{fontSize:11,color:"#92400E",opacity:.7,marginTop:2}}>Adds a gold "RECOMMENDED" highlight border + badge on the card.</div>
                  </div>
                </label>
              </div>

              {/* Custom Tag */}
              <div>
                <label style={labelSt}>Custom Promotion Tag (shown on card)</label>
                <input value={form.customTag||""} onChange={function(e){update("customTag",e.target.value);}} placeholder="e.g. BEST FOR YOU, #1 PICK, EDITOR'S CHOICE, MOST POPULAR" style={inputSt} />
                <div style={{display:"flex",gap:4,marginTop:6,flexWrap:"wrap"}}>
                  {["BEST FOR YOU","#1 PICK","MOST POPULAR","RECOMMENDED","EDITOR'S CHOICE","TRENDING"].map(function(tag) {
                    return <button key={tag} onClick={function(){update("customTag",tag);}} style={{padding:"4px 10px",borderRadius:14,border:form.customTag===tag?"1.5px solid #1e3a5f":"1px solid #E2E8F0",background:form.customTag===tag?"#e8eef6":"#FFF",color:form.customTag===tag?"#1e3a5f":"#94A3B8",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{tag}</button>;
                  })}
                </div>
              </div>
            </div>
          )}

          {/* DISPLAY TAB */}
          {tab === "display" && (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div>
                <label style={labelSt}>Features (comma-separated, shown as bullet points on card)</label>
                <input value={form.features||""} onChange={function(e){update("features",e.target.value);}} placeholder="e.g. Fast quotes, Military discount, Bundle savings" style={inputSt} />
                <div style={{marginTop:6,display:"flex",flexDirection:"column",gap:3}}>
                  {(form.features||"").split(",").filter(Boolean).map(function(f,i) {
                    return <div key={i} style={{fontSize:12,color:"#374151",display:"flex",alignItems:"center",gap:4}}><span style={{color:form.bc,fontWeight:700}}>✓</span>{f.trim()}</div>;
                  })}
                </div>
              </div>
              <div>
                <label style={labelSt}>Best For Category</label>
                <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                  {["budget","comparison","comprehensive","service","quick","military","high-risk","young","family","digital"].map(function(cat) {
                    return <button key={cat} onClick={function(){update("bestFor",cat);}} style={{padding:"6px 12px",borderRadius:16,border:form.bestFor===cat?"2px solid #1e3a5f":"1.5px solid #E2E8F0",background:form.bestFor===cat?"#e8eef6":"#FFF",color:form.bestFor===cat?"#1e3a5f":"#64748B",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",textTransform:"capitalize"}}>{cat}</button>;
                  })}
                </div>
                <div style={{fontSize:11,color:"#94A3B8",marginTop:4}}>Affects smart matching — this partner shows higher when user's priority matches this category</div>
              </div>

              {/* Live Card Preview */}
              <div>
                <label style={labelSt}>Live Card Preview</label>
                <div style={{background:"#f7f9fc",borderRadius:12,padding:16,border:"1px solid #E2E8F0"}}>
                  <div style={{maxWidth:260}}>
                    <div style={{background:"#FFF",borderRadius:12,overflow:"hidden",border:form.featured?"2px solid #F59E0B":"1px solid #E5E7EB",boxShadow:form.featured?"0 4px 20px rgba(245,158,11,.2)":"0 1px 4px rgba(0,0,0,.04)",position:"relative"}}>
                      {(form.customTag || form.featured) && (
                        <div style={{position:"absolute",top:-1,left:"50%",transform:"translateX(-50%)",background:form.featured?"linear-gradient(135deg,#F59E0B,#EF4444)":"#1e3a5f",color:"#FFF",fontSize:8,fontWeight:700,padding:"3px 10px",borderRadius:"0 0 8px 8px",zIndex:2,whiteSpace:"nowrap",letterSpacing:.5}}>
                          {form.customTag || "⭐ RECOMMENDED"}
                        </div>
                      )}
                      <div style={{background:"linear-gradient(135deg,"+form.bc+"10,"+form.bc+"04)",padding:form.customTag||form.featured?"18px 12px 8px":"10px 12px 8px",borderBottom:"1px solid #F3F4F6"}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <LogoMark p={form} size={30} />
                            <div>
                              <div style={{fontSize:13,fontWeight:700,color:"#111"}}>{form.name}</div>
                              <div style={{fontSize:9,color:"#6B7280"}}>{form.rating} ★</div>
                            </div>
                          </div>
                          <span style={{background:form.bc,color:"#FFF",fontSize:7,fontWeight:700,padding:"2px 6px",borderRadius:12}}>{form.badge}</span>
                        </div>
                      </div>
                      <div style={{padding:"8px 12px"}}>
                        <div style={{fontSize:20,fontWeight:800,color:"#111"}}>$89<span style={{fontSize:10,color:"#6B7280",fontWeight:400}}>/mo</span></div>
                        {(form.features||"").split(",").filter(Boolean).slice(0,3).map(function(f,i) {
                          return <div key={i} style={{fontSize:10,color:"#374151",display:"flex",alignItems:"center",gap:4,marginTop:3}}><span style={{color:form.bc,fontWeight:700}}>✓</span>{f.trim()}</div>;
                        })}
                      </div>
                      <div style={{padding:"0 12px 10px"}}><div style={{width:"100%",padding:7,textAlign:"center",background:"linear-gradient(135deg,"+form.bc+","+form.bc+"DD)",color:"#FFF",borderRadius:8,fontSize:11,fontWeight:700}}>View My Quote →</div></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{padding:"16px 24px",borderTop:"1px solid #F1F5F9",display:"flex",gap:10,justifyContent:"flex-end",flexShrink:0}}>
          <button onClick={onClose} style={{padding:"10px 20px",border:"1.5px solid #E2E8F0",borderRadius:10,background:"#FFF",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748B"}}>Cancel</button>
          <button onClick={function(){onSave(form);}} style={{padding:"10px 24px",border:"none",borderRadius:10,background:"#ffc247",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",color:"#3d2600"}}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function LivePreviewCard({p, idx}) {
  var [hov, setHov] = useState(false);
  var feats = (p.features||"").split(",").filter(Boolean).slice(0,3);
  return (
    <div onMouseEnter={function(){setHov(true);}} onMouseLeave={function(){setHov(false);}} style={{minWidth:220,maxWidth:240,background:"#FFF",borderRadius:12,overflow:"hidden",border:p.featured?"2px solid #F59E0B":hov?"1.5px solid "+p.bc+"50":"1px solid #E5E7EB",boxShadow:p.featured?"0 4px 20px rgba(245,158,11,.15)":hov?"0 8px 24px "+p.bc+"15":"0 1px 4px rgba(0,0,0,.04)",transform:hov?"translateY(-2px)":"none",transition:"all .3s",flexShrink:0,position:"relative"}}>
      {(p.customTag || p.featured) && (
        <div style={{position:"absolute",top:-1,left:"50%",transform:"translateX(-50%)",background:p.featured?"linear-gradient(135deg,#F59E0B,#EF4444)":"#1e3a5f",color:"#FFF",fontSize:7.5,fontWeight:700,padding:"2px 10px",borderRadius:"0 0 8px 8px",zIndex:2,whiteSpace:"nowrap",letterSpacing:.5}}>
          {p.customTag || "⭐ RECOMMENDED"}
        </div>
      )}
      <div style={{background:"linear-gradient(135deg,"+p.bc+"10,"+p.bc+"04)",padding:(p.customTag||p.featured)?"16px 12px 8px":"10px 12px 8px",borderBottom:"1px solid #F3F4F6"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <LogoMark p={p} size={30} />
            <div>
              <div style={{fontSize:12.5,fontWeight:700,color:"#111"}}>{p.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:1}}>
                {[1,2,3,4,5].map(function(s){return <span key={s} style={{color:s<=Math.floor(p.rating)?"#F59E0B":"#D1D5DB",fontSize:9}}>★</span>;})}
                <span style={{marginLeft:3,fontSize:9,color:"#6B7280",fontWeight:600}}>{p.rating}</span>
              </div>
            </div>
          </div>
          <span style={{background:p.bc,color:"#FFF",fontSize:7,fontWeight:700,padding:"2px 6px",borderRadius:14,whiteSpace:"nowrap"}}>{p.badge}</span>
        </div>
      </div>
      <div style={{padding:"10px 12px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
          <div><span style={{fontSize:22,fontWeight:800,color:"#111"}}>$89</span><span style={{fontSize:10,color:"#6B7280"}}>/mo</span></div>
          <div style={{background:"#ECFDF5",color:"#0a6b50",fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:4}}>Save $432/yr</div>
        </div>
        {feats.length > 0 && (
          <div style={{marginTop:6}}>
            {feats.map(function(f,i){return <div key={i} style={{fontSize:10,color:"#374151",display:"flex",alignItems:"center",gap:4,marginTop:2}}><span style={{color:p.bc,fontWeight:700}}>✓</span>{f.trim()}</div>;})}
          </div>
        )}
      </div>
      <div style={{padding:"0 12px 10px"}}>
        <a href={p.link} target="_blank" rel="noopener noreferrer" style={{display:"block",width:"100%",padding:8,textAlign:"center",background:"linear-gradient(135deg,"+p.bc+","+p.bc+"DD)",color:"#FFF",border:"none",borderRadius:8,fontSize:11,fontWeight:700,cursor:"pointer",textDecoration:"none",boxSizing:"border-box"}}>View My Quote →</a>
      </div>
    </div>
  );
}


// ---------------------------------------------------------------
// Live chat preview: shows which partner the chat would recommend to a
// sample driver, using the same rules as the live chat (goal, state,
// pinned first, otherwise top picks rotate by share).
// ---------------------------------------------------------------
var PV_GOALS = { price: "Lowest price", coverage: "Best coverage", service: "Best service" };
function previewChoice(partners, goal, state) {
  var live = partners.filter(function (p) { return p.enabled && (p.placement || "top") !== "hidden" && p.link && /^https?:\/\//.test(p.link); });
  var st = function (p) { return String(p.states || "").toUpperCase().split(/[^A-Z]+/).filter(function (x) { return x.length === 2; }); };
  var pool = live.filter(function (p) {
    var g = p.goals || [], ss = st(p);
    return (!g.length || g.indexOf(goal) >= 0) && (!ss.length || ss.indexOf(state) >= 0);
  });
  var score = function (p) { return (p.pinned ? 1000 : 0) + (6 - (p.priority || 3)) * 5 + (p.boost || 0); };
  pool.sort(function (a, b) { return score(b) - score(a); });
  if (!pool.length) return { tops: [], others: [] };
  var pinned = pool.filter(function (p) { return p.pinned; })[0];
  var tops;
  if (pinned) tops = [{ p: pinned, pct: 100 }];
  else {
    var cand = pool.filter(function (p) { return (p.placement || "top") === "top" && (p.weight == null ? 50 : p.weight) > 0; });
    var total = cand.reduce(function (a, p) { return a + (p.weight == null ? 50 : p.weight); }, 0);
    tops = total ? cand.map(function (p) { return { p: p, pct: Math.round((p.weight == null ? 50 : p.weight) / total * 100) }; }).sort(function (a, b) { return b.pct - a.pct; }) : [{ p: pool[0], pct: 100 }];
  }
  var lead = tops[0].p;
  return { tops: tops, others: pool.filter(function (p) { return p.id !== lead.id; }) };
}

function ChatPreview({ partners }) {
  var [goal, setGoal] = useState("price");
  var [state, setState] = useState("VA");
  var [shown, setShown] = useState(0);
  var c = previewChoice(partners, goal, state);
  var idx = Math.min(shown, Math.max(0, c.tops.length - 1));
  var top = c.tops[idx];
  var bub = { background: "#FFF", border: "1px solid rgba(15,27,45,.12)", padding: "8px 12px", borderRadius: "12px 12px 12px 4px", fontSize: 12, lineHeight: 1.5, color: "#0f1b2d", maxWidth: "88%" };
  var me = { alignSelf: "flex-end", background: "#1e3a5f", color: "#FFF", padding: "8px 12px", borderRadius: "12px 12px 4px 12px", fontSize: 12, lineHeight: 1.5, maxWidth: "80%" };
  var sel = { padding: "4px 6px", borderRadius: 6, border: "1px solid #CBD5E1", fontSize: 11, fontFamily: "inherit", background: "#FFF", color: "#0F172A" };
  var feats = top ? String(top.p.features || "").split(",").map(function (f) { return f.trim(); }).filter(Boolean).slice(0, 3) : [];
  return (
    <div style={{ width: 380, display: "flex", flexDirection: "column", background: "#faf8f3", overflow: "hidden" }}>
      <div style={{ padding: "10px 14px", background: "#FFF", borderBottom: "1px solid #E5E7EB", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#2fbf71", animation: "pulse 2s ease infinite" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#0F172A" }}>LIVE PREVIEW</span>
          </div>
          <span style={{ fontSize: 10, color: "#94A3B8" }}>Same rules as the live chat</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 8, fontSize: 11, color: "#64748B" }}>
          <span>Sample driver:</span>
          <select aria-label="Sample goal" value={goal} onChange={function (e) { setGoal(e.target.value); setShown(0); }} style={sel}>
            {Object.keys(PV_GOALS).map(function (k) { return <option key={k} value={k}>{PV_GOALS[k]}</option>; })}
          </select>
          <input aria-label="Sample state" value={state} maxLength={2} onChange={function (e) { setState(e.target.value.toUpperCase().replace(/[^A-Z]/g, "")); setShown(0); }} style={Object.assign({}, sel, { width: 40, textAlign: "center" })} />
        </div>
      </div>

      <div style={{ background: "#0f1b2d", color: "#eef2f7", padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "#ffc247", color: "#0f1b2d", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>G</div>
        <div><div style={{ fontSize: 13, fontWeight: 600 }}>AI Insure<span style={{ color: "#ffc247" }}>Genie</span></div><div style={{ fontSize: 10, color: "#a9b6c8" }}>AI insurance assistant</div></div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={bub}>What matters most to you?</div>
        <div style={me}>{PV_GOALS[goal]}. I'm in {state || "??"}, 2021 Toyota, clean record.</div>
        {top ? (
          <React.Fragment>
            <div style={bub}>Thanks! This partner is my top pick:</div>
            <div style={{ marginLeft: 0, background: "#FFF", border: "1.5px solid #1e3a5f", borderRadius: 12, padding: 12 }}>
              <span style={{ display: "inline-block", fontSize: 10, fontWeight: 600, color: "#6b4200", background: "#fff3d6", borderRadius: 4, padding: "2px 6px", marginBottom: 8 }}>★ Top pick for you</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: top.p.logoUrl ? "#FFF" : (top.p.bc || "#0a6b50") + "26", display: "grid", placeItems: "center", overflow: "hidden", border: "1px solid rgba(15,27,45,.12)", fontSize: 16, fontWeight: 700, color: "#0f1b2d" }}>{top.p.logoUrl ? <img src={top.p.logoUrl} alt="" style={{ maxWidth: 28, maxHeight: 28 }} /> : (top.p.logo || String(top.p.name || "?").charAt(0))}</div>
                <div style={{ minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 700, color: "#0f1b2d" }}>{top.p.name}</div><div style={{ fontSize: 10, color: "#4a5a70" }}>★ {top.p.rating}{top.p.pinned || top.p.featured ? " · Sponsored" : ""}</div></div>
              </div>
              {feats.length ? <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", fontSize: 11, color: "#4a5a70" }}>{feats.map(function (f, i) { return <li key={i}>✓ {f}</li>; })}</ul> : null}
              <div style={{ marginTop: 10, background: "#ffc247", color: "#3d2600", borderRadius: 8, textAlign: "center", padding: "9px 8px", fontSize: 12, fontWeight: 600 }}>Get my quote from {top.p.name}</div>
              <div style={{ marginTop: 6, fontSize: 9.5, color: "#4a5a70", textAlign: "center" }}>Opens {top.p.name}'s site in a new tab.</div>
            </div>
            {c.tops.length > 1 ? (
              <div style={{ fontSize: 11, color: "#4a5a70", background: "#FFF", border: "1px dashed #CBD5E1", borderRadius: 8, padding: "8px 10px", lineHeight: 1.5 }}>
                <b style={{ color: "#0f1b2d" }}>Rotation for this driver:</b>{" "}
                {c.tops.map(function (t, i) { return <button key={t.p.id} type="button" onClick={function () { setShown(i); }} style={{ border: 0, background: "none", padding: "0 2px", fontSize: 11, fontFamily: "inherit", cursor: "pointer", color: i === idx ? "#1e3a5f" : "#4a5a70", fontWeight: i === idx ? 700 : 400, textDecoration: "underline" }}>{t.p.name} {t.pct}%</button>; })}
              </div>
            ) : null}
            {c.others.length ? <div style={{ fontSize: 11, color: "#4a5a70" }}>"See other options" shows: {c.others.map(function (p) { return p.name; }).join(", ")}</div> : null}
            <div style={bub}>Anything else I can help with?</div>
          </React.Fragment>
        ) : (
          <div style={Object.assign({}, bub, { background: "#fdecea", borderColor: "transparent", color: "#7a1a12" })}>No live partner fits this driver ({PV_GOALS[goal]}, {state || "no state"}). The chat will offer "Talk to an agent" instead.</div>
        )}
      </div>

      <div style={{ padding: "10px 14px", background: "#FFF", borderTop: "1px solid #E5E7EB", flexShrink: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
          {["See other options", "How do deductibles work?", "Talk to an agent"].map(function (t, i) { return <span key={i} style={{ padding: "5px 9px", border: "1px solid rgba(15,27,45,.3)", borderRadius: 6, fontSize: 10, fontWeight: 600, color: "#0f1b2d" }}>{t}</span>; })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, border: "1px solid rgba(15,27,45,.3)", borderRadius: 10, padding: "3px 3px 3px 12px" }}>
          <input disabled placeholder="Type a message..." style={{ flex: 1, border: "none", background: "none", outline: "none", fontSize: 12, color: "#999", fontFamily: "inherit" }} />
          <div style={{ width: 28, height: 28, borderRadius: 6, background: "#1e3a5f", color: "#FFF", display: "grid", placeItems: "center", fontSize: 12 }}>→</div>
        </div>
      </div>
    </div>
  );
}

// ---------- Funnel, email list and privacy requests (read from the backend) ----------
function useAdmin(token, action, days) {
  var [data, setData] = useState(null);
  var [err, setErr] = useState("");
  useEffect(function () {
    if (PREVIEW_MODE || !token) return;
    setData(null); setErr("");
    fetch(API_BASE + "/api/admin?action=" + action + "&days=" + (days || 30), { headers: { Authorization: "Bearer " + token } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "error"); return j; }); })
      .then(setData).catch(function () { setErr("Couldn't load this data. Check that the backend is deployed."); });
  }, [token, action, days]);
  return [data, err];
}
var card = { background: "#FFF", borderRadius: 12, padding: 16, border: "1px solid #e3e6ec" };
var h3 = { fontSize: 13, fontWeight: 700, color: "#0f1b2d", marginBottom: 12 };
function GenieIntelligenceTab({ token }) {
  var [days, setDays] = useState(30);
  var [data, err] = useAdmin(token, "funnel", days);
  if (PREVIEW_MODE) return <div style={card}>Genie Intelligence displays real, aggregate conversation data only when connected to the API.</div>;
  if (err) return <div role="alert" style={card}>{err}</div>;
  if (!data) return <div style={card}>Loading Genie Intelligence…</div>;
  var sessions = data.sessions || {};
  var steps = data.steps_passed || {};
  var count = function(v){ return Number(v || 0).toLocaleString(); };
  var metrics = [["Conversations", sessions.chat_started], ["Matches shown", sessions.match_shown], ["Partner clicks", sessions.partner_click], ["Call requests", sessions.call_request]];
  var journey = [["State",steps.state],["Situation",steps.sit],["Vehicle",steps.year],["Coverage",steps.cov],["Timing",steps.when]];
  var campaigns = Object.entries(data.by_campaign || {}).map(function(x){return {name:x[0], started:(x[1]||{}).chat_started||0, clicked:(x[1]||{}).partner_click||0};}).sort(function(a,b){return b.started-a.started;}).slice(0,12);
  return <div style={{display:"flex",flexDirection:"column",gap:12}}>
    <div style={card}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}><div><div style={{fontWeight:800,fontSize:17,color:"#0f1b2d"}}>Genie Intelligence</div><div style={{fontSize:12,color:"#64748b",marginTop:4}}>Real aggregated events from the existing chat. No fabricated sample data.</div></div><label style={{fontSize:12}}>Period <select value={days} onChange={function(e){setDays(Number(e.target.value));}} style={{padding:8,borderRadius:8,border:"1px solid #cbd5e1"}}><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></label></div></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10}}>{metrics.map(function(m){return <div key={m[0]} style={card}><div style={{fontSize:12,color:"#64748b"}}>{m[0]}</div><div style={{fontSize:25,fontWeight:800,color:"#0b2a5b",marginTop:4}}>{count(m[1])}</div></div>;})}</div>
    <div style={card}><div style={h3}>Qualification journey</div>{journey.map(function(m){return <div key={m[0]} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f1f5f9",fontSize:12}}><span>{m[0]}</span><strong>{count(m[1])}</strong></div>;})}</div>
    <div style={card}><div style={h3}>Acquisition campaigns</div>{campaigns.length ? campaigns.map(function(c){return <div key={c.name} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f1f5f9",fontSize:12,gap:10}}><span style={{overflowWrap:"anywhere"}}>{c.name}</span><span>{count(c.started)} chats · {count(c.clicked)} clicks</span></div>;}) : <div style={{fontSize:12,color:"#64748b"}}>No campaign events for this period.</div>}</div>
    <div style={card}><div style={h3}>Driver needs & conversation text</div><div style={{fontSize:12,lineHeight:1.6,color:"#475569"}}>Structured insurance intents, question-by-question transcripts and buyer acceptance are not yet collected by the production event API. They will appear here only after the new privacy-reviewed collection and buyer tracking are implemented. We will not reconstruct conversations from personal contact data.</div></div>
  </div>;
}

var SIT_NAMES = { sr22: "SR-22", dui: "DUI/DWI", record: "Tickets/accident", lapse: "Coverage lapse", new: "New/young driver", ride: "Rideshare/delivery", none: "Standard" };
var TOPIC_NAMES = { sr22_duration: "How long SR-22 lasts", sr22_cost: "SR-22 cost", sr22_basics: "SR-22 basics", fr44: "FR-44", non_owner: "Non-owner insurance", lapse: "Coverage lapse", dui: "DUI insurance", rideshare: "Rideshare/delivery", rental: "Rental car cover", household_vehicle: "Household/borrowed car", financed_leased: "Financed/leased car", full_coverage: "Full coverage", state_minimums: "State minimums", deductible: "Deductibles", ticket_accident: "Tickets/accidents", new_driver: "New/young driver", rate_increase: "Rate went up", save_money: "Saving money", compare_quotes: "Comparing quotes", claims: "Claims", spanish: "Spanish questions", other: "Other" };
function pct(a, b) { return b ? Math.round(100 * (a || 0) / b) + "%" : "–"; }
function Rows({ title, rows, empty }) {
  return <div style={card}><div style={h3}>{title}</div>{rows.length ? rows.map(function (r, i) { return <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid #f1f5f9",fontSize:12,gap:10}}><span style={{overflowWrap:"anywhere"}}>{r[0]}</span><span style={{whiteSpace:"nowrap"}}>{r[1]}</span></div>; }) : <div style={{fontSize:12,color:"#64748b"}}>{empty || "No data yet for this period."}</div>}</div>;
}
function InsightsTab({ token }) {
  var [days, setDays] = useState(30);
  var [partnerView, setPartnerView] = useState(false);
  var [d, err] = useAdmin(token, "insights&min=" + (partnerView ? 50 : 0), days);
  if (PREVIEW_MODE) return <div style={card}>Insights show live data only on the real dashboard.</div>;
  if (err) return <div role="alert" style={card}>{err}</div>;
  if (!d) return <div style={card}>Loading insights…</div>;
  var t = d.totals || {}, n = function (v) { return Number(v || 0).toLocaleString(); };
  var exportJson = function () {
    var blob = new Blob([JSON.stringify(Object.assign({ generated_at: new Date().toISOString(), note: "Anonymous, aggregated AI InsureGenie conversation data." + (partnerView ? " Groups under 50 sessions hidden." : "") }, d), null, 2)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "aiinsuregenie-insights-" + d.since + "-" + days + "d.json"; a.click();
  };
  return <div style={{display:"flex",flexDirection:"column",gap:12}}>
    <div style={card}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
      <div><div style={{fontWeight:800,fontSize:17,color:"#0f1b2d"}}>Insights</div><div style={{fontSize:12,color:"#64748b",marginTop:4}}>Anonymous answers and question topics. No names, contacts or chat text. Do-Not-Sell visitors excluded.</div></div>
      <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
        <label style={{fontSize:12}}><input type="checkbox" checked={partnerView} onChange={function(e){setPartnerView(e.target.checked);}} /> Partner/SEO view (50+ only)</label>
        <select aria-label="Period" value={days} onChange={function(e){setDays(Number(e.target.value));}} style={{padding:8,borderRadius:8,border:"1px solid #cbd5e1"}}><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option><option value={365}>12 months</option></select>
        <button onClick={exportJson} style={{padding:"8px 12px",borderRadius:8,border:"1px solid #0b2a5b",background:"#0b2a5b",color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer"}}>Export report</button>
      </div></div></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10}}>{[["Sessions",t.sessions],["Matched",t.matched],["Clicked",t.clicked],["Click rate",null,pct(t.clicked,t.sessions)],["Questions",t.questions]].map(function(m){return <div key={m[0]} style={card}><div style={{fontSize:12,color:"#64748b"}}>{m[0]}</div><div style={{fontSize:24,fontWeight:800,color:"#0b2a5b",marginTop:4}}>{m[2] || n(m[1])}</div></div>;})}</div>
    <Rows title="Situations (click rate)" rows={(d.situations||[]).map(function(r){return [SIT_NAMES[r.situation]||r.situation, n(r.sessions)+" · "+pct(r.clicked,r.sessions)];})} />
    <Rows title="Top states" rows={(d.by_state||[]).map(function(r){return [r.state, n(r.sessions)+" · "+pct(r.clicked,r.sessions)+" click"];})} />
    <Rows title="Top situations by state" rows={(d.state_situation||[]).map(function(r){return [r.state+" · "+(SIT_NAMES[r.situation]||r.situation), n(r.sessions)];})} />
    <Rows title="Question topics (answered)" rows={(d.question_topics||[]).map(function(r){return [TOPIC_NAMES[r.topic]||r.topic, n(r.asked)+" asked · "+pct(r.answered,r.asked)];})} />
    {!partnerView && <Rows title="Content to-do: questions Genie couldn't fully answer" rows={(d.content_gaps||[]).map(function(r){return [TOPIC_NAMES[r.topic]||r.topic, n(r.unanswered)+" of "+n(r.asked)];})} empty="No gaps found yet." />}
    <Rows title="Vehicle status" rows={Object.entries(d.vehicle_status||{}).sort(function(a,b){return b[1]-a[1];}).map(function(x){return [x[0].replace("_"," "), n(x[1])];})} />
    <Rows title="Start timing" rows={Object.entries(d.timing||{}).sort(function(a,b){return b[1]-a[1];}).map(function(x){return [x[0], n(x[1])];})} />
    <Rows title="Traffic source (click rate)" rows={(d.by_source||[]).map(function(r){return [r.source, n(r.sessions)+" · "+pct(r.clicked,r.sessions)];})} />
  </div>;
}

function FunnelTab({ token, partners }) {
  var [days, setDays] = useState(30);
  var [d, err] = useAdmin(token, "funnel", days);
  if (PREVIEW_MODE) return <div style={card}>The funnel shows live data only on the real dashboard.</div>;
  if (err) return <div role="alert" style={card}>{err}</div>;
  if (!d) return <div style={card}>Loading…</div>;
  var s = d.sessions, base = s.chat_started || 0;
  var sp = d.steps_passed || {};
  var rows = [["Chats started", s.chat_started], ["Answered: state", sp.state], ["Answered: situation", sp.sit], ["Answered: car", sp.year], ["Answered: coverage", sp.cov], ["Answered: timing", sp.when], ["Match shown", s.match_shown], ["Partner clicked", s.partner_click], ["Call requested", s.call_request], ["Email sign-ups", s.email_signup], ["No partner available", s.no_match], ["Asked a question", s.question_asked], ["Closed chat mid-way", s.chat_left]];
  var qrows = [["Quote page visits", s.qp_view], ["ZIP entered", s.qp_zip], ["Partner form opened", s.qp_partner_open], ["Call an agent tapped", s.qp_call]], qbase = s.qp_view || 0;
  var name = function (id) { var p = partners.filter(function (x) { return x.id === id; })[0]; return p ? p.name : id; };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Chat funnel (unique chat sessions)</div>
          <select value={days} onChange={function (e) { setDays(+e.target.value); }} style={{ fontFamily: "inherit", fontSize: 12, padding: "4px 6px", borderRadius: 6, border: "1px solid #c5ccd6" }}>
            <option value={1}>Today</option><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option>
          </select>
        </div>
        {rows.map(function (r) { var pct = base ? Math.round((r[1] || 0) / base * 100) : 0; return (
          <div key={r[0]} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4a5a70", marginBottom: 4 }}><span>{r[0]}</span><span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: "#0f1b2d" }}>{(r[1] || 0).toLocaleString()} <span style={{ color: "#6b7a90", fontWeight: 500 }}>({pct}%)</span></span></div>
            <div style={{ height: 8, background: "#f2f5f9", borderRadius: 4, overflow: "hidden" }}><div style={{ width: pct + "%", height: "100%", background: r[0] === "No partner available" ? "#b45309" : "#1e3a5f", borderRadius: 4 }} /></div>
          </div>
        ); })}
      </div>
      <div style={card}>
        <div style={h3}>Quote page funnel (aiinsuregenie.com/quote)</div>
        {qrows.map(function (r) { var pct = qbase ? Math.round((r[1] || 0) / qbase * 100) : 0; return (
          <div key={r[0]} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4a5a70", marginBottom: 4 }}><span>{r[0]}</span><span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: "#0f1b2d" }}>{(r[1] || 0).toLocaleString()}{qbase ? " · " + pct + "%" : ""}</span></div>
            <div style={{ height: 8, background: "#f2f5f9", borderRadius: 4, overflow: "hidden" }}><div style={{ width: pct + "%", height: "100%", background: "#1e3a5f", borderRadius: 4 }} /></div>
          </div>
        ); })}
      </div>
      <div style={card}>
        <div style={h3}>Clicks by partner</div>
        {Object.keys(d.clicks_by_partner).length ? Object.keys(d.clicks_by_partner).sort(function (a, b) { return d.clicks_by_partner[b] - d.clicks_by_partner[a]; }).map(function (k) { return <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "4px 0" }}><span>{name(k)}</span><b>{d.clicks_by_partner[k]}</b></div>; }) : <div style={{ fontSize: 12, color: "#6b7a90" }}>No clicks yet.</div>}
      </div>
      <div style={card}>
        <div style={h3}>By ad campaign (utm_campaign)</div>
        <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}><thead><tr style={{ textAlign: "left", color: "#6b7a90" }}><th>Campaign</th><th>Chats</th><th>Matches</th><th>Clicks</th><th>Calls</th></tr></thead>
          <tbody>{Object.keys(d.by_campaign).map(function (c) { var x = d.by_campaign[c]; return <tr key={c} style={{ borderTop: "1px solid #eef1f5" }}><td style={{ padding: "6px 0" }}>{c}</td><td>{x.chat_started || 0}</td><td>{x.match_shown || 0}</td><td>{x.partner_click || 0}</td><td>{x.call_request || 0}</td></tr>; })}</tbody></table>
      </div>
      <div style={card}>
        <div style={h3}>States with no partner (missed visitors)</div>
        {Object.keys(d.no_match_by_state).length ? Object.keys(d.no_match_by_state).sort(function (a, b) { return d.no_match_by_state[b] - d.no_match_by_state[a]; }).map(function (k) { return <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "4px 0" }}><span>{k}</span><b>{d.no_match_by_state[k]}</b></div>; }) : <div style={{ fontSize: 12, color: "#6b7a90" }}>None. Every visitor got a match.</div>}
      </div>
    </div>
  );
}
function csv(rows, cols) {
  var esc = function (v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  return [cols.join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return esc(r[c]); }).join(","); })).join("\n");
}
function EmailsTab({ token }) {
  var [d, err] = useAdmin(token, "subscribers");
  if (PREVIEW_MODE) return <div style={card}>The email list shows live data only on the real dashboard.</div>;
  if (err) return <div role="alert" style={card}>{err}</div>;
  if (!d) return <div style={card}>Loading…</div>;
  var cols = ["email", "created_at", "source", "state", "lang", "vehicle_year", "vehicle_make", "driving_record", "priority", "consent_timestamp", "consent_text"];
  var download = function () {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv(d.subscribers, cols)], { type: "text/csv" }));
    a.download = "aiinsuregenie-email-list-" + new Date().toISOString().slice(0, 10) + ".csv"; a.click();
  };
  return (
    <div style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>Email sign-ups ({d.total})</div>
        <button onClick={download} disabled={!d.total} style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#ffc247", color: "#3d2600", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Download CSV</button>
      </div>
      <div style={{ fontSize: 11.5, color: "#4a5a70", lineHeight: 1.5, marginBottom: 10 }}>People agreed to emails from AI InsureGenie only. Don't share or sell this list. Every email you send must include an unsubscribe link and your business address.</div>
      <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}><thead><tr style={{ textAlign: "left", color: "#6b7a90" }}><th>Email</th><th>State</th><th>Source</th><th>Signed up</th></tr></thead>
        <tbody>{d.subscribers.slice(0, 200).map(function (x) { return <tr key={x.email} style={{ borderTop: "1px solid #eef1f5" }}><td style={{ padding: "6px 0" }}>{x.email}</td><td>{x.state || "-"}</td><td>{x.source}</td><td>{(x.created_at || "").slice(0, 10)}</td></tr>; })}</tbody></table>
    </div>
  );
}
function PrivacyTab({ token }) {
  var [d, err] = useAdmin(token, "optouts");
  if (PREVIEW_MODE) return <div style={card}>Privacy requests show only on the real dashboard.</div>;
  if (err) return <div role="alert" style={card}>{err}</div>;
  if (!d) return <div style={card}>Loading…</div>;
  return (
    <div style={card}>
      <div style={h3}>Do Not Sell or Share requests ({d.optouts.length})</div>
      <div style={{ fontSize: 11.5, color: "#4a5a70", lineHeight: 1.5, marginBottom: 10 }}>New leads from these people are saved but not sent to partners. If you already shared someone's details, tell those partners to stop using them.</div>
      <table style={{ width: "100%", fontSize: 12, borderCollapse: "collapse" }}><thead><tr style={{ textAlign: "left", color: "#6b7a90" }}><th>Received</th><th>Email</th><th>Phone</th></tr></thead>
        <tbody>{d.optouts.map(function (x) { return <tr key={x.id} style={{ borderTop: "1px solid #eef1f5" }}><td style={{ padding: "6px 0" }}>{(x.at || "").slice(0, 10)}</td><td>{x.email || "-"}</td><td>{x.phone || "-"}</td></tr>; })}</tbody></table>
    </div>
  );
}

export default function Dashboard() {
  var [partners, setPartners] = useState(DEFAULT_PARTNERS);
  var [editing, setEditing] = useState(null);
  var [tab, setTab] = useState("partners");
  var [loaded, setLoaded] = useState(false);
  var [token, setTokenState] = useState(PREVIEW_MODE ? "preview" : getToken());
  var [saveState, setSaveState] = useState("");
  var [loadErr, setLoadErr] = useState("");
  var [storageOk, setStorageOk] = useState(true);
  var firstSave = useRef(true);

  // Load partners (shared storage in the preview, your backend on a live site)
  useEffect(function() {
    if (!token) return;
    async function load() {
      if (PREVIEW_MODE) {
        try {
          var result = await window.storage.get(STORAGE_KEY, SHARED);
          if (result && result.value) setPartners(JSON.parse(result.value));
        } catch(e) { /* first load, use defaults */ }
        setLoaded(true);
        return;
      }
      try {
        var r = await fetch(API_BASE + "/api/partners?admin=1", { headers: { Authorization: "Bearer " + token } });
        if (r.status === 401) { putToken(""); setTokenState(""); return; }
        var j = await r.json();
        if (!r.ok) throw new Error(j.error || "load failed");
        setStorageOk(j.storage !== false);
        setPartners(j.partners && j.partners.length ? j.partners : SEED_PARTNERS);
        setLoadErr("");
        setLoaded(true);
      } catch (e) {
        setLoadErr("Couldn't load your partners. Check your backend address in config.js and that storage is connected, then refresh. Nothing was changed.");
      }
    }
    load();
  }, [token]);

  // Save whenever partners change (never before a successful load, so nothing gets overwritten)
  useEffect(function() {
    if (!loaded) return;
    if (PREVIEW_MODE) {
      (async function() { try { await window.storage.set(STORAGE_KEY, JSON.stringify(partners), SHARED); } catch(e) { console.error(e); } })();
      return;
    }
    if (firstSave.current) { firstSave.current = false; return; }
    setSaveState("saving");
    var t = setTimeout(async function() {
      try {
        var r = await fetch(API_BASE + "/api/partners", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
          body: JSON.stringify({ partners: partners })
        });
        if (r.status === 401) { putToken(""); setTokenState(""); return; }
        setSaveState(r.ok ? "saved" : "error");
      } catch (e) { setSaveState("error"); }
    }, 700);
    return function() { clearTimeout(t); };
  }, [partners, loaded]);

  var signOut = function() { putToken(""); setTokenState(""); setLoaded(false); firstSave.current = true; };

  var handleSave = function(updated) {
    setPartners(function(prev) {
      return prev.map(function(p) { return p.id === updated.id ? updated : p; });
    });
    setEditing(null);
  };

  var addPartner = function() {
    var newP = {id:"p"+Date.now(),name:"New Partner",logo:"🏢",badge:"NEW",bc:"#6366F1",rating:4.0,payout:5.00,link:"https://",enabled:false,leads:0,revenue:0,cr:0,priority:3,boost:0,pinned:false,featured:false,customTag:"",features:"",bestFor:"budget",supportsPrefill:false,logoUrl:"",placement:"top",weight:50,goals:[],states:""};
    setPartners(function(prev) { return prev.concat([newP]); });
    setEditing(newP);
  };

  var deletePartner = function(id) {
    setPartners(function(prev) { return prev.filter(function(p) { return p.id !== id; }); });
  };

  var togglePartner = function(id) {
    setPartners(function(prev) {
      return prev.map(function(p) { return p.id === id ? Object.assign({}, p, {enabled: !p.enabled}) : p; });
    });
  };

  var activePartners = partners.filter(function(p) { return p.enabled; }).sort(function(a, b) {
    // Pinned always first
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    // Then by priority (lower = better) minus boost
    var scoreA = (a.priority || 3) - (a.boost || 0) * 0.1;
    var scoreB = (b.priority || 3) - (b.boost || 0) * 0.1;
    return scoreA - scoreB;
  });
  if (!token) return <Login onSignedIn={function(pw){ setTokenState(pw); }} />;

  var totalRevenue = partners.reduce(function(s,p){return s+p.revenue;},0);
  var totalLeads = partners.reduce(function(s,p){return s+p.leads;},0);

  return (
    <div style={{width:"100%",height:"100vh",display:"flex",flexDirection:"column",background:"#faf8f3",fontFamily:"'DM Sans',sans-serif",overflow:"hidden",color:"#0f1b2d"}}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');*{box-sizing:border-box;margin:0}.ptr:hover{border-color:#9fb0c6 !important}.tab-active{background:#1e3a5f !important;color:#FFF !important}.s-row::-webkit-scrollbar{height:4px}.s-row::-webkit-scrollbar-thumb{background:#cfd6e0;border-radius:4px}"}</style>

      {/* Top Bar */}
      <div style={{padding:"12px 20px",background:"#0f1b2d",borderBottom:"1px solid #0f1b2d",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:8,background:"#1e3a5f",display:"flex",alignItems:"center",justifyContent:"center"}}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3.2l6.6 2.8v4.8c0 4.4-2.8 8-6.6 9.7-3.8-1.7-6.6-5.3-6.6-9.7V6z" fill="#ffc247"/><path d="M8.2 11.6l2 2 3.8-3.9" fill="none" stroke="#0f1b2d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M19.6 1.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill="#fff"/></svg></div>
          <div>
            <div style={{fontSize:15,fontWeight:700,color:"#F8FAFC"}}>AI Insure<span style={{color:"#ffc247"}}>Genie</span></div>
            <div style={{fontSize:10,color:"#b4c0d0"}}>Lead Distribution Dashboard{!PREVIEW_MODE && saveState ? " - " + (saveState === "saving" ? "Saving..." : saveState === "saved" ? "All changes saved" : "Couldn't save. Check your connection.") : ""}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center"}}>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:10,color:"#a9b6c8",textTransform:"uppercase",letterSpacing:.5}}>Total Revenue</div>
            <div style={{fontSize:18,fontWeight:800,color:"#ffc247",fontFamily:"'JetBrains Mono',monospace"}}>${totalRevenue.toLocaleString()}</div>
          </div>
          <div style={{width:1,height:30,background:"rgba(255,255,255,.14)"}} />
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:10,color:"#a9b6c8",textTransform:"uppercase",letterSpacing:.5}}>Total Leads</div>
            <div style={{fontSize:18,fontWeight:800,color:"#F8FAFC",fontFamily:"'JetBrains Mono',monospace"}}>{totalLeads.toLocaleString()}</div>
          </div>
          <div style={{width:1,height:30,background:"rgba(255,255,255,.14)"}} />
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:10,color:"#a9b6c8",textTransform:"uppercase",letterSpacing:.5}}>Active Partners</div>
            <div style={{fontSize:18,fontWeight:800,color:"#ffc247",fontFamily:"'JetBrains Mono',monospace"}}>{activePartners.length}</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{flex:1,display:"flex",overflow:"hidden"}}>

        {/* Left: Admin Panel */}
        <div style={{flex:1,display:"flex",flexDirection:"column",borderRight:"1px solid #e3e6ec",overflow:"hidden"}}>
          {/* Tabs */}
          <div style={{padding:"12px 16px",display:"flex",gap:6,borderBottom:"1px solid #e3e6ec",background:"#FFF",flexShrink:0}}>
            {["partners","stats","funnel","intelligence","insights","emails","privacy"].map(function(t) {
              return <button key={t} onClick={function(){setTab(t);}} className={tab===t?"tab-active":""} style={{padding:"7px 16px",borderRadius:8,border:"none",background:tab===t?undefined:"transparent",color:tab===t?"#FFF":"#4a5a70",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",textTransform:"capitalize",transition:"all .2s"}}>{t}</button>;
            })}
            <div style={{flex:1}} />
            {!PREVIEW_MODE ? <button onClick={signOut} style={{padding:"7px 14px",borderRadius:8,border:"none",background:"transparent",color:"#4a5a70",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Sign out</button> : null}
            <button onClick={addPartner} style={{padding:"7px 14px",borderRadius:8,border:"none",background:"#ffc247",color:"#3d2600",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>+ Add Partner</button>
          </div>

          {/* Partner List */}
          <div style={{flex:1,overflowY:"auto",padding:16}}>
            {loadErr ? <div role="alert" style={{background:"#fdecea",color:"#7a1a12",borderRadius:10,padding:"10px 14px",fontSize:12,lineHeight:1.5,marginBottom:12}}>{loadErr}</div> : null}
            {!storageOk ? <div role="alert" style={{background:"#fff3d6",color:"#6b4200",borderRadius:10,padding:"10px 14px",fontSize:12,lineHeight:1.5,marginBottom:12}}>Storage isn't connected yet, so changes can't be saved. In Vercel, open your backend project, go to Storage, and add an Upstash Redis database.</div> : null}
            {tab === "partners" && (
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {(function(){
                  var tops = partners.filter(function(p){ return p.enabled && (p.placement||"top") === "top" && !p.pinned; });
                  var pinned = partners.filter(function(p){ return p.enabled && p.pinned && p.placement !== "hidden"; });
                  var total = tops.reduce(function(a,p){ return a + (p.weight == null ? 50 : p.weight); }, 0);
                  var line = pinned.length ? ("Pinned: " + pinned[0].name + " is always the top pick.")
                    : (!tops.length ? "No live partner is set as a top pick. The chat will use the best-scoring live partner."
                    : tops.map(function(p){ var w = p.weight == null ? 50 : p.weight; return p.name + " " + (total ? Math.round(w / total * 100) : 0) + "%"; }).join("  ·  "));
                  return <div style={{background:"#e8eef6",border:"1px solid #c9d6e8",borderRadius:10,padding:"10px 14px",fontSize:12,color:"#24364f",lineHeight:1.5}}><b style={{color:"#0f1b2d"}}>Top-pick rotation</b> (drivers who fit every partner's goals and states): {line}</div>;
                })()}
                {partners.map(function(p) {
                  return (
                    <div key={p.id} className="ptr" style={{background:"#FFF",borderRadius:12,padding:14,border:"1px solid #e3e6ec",transition:"all .2s",opacity:p.enabled?1:.5}}>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div style={{width:36,height:36,borderRadius:10,background:p.logoUrl?"#FFF":p.bc+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,border:"1px solid "+p.bc+"30",overflow:"hidden"}}>{p.logoUrl ? <img src={p.logoUrl} alt="" style={{width:"100%",height:"100%",objectFit:"contain",padding:4,boxSizing:"border-box"}} /> : p.logo}</div>
                          <div>
                            <div style={{fontSize:14,fontWeight:700,color:"#0f1b2d"}}>{p.name}</div>
                            <div style={{fontSize:10,color:"#6b7a90",fontFamily:"'JetBrains Mono',monospace",marginTop:2}}>{p.link.replace("https://","").substring(0,35)}</div>
                          </div>
                        </div>
                        <div style={{display:"flex",alignItems:"center",gap:6}}>
                          <span style={{background:p.enabled?"#0a6b50":"#8a96a8",color:"#FFF",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>{p.enabled?"LIVE":"OFF"}</span>
                          <span title="Pre-fill support status" style={{background:p.supportsPrefill?"#0a6b50":"#b45309",color:"#FFF",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>{p.supportsPrefill?"✅ Prefill":"⚠️ No Prefill"}</span>
                          <span title="Chat placement" style={{background:(p.placement||"top")==="top"?"#1e3a5f":(p.placement==="hidden"?"#8a96a8":"#6b7a90"),color:"#FFF",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>{(p.placement||"top")==="top" ? "TOP PICK " + (p.weight == null ? 50 : p.weight) : (p.placement==="hidden" ? "HIDDEN" : "OTHER OPTIONS")}</span>
                          {p.pinned && <span style={{background:"#1e3a5f",color:"#FFF",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>📌 #1</span>}
                          {p.featured && <span style={{background:"#ffc247",color:"#3d2600",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>⭐</span>}
                          {(p.boost||0) > 0 && <span style={{background:"#7C3AED",color:"#FFF",fontSize:9,fontWeight:700,padding:"3px 8px",borderRadius:12}}>+{p.boost}</span>}
                          <button onClick={function(){setEditing(p);}} style={{background:"#eef2f7",border:"none",borderRadius:6,padding:"5px 10px",color:"#1e3a5f",fontWeight:600,fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>Edit</button>
                        </div>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8}}>
                        <div style={{background:"#f2f5f9",borderRadius:8,padding:"8px 10px"}}>
                          <div style={{fontSize:9,color:"#6b7a90",textTransform:"uppercase",letterSpacing:.5}}>CPL</div>
                          <div style={{fontSize:16,fontWeight:800,color:"#0a6b50",fontFamily:"'JetBrains Mono',monospace"}}>${p.payout.toFixed(2)}</div>
                        </div>
                        <div style={{background:"#f2f5f9",borderRadius:8,padding:"8px 10px"}}>
                          <div style={{fontSize:9,color:"#6b7a90",textTransform:"uppercase",letterSpacing:.5}}>Leads</div>
                          <div style={{fontSize:16,fontWeight:800,color:"#0f1b2d",fontFamily:"'JetBrains Mono',monospace"}}>{p.leads.toLocaleString()}</div>
                        </div>
                        <div style={{background:"#f2f5f9",borderRadius:8,padding:"8px 10px"}}>
                          <div style={{fontSize:9,color:"#6b7a90",textTransform:"uppercase",letterSpacing:.5}}>Revenue</div>
                          <div style={{fontSize:16,fontWeight:800,color:"#1e3a5f",fontFamily:"'JetBrains Mono',monospace"}}>${p.revenue.toLocaleString()}</div>
                        </div>
                        <div style={{background:"#f2f5f9",borderRadius:8,padding:"8px 10px"}}>
                          <div style={{fontSize:9,color:"#6b7a90",textTransform:"uppercase",letterSpacing:.5}}>Conv %</div>
                          <div style={{fontSize:16,fontWeight:800,color:p.cr>5?"#0a6b50":p.cr>2?"#b45309":"#b42318",fontFamily:"'JetBrains Mono',monospace"}}>{p.cr}%</div>
                        </div>
                      </div>
                      <div style={{display:"flex",gap:6,marginTop:8}}>
                        <button onClick={function(){togglePartner(p.id);}} style={{flex:1,padding:7,borderRadius:8,border:"none",background:p.enabled?"#fdecea":"#e4f0eb",color:p.enabled?"#b42318":"#0a6b50",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{p.enabled?"⏸ Pause":"▶ Enable"}</button>
                        <button onClick={function(){deletePartner(p.id);}} style={{padding:"7px 12px",borderRadius:8,border:"1px solid #f3c2bd",background:"#FFF",color:"#b42318",fontSize:10,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>🗑</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === "funnel" && <FunnelTab token={token} partners={partners} />}
            {tab === "intelligence" && <GenieIntelligenceTab token={token} />}
            {tab === "insights" && <InsightsTab token={token} />}
            {tab === "emails" && <EmailsTab token={token} />}
            {tab === "privacy" && <PrivacyTab token={token} />}
            {tab === "stats" && (
              <div style={{display:"flex",flexDirection:"column",gap:12}}>
                <div style={{background:"#FFF",borderRadius:12,padding:16,border:"1px solid #e3e6ec"}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#0f1b2d",marginBottom:12}}>Revenue by Partner</div>
                  {partners.sort(function(a,b){return b.revenue-a.revenue;}).map(function(p) {
                    var maxRev = Math.max.apply(null, partners.map(function(x){return x.revenue;})) || 1;
                    return (
                      <div key={p.id} style={{marginBottom:10}}>
                        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                          <span style={{fontSize:11,color:"#4a5a70"}}>{p.logo} {p.name}</span>
                          <span style={{fontSize:11,fontWeight:700,color:"#0a6b50",fontFamily:"'JetBrains Mono',monospace"}}>${p.revenue.toLocaleString()}</span>
                        </div>
                        <div style={{height:6,background:"#f2f5f9",borderRadius:3,overflow:"hidden"}}>
                          <div style={{width:(p.revenue/maxRev*100)+"%",height:"100%",background:"linear-gradient(90deg,"+p.bc+","+p.bc+"88)",borderRadius:3,transition:"width .5s"}} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{background:"#FFF",borderRadius:12,padding:16,border:"1px solid #e3e6ec"}}>
                  <div style={{fontSize:13,fontWeight:700,color:"#0f1b2d",marginBottom:8}}>Quick Stats</div>
                  <div style={{fontSize:12,color:"#4a5a70",lineHeight:2}}>
                    Avg CPL: <span style={{color:"#0a6b50",fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>${totalLeads>0?(totalRevenue/totalLeads).toFixed(2):"0.00"}</span><br/>
                    Best Partner: <span style={{color:"#0f1b2d",fontWeight:600}}>{(function(){var live=partners.filter(function(p){return p.enabled&&(p.revenue||0)>0;});return live.length?live.reduce(function(a,b){return a.revenue>b.revenue?a:b;}).name:"None yet";})()}</span><br/>
                    Avg Conv Rate: <span style={{color:"#1e3a5f",fontWeight:700,fontFamily:"'JetBrains Mono',monospace"}}>{(partners.reduce(function(s,p){return s+p.cr;},0)/partners.length).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Chatbot Preview (mirrors the live chat's partner choice) */}
        <ChatPreview partners={partners} />
      </div>

      {/* Edit Modal */}
      {editing && <EditModal partner={editing} onSave={handleSave} onClose={function(){setEditing(null);}} />}

      <style>{"@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}"}</style>
    </div>
  );
}
