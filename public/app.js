import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, doc, setDoc, query, where, orderBy, limit, onSnapshot, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = id => document.getElementById(id);
const TOWNS = [["မြစ်ကြီးနား","Myitkyina"],["ဗန်းမော်","Bhamo"],["ပူတာအို","Putao"],["မိုးညှင်း","Mohnyin"],["ဝိုင်းမော်","Waingmaw"],["မိုးကောင်း","Mogaung"],["ဖားကန့်","Hpakant"],["တနိုင်း","Tanai"],["ချီဖွေ","Chipwi"],["ဆော့လော","Tsawlaw"]];
const T = {
  my:{feed:"ပင်မ",family:"ဆွေမျိုးရှာ",village:"ရွာ/ဈေး",post:"တင်မယ်",sell:"ရောင်းမယ်",login:"ဝင်မယ်",logout:"ထွက်မယ်",
   postPh:"ဘာတွေ မျှဝေချင်လဲ...",familyPh:"နာမည်နဲ့ ရှာပါ",itemPh:"ပစ္စည်းအမည်",pricePh:"ဈေး (ကျပ်)",allTowns:"မြို့အားလုံး",
   pick:"မြို့ကို ရွေးပါ",empty:"မရှိသေးပါ",need:"အရင် login ဝင်ပါ"},
  en:{feed:"Home",family:"Find family",village:"Villages",post:"Post",sell:"Sell",login:"Sign in",logout:"Sign out",
   postPh:"What do you want to share...",familyPh:"Search by name",itemPh:"Item name",pricePh:"Price (MMK)",allTowns:"All towns",
   pick:"Pick a town",empty:"Nothing yet",need:"Please sign in first"}
};
let lang = localStorage.lang || "my", town = null, me = null, unsubItems = null;
const t = k => T[lang][k];
const tn = i => TOWNS[i][lang === "my" ? 0 : 1];

function el(tag, cls, text){ const e = document.createElement(tag); if(cls) e.className = cls; if(text!=null) e.textContent = text; return e; }

function applyLang(){
  document.documentElement.lang = lang; localStorage.lang = lang;
  $("lang").textContent = lang === "my" ? "EN" : "မြန်";
  document.querySelectorAll("[data-i]").forEach(n => n.textContent = t(n.dataset.i));
  document.querySelectorAll("[data-ph]").forEach(n => n.placeholder = t(n.dataset.ph));
  [$("postTown"), $("ft")].forEach((s,k) => { const v = s.value; s.replaceChildren();
    s.append(new Option(k ? t("allTowns") : "—", ""));
    TOWNS.forEach((_,i) => s.append(new Option(tn(i), String(i)))); s.value = v; });
  $("towns").replaceChildren(...TOWNS.map((_,i) => { const b = el("button","",tn(i)); b.type="button"; if(town===i) b.classList.add("on"); b.onclick = () => pickTown(i); return b; }));
  $("townHead").textContent = town===null ? t("pick") : tn(town);
  $("auth").textContent = me ? t("logout") : t("login");
}
$("lang").onclick = () => { lang = lang === "my" ? "en" : "my"; applyLang(); };
const setTheme = th => { document.documentElement.dataset.theme = th; localStorage.theme = th; };
setTheme(localStorage.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
  ["feed","family","village"].forEach(id => $(id).hidden = id !== b.dataset.tab);
});

$("auth").onclick = () => me ? signOut(auth) : signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message));
onAuthStateChanged(auth, async u => {
  me = u; applyLang(); $("itemForm").hidden = !u || town === null;
  if (u) await setDoc(doc(db,"users",u.uid), { name:u.displayName||"", nameLower:(u.displayName||"").toLowerCase(), photo:u.photoURL||"" }, { merge:true });
});

onSnapshot(query(collection(db,"posts"), orderBy("t","desc"), limit(50)), snap => {
  $("posts").replaceChildren(...snap.docs.map(d => { const p = d.data(), c = el("article","post");
    c.append(el("b","",p.name||"—")); if(p.town!=null && TOWNS[p.town]) c.append(el("small","","  · "+tn(p.town)));
    c.append(el("p","",p.text)); return c; }));
  if (snap.empty) $("posts").replaceChildren(el("div","muted",t("empty")));
});
$("postForm").onsubmit = async e => { e.preventDefault();
  if(!me) return alert(t("need"));
  const text = $("postText").value.trim(); if(!text) return;
  await addDoc(collection(db,"posts"), { uid:me.uid, name:me.displayName||"", text, town:$("postTown").value===""?null:+$("postTown").value, t:serverTimestamp() });
  $("postText").value = ""; };

async function searchPeople(){
  const q = $("fq").value.trim().toLowerCase(); if(!me) return $("people").replaceChildren(el("div","muted",t("need")));
  const snap = await getDocs(query(collection(db,"users"), where("nameLower",">=",q), where("nameLower","<=",q+"\uf8ff"), limit(20)));
  const rows = snap.docs.map(d => d.data()).filter(u => $("ft").value==="" || u.town==+$("ft").value);
  $("people").replaceChildren(...(rows.length ? rows.map(u => { const c = el("div","person"); c.append(el("b","",u.name||"—")); return c; }) : [el("div","muted",t("empty"))]));
}
$("fq").oninput = searchPeople; $("ft").onchange = searchPeople;

function pickTown(i){
  town = i; applyLang(); $("itemForm").hidden = !me;
  if (unsubItems) unsubItems();
  unsubItems = onSnapshot(query(collection(db,"items"), where("town","==",i), limit(50)), snap => {
    const rows = snap.docs.map(d => d.data());
    $("items").replaceChildren(...(rows.length ? rows.map(r => { const c = el("div","item"); c.append(el("b","",r.title), el("span","",r.price+" "+(lang==="my"?"ကျပ်":"MMK"))); return c; }) : [el("div","muted",t("empty"))]));
  });
}
$("itemForm").onsubmit = async e => { e.preventDefault();
  if(!me||town===null) return;
  const title = $("itemTitle").value.trim(), price = $("itemPrice").value.trim(); if(!title||!price) return;
  await addDoc(collection(db,"items"), { uid:me.uid, town, title, price, t:serverTimestamp() });
  $("itemTitle").value = $("itemPrice").value = ""; };
applyLang();
