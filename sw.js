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
const C='tgtgk-v70';
const FILES=['./','./index.html','./mock.html','./padhai.html','./gk_padhai.html','./data/gk_padhai.js','./manifest.webmanifest','./data/avatars.js','./data/chapters_bundle.js','./data/sanskrit_mocks.js','./data/up_anuman_mocks.js','./data/dsssb_mocks.js','./hindi_mock.html','./data/hindi_mocks.js','./data/dsssb_hindi_mocks.js','./data/up_hindi_anuman.js','./sync.js','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(res=>{if(res&&res.ok)return c.put(f,res);throw new Error('bad');})))).catch(()=>caches.open(C).then(c=>c.addAll(FILES))).then(()=>self.skipWaiting())
  );
});
self.addEventListener('message',e=>{if(e&&e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='tgtgk-kitab').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('.pdf')) return; /* v59: PDF seedha net se (index ki cache key par na chadhe) */
  if(u.pathname.indexOf('/kitab/')>=0){ /* KITAB_V1: kitab photo — ek baar khuli to hamesha phone me (version badalne par bhi) */
    e.respondWith(caches.open('tgtgk-kitab').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res;}))));
    return; }
  const isMock=u.pathname.endsWith('/mock.html'), isPadhai=u.pathname.endsWith('/padhai.html'), isHi=u.pathname.endsWith('/hindi_mock.html'), isGkP=u.pathname.endsWith('/gk_padhai.html');
  const own=isMock||isPadhai||isHi||isGkP;
  const page=!own&&(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'));
  const isBig=u.pathname.indexOf('chapters_bundle.js')>=0||u.pathname.indexOf('sanskrit_mocks.js')>=0||u.pathname.indexOf('up_anuman_mocks.js')>=0||u.pathname.indexOf('dsssb_mocks.js')>=0||u.pathname.indexOf('hindi_mocks.js')>=0;
  const key=isMock?'./mock.html':(isHi?'./hindi_mock.html':(isPadhai?'./padhai.html':(isGkP?'./gk_padhai.html':(page?'./index.html':r))));
  const waitMs=isBig?7000:3500;
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(key).then(m=>m||(page?caches.match('./'):undefined));
    const t=setTimeout(()=>{fromCache().then(m=>{if(m&&!done){done=true;resolve(m)}})},waitMs);
    fetch(r,{cache:page?'no-cache':'default'}).then(res=>{clearTimeout(t); if(res&&res.ok){const cp=res.clone(); caches.open(C).then(c=>c.put(key,cp))} if(!done){done=true;resolve(res)}})
      .catch(()=>{clearTimeout(t); fromCache().then(m=>{if(!done){done=true;resolve(m||Response.error())}})});
  }));
});
