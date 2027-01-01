/* TGT GK अभ्यास — offline cache (JOD 2028 jaisa). Pehle net (naya maal), net na ho to cache. Naya release = C ka number badlo. */
/* v17 (27 Nov, Claude): संस्कृत मॉक — mock.html + data/sanskrit_mocks.js; mock.html apni alag cache key par (index.html ko na dhake) */
/* v22 (27 Nov raat, Claude): sync.js — Mummy ka data Firebase /sync par (Claude padhega) */
/* v23 (27 Nov raat, Claude): padhai.html — Mummy ki roz ki Sanskrit padhai (apni cache key par, index ko na dhake) */
/* v24 (27 Nov ~10:10 PM, Claude): padhai.html me वाच्य + साहित्यदर्पण/छन्द/अलंकार bhare */
/* v27 (28 Nov raat, Claude): 1v1 me 🤝 साथ-साथ (टीम मोड) — index.html */
/* v29 (29 Nov, Antigravity): Live 1v1 & साथ-साथ Resume Banner + Non-destructive Back/Pause + Cross-WebView Rejoin */
/* v30 (29 Nov, Claude): संस्कृत मॉक 12 + 13 जोड़े — data/sanskrit_mocks.js (13 mock) */
/* v32 (29 Nov, Antigravity): 1v1 Multi-Subject & Multi-Chapter Picker + Repeat/Include-Seen Toggle */
/* v33 (29 Nov, Claude + Antigravity): बाईं पट्टी में 🕉️ संस्कृत डिब्बा + अलग 🎮 खेल मोड (तंबोला 25, चिड़िया उड़, अंधेरा लैडर, पड़ाव तिजोरी) + 🎯 UP TGT स्निपर + 🌙 सेपिया व निद्रा ताला */
/* v34 (29 Nov, Antigravity): टीम मोड V3 — 🪃 4 सवाल बाद बूमरैंग वापसी (एनीमेशन + विकल्प ऊपर-नीचे) + रिवीज़न व उधार में विकल्प शफल + अधिकतम 4 उधार */
/* v35 (29 Nov, Claude): संस्कृत मॉक 14 जोड़ा — data/sanskrit_mocks.js (14 mock) */
/* v36 (29 Nov, Antigravity): 🎮 खेल मोड Master Toggle ऊपर हेडर में — बाय डिफ़ॉल्ट OFF (साफ़ क्लासिक ऐप, सिर्फ़ ऊपर से ON करने पर खुलेगा) */
/* v37 (29 Nov, Claude): कमज़ोर-टॉपिक ड्रिल सिर्फ़ दिए हुए मॉक से — mock.html (Nitesh: ना-दिए मॉक नए रहें) */
/* v39 (29 Nov, Antigravity): टीम मोड बुलेटप्रूफ अपग्रेड — बूमरैंग/इंडेक्स/पोल रेस फ़िक्स + बंडल ऑटो-सिंक + XYZ पूरी तरह अलग + सेपिया फिक्स */
/* v40 (2 Dec, Claude): हिन्दी मॉक — hindi_mock.html (अपनी cache key) + data/hindi_mocks.js; index में प्रियंका का बटन */
/* v41 (3 Dec, Claude): हिन्दी मॉक HM17–HM21 जुड़े (कुल 21) + HM05/HM11 के एक-एक विकल्प से OCR कचरा हटा */
/* v42 (3 Dec, Antigravity): बाईं पट्टी में सबसे ऊपर 📝 हिन्दी मॉक डिब्बा (21 मॉक) + उसके नीचे 🕉️ संस्कृत डिब्बा */
/* v43 (3 Dec, Claude): हिन्दी मॉक की व्याख्या ठीक — नए सवालों में (A)/(B)/(C)/(D) सही अक्षर, 2 GK व्याख्या, ✏️ नोट से अंदर की बातें हटीं (सवाल/जवाब वही) */
/* v44 (3 Dec, Claude): हिन्दी मॉक 22–37 (16 नए, सिर्फ़ असली PYQ) + रेखांकित अंश दिखे + विकल्प A–D; index में 21 → 37 */
/* v46 (4 Dec, Claude): संस्कृत मॉक 15–30 जोड़े (कुल 30) — data/sanskrit_mocks.js; SM02 Q62 का विषय कारक → साहित्यदर्पण (सवाल/जवाब वही) */
/* v47 (5 Dec, Claude): DSSSB (दिल्ली) TGT संस्कृत मॉक 1–15 — data/dsssb_mocks.js; mock.html में UP मॉक के नीचे (90 सवाल · 60 मिनट · +1/−0.25) */
/* v50 (5 Dec, Claude): DSSSB संस्कृत मॉक 16–17 जोड़े (कुल 17) — data/dsssb_mocks.js; पुराने 1–15 वैसे ही */
/* v51 (5 Dec, Claude): DSSSB संस्कृत मॉक 18–19 जोड़े (कुल 19) — पुराने 1–17 वैसे ही */
/* v52 (5 Dec, Claude): DSSSB संस्कृत मॉक 20–27 जोड़े (कुल 27) — पुराने 1–19 वैसे ही */
/* v53 (5 Dec, Claude): DSSSB संस्कृत मॉक 28–29 जोड़े (कुल 29) — पुराने 1–27 वैसे ही */
/* v54 (6 Dec, Claude): DSSSB संस्कृत मॉक 30–50 जोड़े (कुल 50, सब पूरे) — पुराने 1–29 वैसे ही */
/* v55 (6 Dec, Claude): DSSSB (दिल्ली) TGT हिन्दी मॉक 1–20 — data/dsssb_hindi_mocks.js; hindi_mock.html में UP मॉक के नीचे (90 सवाल · 60 मिनट · +1/−0.25) */
/* v56 (17 Dec, Claude): UP PGT दिसंबर 2026 के बाद GK — नए पाठ ch76 असली 120 GK, ch77 EdTech+मुकदमे, ch78 ICT-2, ch79 एंजाइम/हार्मोन, ch80 CA टॉप-अप (152); UP 30-GK मॉक PGT ढाँचे पर; CA02#13 व्याख्या ठीक (हांगझोउ = 111) */
/* v57 (17 Dec, Claude): ch81 CA टॉप-अप भाग-2 (116, नई जाँची खबरें: शिक्षा मंत्री जुलाई 2026, UP, नियुक्तियाँ, खेल); ch76 की 3 व्याख्याएँ ठीक (शिक्षा मंत्री, वायुसेना प्रमुख, ट्रेंट) */
/* v58 (18 Dec, Claude): ch82 17 दिसंबर की 26 गलतियाँ, ch83 141 नए जाँचे सवाल; Codex की पकड़ी 5 व्याख्या-गलतियाँ ठीक; लोकसभा अधिकतम 850 (107वाँ संशोधन), रेपो 6% नोट */
/* v59 (18 Dec, Claude): gk_padhai.html — GK सीधी पढ़ाई (बिना MCQ, 783 बातें, 5 दिन का क्रम), अपनी cache key पर */
/* v60 (18 Dec, Claude): GK सीधी पढ़ाई छोटी की — 280 सवाल, 4 दिन (असली PGT + सबसे ज़रूरी); बड़ी 783 वाली सिर्फ़ PDF */
/* v63 (22 Dec, Claude): अनुमानित पेपर 2 जोड़ा */
/* v64 (22 Dec, Claude): अनुमानित पेपर 3 जोड़ा (तीनों पेपर पूरे) */
/* v62 (21 Dec, Claude): UP TGT संस्कृत अनुमानित पेपर 1–3 (90-90 सवाल, 90 मिनट, +3/−1) — data/up_anuman_mocks.js; mock.html में सबसे ऊपर */
/* v65 (22 Dec, Claude): UP TGT हिन्दी अनुमानित पेपर — data/up_hindi_anuman.js; hindi_mock.html में सबसे ऊपर (मौसी) */
/* v66 (22 Dec, Claude): हिन्दी अनुमानित पेपर 2 जोड़ा (HP1 वैसा ही) */
/* v67 (22 Dec, Claude): हिन्दी अनुमानित पेपर 3 जोड़ा (तीनों पूरे; HP1/HP2 वैसे ही) */
/* v71 (22 Dec, Claude): खाली पन्ना ठीक — (1) data/*.js अब पहले फ़ोन के cache से (पहले हर बार नेट का इंतज़ार, धीमे नेट पर 16+ सेकंड सफ़ेद पन्ना)
   (2) नए वर्ज़न में सिर्फ़ बदली हुई data फ़ाइलें डाउनलोड (DH से मिलान)। ⚠️ data बदले तो C बढ़ाना ज़रूरी है, वरना फ़ोन पुराना data ही दिखाएगा:
   python3 tools/release.py --bump  (C +1 और DH ताज़ा, दोनों) */
/* v106 (25 Dec, Antigravity): नया DSSSB-फर्स्ट 3-टैब लेआउट (🕉️ संस्कृत मॉक · 📝 हिन्दी मॉक · 📦 UP का माल) — मंजू=संस्कृत डिफ़ॉल्ट, प्रियंका=हिन्दी डिफ़ॉल्ट; mock.html व hindi_mock.html में भी DSSSB सबसे ऊपर, सारा UP का माल अलग टैब में सुरक्षित */
/* v107 (27 Dec, Antigravity): मौसी के हिन्दी मॉक (hindi_mock.html) में भी मम्मी जैसा तुरंत-उत्तर मोड (विकल्प दबाते ही सही/गलत + व्याख्या + ट्रिक + पैलेट हरा/लाल; 👁 बटन से चालू/बंद) */
/* v108 (27 Dec, Antigravity): नया नाम व पहचान — "ज्ञान ज्योति" (manifest, शीर्षक, हेडर) + नया गोल्डन किताब-वीणा-दीया-पंख-मोरपंख लोगो (192/512/maskable-512) */
/* v109 (27 Dec, Claude): 🔬 Group D विज्ञान — gd_science.html + data/gd_science.js (मौसी/प्रियंका, HSSC CET Group D: 20 पाठ, 2023 के असली 61, 4 मॉक, उत्तर तुरंत); अपनी cache key (PAGES), FILES में नहीं — पहली बार खोलने पर ही डाउनलोड */
/* v110 (27 Dec, Antigravity): होम पर 4 टैब (🕉️ संस्कृत · 📝 हिन्दी · 🔬 Group D · 📦 UP का माल) + Group D हब (लाइव स्कोर, जारी रखें बैनर, 4 क्विक-बटन) + gd_science.html में बाएँ-दाएँ स्वाइप व बुलेटप्रूफ मिड-सेशन रिज़्यूम */
/* v111 (27 Dec, Antigravity): इन-ऐप आवाज़ नोट्स व स्वाइप रिकॉर्डिंग्स डेक (voice_notes.js) — हर सवाल पर स्थायी 1+ रिकॉर्डिंग्स (IndexedDB, 100% ऑफ़लाइन, मॉक घड़ी ऑटो-पॉज़, स्वाइप/कॉल पर ऑटो-सेव) + एक जगह "🎙️ रिकॉर्डिंग्स" जहाँ टैप पर वही सवाल खुलकर आवाज़ चले और स्वाइप पर अगला रिकॉर्डेड सवाल आए */
/* v112 (27 Dec, Antigravity): 📖 NCERT किताबें (ncert_book.html + data/ncert_ss_books.js) — HSSC TGT SS भूगोल कक्षा 6 अ.1 (55 सवाल + 3 इंटरैक्टिव हिंदी चित्र + GK डिब्बा + 1-पन्ना दोहराओ) · पढ़ाई व टेस्ट मोड · 3-रंग हाइलाइटर · बुकमार्क · यहाँ तक पढ़ा पिन · निजी व आवाज़ नोट · सुनकर पढ़ें · 5-टैब होम */
/* v113 (28 Dec, Antigravity): NCERT रीडर व होम टैब को मम्मी/मौसी के लिए बेहद सरल बनाया — हाइलाइटर हटाया, सादा हिंदी बटन (📋 सूची, अ+ रंग, ⭐ ज़रूरी, 📌 यहाँ तक पढ़ा), 6 साफ़ फ़िल्टर चिप्स, और 🙈 उत्तर छुपाएँ मोड में विकल्प दबाते ही हरा/लाल तुरंत जवाब + 🔄 फिर से छुपाएँ */
/* v114 (28 Dec, Claude): Group D विज्ञान में 5 नए पुल पाठ gd21–gd25 (91 सवाल: परमाणु-आवर्त सारणी, मेंडल-हार्मोन, वर्गीकरण-ऊतक, लेंस-विद्युत-गति, एड्स-विटामिन-हृदय) — data/gd_science.js; पुराने 456 वैसे ही */
/* v115 (28 Dec, Antigravity): NCERT रीडर से 🔊 सुनें (TTS) और 📝 लिखित नोट हटाया — हर कार्ड पर सिर्फ़ 1 साफ़ लाइन में 3 आसान बटन (⭐ ज़रूरी · 📌 यहाँ तक पढ़ा · 🎙️ आवाज़) */
/* v116 (28 Dec, Antigravity): NCERT पढ़ाई मोड को क्लॉड के फ़ोन PDF जैसा साफ़-सुथरा बनाया (सफ़ेद पन्ना, बिना डिब्बे वाले विकल्प, मिंट GK डिब्बा, आंतरिक/बाह्य ग्रह रंग) + दाएँ कोने में 1-टैप ✓ ज़रूरी टिक + सटीक ऑटो-रिज़्यूम */
/* v117 (28 Dec, Antigravity): पिक्सेल-एग्ज़ैक्ट PDF-ट्विन पढ़ाई मोड — ऊपर सिर्फ़ 1 पतली पट्टी (42px), कार्ड के नीचे 0 एक्स्ट्रा बटन, 360px पर 1 लाइन में भाग 1 + 2 पूरे सवाल, दाएँ कोने 1-टैप ✓ ज़रूरी टिक + साइलेंट ऑटो-रिज़्यूम */
/* v118 (28 Dec, Antigravity): 1:1 गणितीय PDF रिप्लिका — सटीक 12.2px/11px Noto Devanagari स्केल, ~235px कार्ड ऊँचाई, सफ़ेद 36px पतली टॉप पट्टी, साइलेंट 14px ✓ टिक बॉक्स (बिना टोस्ट/बॉर्डर बदलाव), साइलेंट ऑटो-रिज़्यूम व mountVoice फिक्स */
/* v119 (28 Dec, Antigravity): असली 39-पन्ना NCERT PDF पढ़ाई मोड (kitab/ncert/geo_c6_ch1/*.webp, 100% ऑफ़लाइन tgtgk-kitab कैश) + सभी 55 सवाल व 5 दोहराई खानों पर सटीक 1-टैप ✓ टिक + साइलेंट ऑटो-रिज़्यूम + टेस्ट मोड */
/* v120 (30 Dec, Claude): Group D विज्ञान — Duet की 18 व्याख्या सुधार app में (data/gd_science.js; सवाल/विकल्प/उत्तर वही) + होम पर '25 पाठ' */
/* v121 (31 Dec, Claude): 📗 SW भूगोल — sw_kitab.html (PAGES) + data/sw_suchi.js (FILES, sirf naam/ginti); SW ka maal kitab/sw/*.js me AES-GCM taale me (/kitab/ = hamesha phone me, naya data naye hash-naam se) */
/* v122 (1 Jan 2027, Claude): SW भूगोल — har paath me '🎯 पूरे पाठ का टेस्ट' (50 mile-jule sawaal, pehle jo abhi tak test nahi hue; data/password wahi) */
/* v125 (1 Jan 2027, Duet, branch roz-v1): 📅 आज का लक्ष्य — roz.html (PAGES) + data/roz_lakshya.js, roz_reasoning.js, roz_maths.js (FILES); रात का टेस्ट DS25–DS50 से, रिपोर्ट roz.html?report=1 */
const C='tgtgk-v125';
const DH={v:125,h:{"./data/gk_padhai.js":"7c05cee2648e87feb4178c3b","./data/avatars.js":"37214270d15944242a6da15f","./data/chapters_bundle.js":"b9561ef099f1e996688b9297","./data/sanskrit_mocks.js":"0b6669f3651af2601a0d16bc","./data/up_anuman_mocks.js":"f82f465beb0a1d0ab4a7d8c3","./data/dsssb_mocks.js":"d50ace332b43fb81d3982d09","./data/hindi_mocks.js":"8b0205f15bc46a0e50a0351b","./data/dsssb_hindi_mocks.js":"d1f4d6a8df010814286a2032","./data/up_hindi_anuman.js":"4fe26bcc55bbf0e1f3df5d7f","./data/sw_suchi.js":"61c0eb1f961f7686c794f831","./data/roz_lakshya.js":"f0b4955cf328f78d03a8999e","./data/roz_reasoning.js":"727a6ebfcdcf9c42f789f12e","./data/roz_maths.js":"1a757706d1b75172c5292765"}};
const FILES=['./','./index.html','./mock.html','./padhai.html','./gk_padhai.html','./data/gk_padhai.js','./manifest.webmanifest','./data/avatars.js','./data/chapters_bundle.js','./data/sanskrit_mocks.js','./data/up_anuman_mocks.js','./data/dsssb_mocks.js','./hindi_mock.html','./data/hindi_mocks.js','./data/dsssb_hindi_mocks.js','./data/up_hindi_anuman.js','./data/sw_suchi.js','./data/roz_lakshya.js','./data/roz_reasoning.js','./data/roz_maths.js','./sync.js','./voice_notes.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const PAGES=['mock.html','padhai.html','hindi_mock.html','gk_padhai.html','gd_science.html','ncert_book.html','sw_kitab.html','roz.html'];
const KITAB='tgtgk-kitab';
async function sha(res){const d=await crypto.subtle.digest('SHA-256',await res.arrayBuffer());return Array.from(new Uint8Array(d)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);}
/* ek file net se: hash pata ho to milao; CDN purani copy de de to ek baar pakka-naya maango */
async function netSe(f,h){
  let last=null,err=null;
  const tries=h?[[f,'default'],[f+'?h='+h,'reload'],[f,'reload']]:[[f,'reload'],[f,'reload']];
  for(const [url,cache] of tries){
    try{
      const res=await fetch(new Request(url,{cache}));
      if(!res||!res.ok) throw new Error('bad '+url);
      if(!h||await sha(res.clone())===h) return res;
      last=res;
    }catch(x){err=x;}
  }
  if(last) return last;
  throw err||new Error('net');
}
async function bharo(){
  const nc=await caches.open(C), H=('tgtgk-v'+DH.v===C&&DH.h)||{};
  const olds=[]; for(const k of await caches.keys()) if(k!==KITAB) olds.push(await caches.open(k));
  const kaam=FILES.slice();
  const worker=async()=>{
    for(let f=kaam.shift();f;f=kaam.shift()){
      const h=H[f]; let got=null;
      if(h) for(const c of olds){ try{ const m=await c.match(f); if(m&&await sha(m.clone())===h){got=m;break;} }catch(_){} }   /* badli nahi → purane cache se */
      await nc.put(f,got||await netSe(f,h));
    }
  };
  await Promise.all([worker(),worker(),worker()]);
}
self.addEventListener('install',e=>{e.waitUntil(bharo().then(()=>self.skipWaiting()));});
self.addEventListener('message',e=>{if(e&&e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==KITAB).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* data/*.js: cache pehle (turant khule), na ho to net */
async function dataDo(r,u){
  const key=u.origin+u.pathname, c=await caches.open(C);
  const cached=async()=>(await c.match(key))||(await caches.match(key));
  if(!u.search){ const m=await cached(); if(m) return m; }
  try{
    const res=await fetch(r);
    if(res&&res.ok) c.put(key,res.clone()).catch(()=>{});
    return res;
  }catch(x){ const m=await cached(); if(m) return m; throw x; }
}
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('.pdf')) return; /* v59: PDF seedha net se (index ki cache key par na chadhe) */
  if(u.pathname.indexOf('/kitab/')>=0){ /* KITAB_V1: kitab photo — ek baar khuli to hamesha phone me (version badalne par bhi) */
    e.respondWith(caches.open(KITAB).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res;}))));
    return; }
  if(/\/data\/[^\/]+\.js$/.test(u.pathname)){ e.respondWith(dataDo(r,u)); return; }
  const own=PAGES.find(p=>u.pathname.endsWith('/'+p));
  const page=!own&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'));
  const key=own?'./'+own:(page?'./index.html':r);
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(key).then(m=>m||(page?caches.match('./'):undefined));
    const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},3500);
    fetch(r,{cache:(page||own)?'no-cache':'default'}).then(res=>{clearTimeout(t); if(res&&res.ok){const cp=res.clone(); caches.open(C).then(c=>c.put(key,cp))} if(!done){done=true;resolve(res)}})
      .catch(()=>{clearTimeout(t); fromCache().then(m=>{if(!done){done=true;resolve(m||Response.error())}})});
  }));
});
