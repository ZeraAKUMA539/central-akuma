const RANKS = [
  "Débutant","Novice","Bronze","Argent","Or","Diamant","Émeraude","Radiant","Red + Black",
  "Shinobi","Ronin","Samurai","Oni","Yōkai","Dragon Soul","Crimson","Eclipse",
  "Phantom Lord","Soul Reaper","Titan","Astral","Celestial","Chaos","Oblivion",
  "Infinity","Absolute","Sergent Major Apocalypse"
];
const LAST_RANK = RANKS.length - 1;
const DEFAULT_STATE = {
  coins:1000, points:5000, projects:[], members:[],
  creatures:[], messages:[], purchases:[], background:"#111111",
  profileName:"Zera AKUMA", profileBackground:"#111111",
  creatorBaseName:"Zera AKUMA", creatorBaseRank:"Oméga Apocalypse Noir",
  nameHistory:[], creatorRankIndex:26, creatorRankLevel:9999999,
  emblem:"◈ CENTRAL AKUMA", sanctions:[]
};
const STORAGE_KEY = "centralAkumaBeta10";
let state;
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("centralAkumaBeta9") || "null");
  state = saved ? {...DEFAULT_STATE,...saved} : structuredClone(DEFAULT_STATE);
} catch { state = structuredClone(DEFAULT_STATE); }

if (!Array.isArray(state.members) || !state.members.length) {
  state.members = [{name:state.profileName || "Zera AKUMA", rankIndex:26, rankLevel:9999999, role:"creator"}];
}
state.members[0].role = "creator";
state.profileName = "Zera AKUMA";\nstate.members[0].name = "Zera AKUMA";\nstate.members[0].rankIndex = 26;\nstate.members[0].rankLevel = 9999999;
if (!Number.isInteger(state.members[0].rankIndex)) state.members[0].rankIndex = state.creatorRankIndex || 0;
if (!Number.isInteger(state.members[0].rankLevel)) state.members[0].rankLevel = state.creatorRankLevel || 1;
state.nameHistory = Array.isArray(state.nameHistory) ? state.nameHistory : [];
state.members.forEach(m => {
  if (!Number.isInteger(m.rankIndex)) {
    const old = String(m.rank || "");
    const found = RANKS.findIndex(r => r.toLowerCase() === old.toLowerCase());
    m.rankIndex = Math.max(0, found);
  }
  if (!Number.isInteger(m.rankLevel)) m.rankLevel = 1;
});

const view = document.querySelector("#view");
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rankName = (idx,level) => idx === LAST_RANK
  ? `Sergent Major Apocalypse ${level}`
  : `${RANKS[Math.max(0,Math.min(LAST_RANK,idx))]} ${level}`;
function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); refresh(); }
function refresh(){
  document.querySelector("#coins").textContent=state.coins;
  document.querySelector("#points").textContent=state.points;
}
function panel(title,body){return `<div class="panel"><h3>${title}</h3>${body}</div>`;}
function memberRank(m){return rankName(m.rankIndex,m.rankLevel);}
function isCreator(m){return m.role==="creator";}
function rankOptions(selected){
  return RANKS.map((r,i)=>`<option value="${i}" ${i===selected?"selected":""}>${i+1}. ${esc(r)}</option>`).join("");
}
function page(name){
 const pages={
 home:()=>`<h2>Accueil</h2>
  ${panel("Bienvenue dans CENTRAL AKUMA",`<p>Console personnelle de projets, membres, créatures et cosmétiques.</p><span class="tag">BÊTA 10</span>`)}
  <div class="card-grid">
   <div class="akuma-card"><b>Projets</b><p>${state.projects.length} projet(s)</p></div>
   <div class="akuma-card"><b>Membres</b><p>${state.members.length} membre(s) local(aux)</p></div>
   <div class="akuma-card"><b>Créatures</b><p>${state.creatures.length} créature(s)</p></div>
   <div class="akuma-card"><b>Discussions</b><p>${state.messages.length} message(s)</p></div>
  </div>
  ${panel("Profil Créateur",`<b>${esc(state.profileName)}</b><p>Grade : ${esc(memberRank(state.members[0]))}</p><p class="muted">Les membres voient le nom affiché actuellement.</p>`)}
  ${panel("Progression des grades",`<p>27 grades au total. Les grades 1 à 26 ont 3 niveaux ; Sergent Major Apocalypse possède 10 niveaux.</p>`)}
 `,
 discussions:()=>`<h2>Discussions</h2>
  ${panel("Nouvelle discussion",`<input id="messageAuthor" value="${esc(state.profileName)}" placeholder="Ton pseudo"><textarea id="messageText" placeholder="Écris un message..."></textarea><button onclick="addMessage()">Publier</button>`)}
  ${state.messages.length?[...state.messages].reverse().map(m=>`<div class="panel"><b>${esc(m.author)}</b><p>${esc(m.text)}</p><small class="muted">${esc(m.date)}</small></div>`).join(""):`<p class="muted">Aucun message pour le moment.</p>`}
  <p class="muted">Prototype local : les messages ne sont visibles que sur cet appareil et ce navigateur.</p>`,
 projects:()=>`<h2>Projets</h2>
  ${panel("Créer un projet",`<input id="projectTitle" placeholder="Nom du projet"><textarea id="projectDesc" placeholder="Description"></textarea><button onclick="addProject()">Créer un projet (+25 Points)</button>`)}
  ${state.projects.map((p,i)=>`<div class="panel"><b>${esc(p.title)}</b><p>${esc(p.desc)}</p><button onclick="deleteProject(${i})">Supprimer</button></div>`).join("")||`<p class="muted">Aucun projet créé.</p>`}`,
 members:()=>`<h2>Membres</h2>
  ${panel("Ajouter un membre (démo)",`<input id="memberName" placeholder="Nom du membre"><button onclick="addMember()">Ajouter un membre</button>`)}
  ${state.members.map((m,i)=>`<div class="panel">
   <b>${esc(m.name)}</b> <span class="tag">${esc(memberRank(m))}</span>
   <p class="muted">${isCreator(m)?"Créateur local":"Membre local"}</p>
   <p>Progression : ${m.rankIndex===LAST_RANK?`${m.rankLevel}/10`:`${m.rankLevel}/3`}</p>
   <button onclick="progressMember(${i})" ${m.rankIndex===8||m.rankIndex===LAST_RANK?"disabled":""}>Niveau suivant</button>
   ${isCreator(m)?`<p class="small muted">Ton grade et ton niveau se modifient dans l’Espace Créateur.</p>`:`<button onclick="creatorPromote(${i})">Promotion manuelle (Créateur)</button>`}
  </div>`).join("")}
  <p class="muted">Les membres de cette démo ne sont pas de vrais comptes connectés.</p>`,
 creatures:()=>`<h2>Créatures</h2>
  ${panel("Créer une créature",`<input id="creatureName" placeholder="Nom de la créature"><textarea id="creatureDesc" placeholder="Description, pouvoirs, habitat..."></textarea><button onclick="addCreature()">Créer</button>`)}
  ${state.creatures.map(c=>`<div class="panel"><b>${esc(c.name)}</b><p>${esc(c.desc)}</p></div>`).join("")||`<p class="muted">Aucune créature créée.</p>`}`,
 pokedex:()=>`<h2>Pokédex</h2>${panel("Recherche Pokédex",`<input id="pokemonSearch" placeholder="Recherche un Pokémon par nom ou numéro..." oninput="filterPokemon()">`)}<div id="pokemonResults" class="card-grid"></div><p class="muted">Catalogue de démonstration : quelques entrées d'exemple.</p>`,
 emblem:()=>`<h2>Emblème</h2>${panel("Emblème CENTRAL AKUMA",`<div style="font-size:28px;color:#ef233c;text-align:center;padding:24px">${esc(state.emblem)}</div><input id="emblemText" value="${esc(state.emblem)}" placeholder="Nom de l'emblème"><button onclick="saveEmblem()">Modifier l'emblème</button>`)}`,
 shop:()=>`<h2>Boutiques AKUMA</h2>
<div class="shop-tabs"><button onclick="showShop('classic')">🛒 Classique</button><button onclick="showShop('premium')">✦ Premium</button></div>
<section id="classicShop" class="shop-scene"><div class="vendor"><div class="vendor-avatar">🧑‍💼</div><div class="speech"><b>Marchand AKUMA</b><br>Bienvenue ! Les raretés supérieures sont plus difficiles à trouver.</div></div>
<div class="shop-toolbar"><b>🛒 Boutique classique</b><span>${state.coins} Coins</span></div><button onclick="rollClassic()">Découvrir une offre aléatoire</button><div id="classicOffer" class="akuma-card">Découvre une offre !</div>
${classicShop.map(g=>`<details><summary>${esc(g.name)}</summary><div class="card-grid">${g.items.map(([n,v])=>`<div class="akuma-card"><b>${esc(n)}</b><p>${v} Coins</p><button onclick="buy('coins',${v},'${esc(n)}')">Acheter</button></div>`).join("")}</div></details>`).join("")}</section>
<section id="violetShop" class="shop-scene violet-shop" hidden><div class="shop-toolbar"><b>💜 Boutique violette secrète</b></div><p>Commun 20 · Rare 17 · Épique 14 · Légendaire 10 · Master 7 · AKUMA Storm 5 · Apocalypse Dead 3</p>
${classicShop.map((g,i)=>`<details open><summary>${esc(g.name)} — ${[20,17,14,10,7,5,3][i]} disponibles</summary>${g.items.map(([n,v])=>`<p>${esc(n)} violet — ${v} Coins <button onclick="buy('coins',${v},'${esc(n)} violet')">Acheter</button></p>`).join("")}</details>`).join("")}</section>
<section id="premiumShop" class="shop-scene premium-shop" hidden><div class="shop-toolbar"><b>✦ Boutique Premium</b><span>${state.points} Points</span></div><p>Sélectionne un personnage pour changer le fond animé.</p><div id="premiumStage" class="premium-stage">UNIVERS PREMIUM</div>
<div class="card-grid">${animeCatalog.map(([n,v],i)=>`<div class="akuma-card"><b>${esc(n)}</b><p>${v.toLocaleString("fr-FR")} Points</p><button onclick="selectPremium(${i})">Sélectionner</button><button onclick="buy('points',${v},'Skin ${esc(n)}')">Acheter</button></div>`).join("")}</div></section>
${state.purchases.length?panel("Mes achats",state.purchases.map(p=>`<p>${esc(p)}</p>`).join("")):""}`,
 creator:()=>`<h2>Espace Créateur</h2>
  ${panel("Profil Créateur",`<p><b>Nom visible :</b> ${esc(state.profileName)}</p><p><b>Grade :</b> ${esc(memberRank(state.members[0]))}</p><p class="muted">Les autres membres voient ton nom visible. Ton nom et ton grade d’origine restent conservés dans le profil local.</p>
   <p><b>Nom de base :</b> ${esc(state.creatorBaseName)}<br><b>Grade de base :</b> ${esc(state.creatorBaseRank)}</p>
   <label>Changer mon nom affiché</label><input id="creatorNewName" value="${esc(state.profileName)}" placeholder="Nouveau nom">
   <label>Changer mon grade</label><select id="creatorRank" onchange="updateCreatorLevelOptions()">${rankOptions(state.members[0].rankIndex)}</select>
   <label>Niveau</label><select id="creatorLevel">${Array.from({length:state.members[0].rankIndex===LAST_RANK?10:3},(_,i)=>`<option value="${i+1}" ${state.members[0].rankLevel===i+1?"selected":""}>Niveau ${i+1}</option>`).join("")}</select>
   <button onclick="saveCreatorProfile()">Enregistrer mes changements</button>`)}
  ${panel("Historique des noms",`<p>Nom de base : <b>${esc(state.creatorBaseName)}</b></p><button onclick="restoreBaseName()">Récupérer mon nom de base</button>
   ${state.nameHistory.length?`<ul>${state.nameHistory.slice().reverse().map((n,i)=>`<li>${esc(n)} <button onclick="restoreOldName(${state.nameHistory.length-1-i})">Récupérer</button></li>`).join("")}</ul>`:`<p class="muted">Aucun ancien nom enregistré pour le moment.</p>`}
   <p class="small muted">Chaque nouveau nom est ajouté à l’historique.</p>`)}
  ${panel("Gestion des grades des membres",state.members.map((m,i)=>`<div class="akuma-card">
   <b>${esc(m.name)}</b><p>${esc(memberRank(m))}</p>
   <label>Grade</label><select id="memberRank${i}" onchange="updateMemberLevelOptions(${i})">${rankOptions(m.rankIndex)}</select>
   <label>Niveau</label><select id="memberLevel${i}">${Array.from({length:m.rankIndex===LAST_RANK?10:3},(_,k)=>`<option value="${k+1}" ${m.rankLevel===k+1?"selected":""}>Niveau ${k+1}</option>`).join("")}</select>
   <button onclick="saveMemberRank(${i})">Modifier le grade et le niveau</button>
   ${i>0?`<button onclick="removeMember(${i})">Retirer le membre</button>`:""}
  </div>`).join(""))}
  ${panel("Créer un grade personnalisé",`<input id="customRankName" placeholder="Nom du nouveau grade"><button onclick="addCustomRank()">Ajouter à la liste après les grades existants</button><p class="muted">Les 27 grades officiels restent dans leur ordre. Les grades personnalisés sont ajoutés après.</p>`)}
  ${panel("Gestion des sanctions (démo)",`<input id="sanctionName" placeholder="Nom du membre concerné"><input id="sanctionReason" placeholder="Motif"><button onclick="addSanction()">Enregistrer une sanction</button>${state.sanctions.map(s=>`<p>${esc(s.name)} — ${esc(s.reason)}</p>`).join("")}`)}
  <div class="creator-secret-zone"><button class="secret-trigger" onclick="openVioletSecret()">•</button></div>
  <p class="muted">Attention : les outils de gestion sont uniquement locaux. Il n’y a pas encore de comptes sécurisés ni de synchronisation entre utilisateurs.</p>`,
 profile:()=>`<h2>Profil</h2>${panel("Profil Créateur",`<div class="profile-banner"><h2>${esc(state.profileName)}</h2><b>Oméga Apocalypse Noir</b><p>Niveau : 9 999 999</p></div>`)}`,
 settings:()=>`<h2>Paramètres</h2>
  ${panel("Profil",`<label>Nom du profil</label><input id="profileName" value="${esc(state.profileName)}"><label>Fond personnel</label><input id="profileBg" type="color" value="${state.profileBackground}"><button onclick="saveProfile()">Enregistrer mon profil</button>`)}
  ${panel("Fond général de l’application",`<input id="appBg" type="color" value="${state.background}"><button onclick="saveBackground()">Appliquer</button>`)}
  ${panel("Données",`<p class="muted">Les données sont enregistrées localement dans ce navigateur.</p><button onclick="exportData()">Exporter mes données</button><button onclick="resetApp()">Réinitialiser la démo</button>`)}`
 };
 view.innerHTML=(pages[name]||pages.home)();
 refresh();
 if(name==="pokedex")filterPokemon();
}
const classicShop=[
 {name:"Commun",items:[["Cadre simple",100],["Badge AKUMA",150]]},
 {name:"Rare",items:[["Cadre rouge",300],["Effet de profil",400]]},
 {name:"Épique",items:[["Cadre animé",500],["Fond animé",800]]},
 {name:"Légendaire",items:[["Effet lumineux",1000],["Avatar spécial",1500]]},
 {name:"Master",items:[["Emblème spécial",2000],["Animation de profil",2500]]},
 {name:"AKUMA Storm",items:[["Aura Storm",3000],["Fond Tempête AKUMA",3500]]},
 {name:"Apocalypse Dead",items:[["Aura Apocalypse Dead",4000],["Cadre Apocalypse Dead",4500]]}
];
const animeCatalog=[
 ["Goku",5000],["Naruto",7500],["Luffy",10000],["Ichigo",12000],["Saitama",15000],["Zoro",20000],
 ["Vegeta",8000],["Gohan",9000],["Piccolo",6500],["Trunks",8500],["Sasuke",9000],["Sakura",5500],
 ["Kakashi",11000],["Itachi",14000],["Madara",18000],["Tanjiro",7000],["Nezuko",6500],["Zenitsu",6000],
 ["Inosuke",6000],["Gojo",16000],["Yuji Itadori",8000],["Megumi",8500],["Sukuna",19000],["Natsu",9000],
 ["Erza",8500],["Gray",7500],["Eren",13000],["Mikasa",10000],["Levi",15000],["Light Yagami",12000],
 ["L",11000],["Edward Elric",10000],["Alphonse Elric",7500],["Kirito",9000],["Asuna",8500],["Rimuru",17000],
 ["Anos",18000],["Meliodas",13000],["Ban",9500],["Escanor",16000],["Deku",8500],["Bakugo",9000],
 ["Todoroki",9500],["All Might",14000],["Asta",10000],["Yuno",9000],["Yami",12000],["Jotaro",14000],
 ["Dio",15000],["Gon",7500],["Killua",11000],["Hisoka",13000],["Mob",10000]
];
const pokemonSamples=[
 ["0001","Bulbizarre","Plante / Poison"],["0025","Pikachu","Électrik"],["0133","Évoli","Normal"],
 ["0150","Mewtwo","Psy"],["0445","Carchacrok","Dragon / Sol"],["0643","Reshiram","Dragon / Feu"],
 ["0644","Zekrom","Dragon / Électrik"],["0717","Yveltal","Ténèbres / Vol"],["0887","Éthernatos","Poison / Dragon"],
 ["0898","Sylveroy","Psy / Plante"],["1000","Gromago","Acier / Spectre"]
];
let activeShop="classic";
function showShop(which){["classic","violet","premium"].forEach(x=>{const el=document.querySelector("#"+x+"Shop");if(el)el.hidden=x!==which;});}
function openVioletSecret(){showShop("violet");}
function rollClassic(){const weights=[55,25,12,5,2,.8,.2];let r=Math.random()*100,i=0;for(;i<weights.length;i++){r-=weights[i];if(r<=0)break;}i=Math.min(i,6);const g=classicShop[i],it=g.items[Math.floor(Math.random()*g.items.length)],el=document.querySelector("#classicOffer");if(el)el.innerHTML=`<b>${g.name} : ${esc(it[0])}</b><p>${it[1]} Coins</p><button onclick="buy('coins',${it[1]},'${esc(it[0])}')">Acheter</button>`;}
function selectPremium(i){const it=animeCatalog[i],el=document.querySelector("#premiumStage");if(!el)return;const colors=["#65051b","#10245e","#4b176c","#07503f","#74400a","#181818"];el.style.setProperty("--premium-hue",colors[i%colors.length]);el.innerHTML=`<div><h2>${esc(it[0])}</h2><p>Ambiance premium animée</p></div>`;}
\nfunction filterPokemon(){
 const input=document.querySelector("#pokemonSearch"),target=document.querySelector("#pokemonResults");
 if(!input||!target)return;const q=input.value.toLowerCase();
 target.innerHTML=pokemonSamples.filter(p=>p.join(" ").toLowerCase().includes(q)).map(p=>`<div class="akuma-card"><b>#${p[0]} — ${p[1]}</b><p>${p[2]}</p></div>`).join("")||"<p>Aucun résultat.</p>";
}
function addMessage(){
 const author=document.querySelector("#messageAuthor").value.trim()||state.profileName;
 const text=document.querySelector("#messageText").value.trim();if(!text)return alert("Écris un message avant de publier.");
 state.messages.push({author,text,date:new Date().toLocaleString("fr-FR")});save();page("discussions");
}
function addProject(){
 const title=document.querySelector("#projectTitle").value.trim(),desc=document.querySelector("#projectDesc").value.trim();
 if(!title)return alert("Donne un nom au projet.");state.projects.push({title,desc});state.points+=25;save();page("projects");
}
function deleteProject(i){state.projects.splice(i,1);save();page("projects");}
function addMember(){
 const name=document.querySelector("#memberName").value.trim();if(!name)return alert("Nom requis.");
 state.members.push({name,rankIndex:0,rankLevel:1,role:"member",background:"#111111"});save();page("members");
}
function progressMember(i){
 const m=state.members[i];if(!m||m.rankIndex===8||m.rankIndex===LAST_RANK)return;
 if(m.rankLevel<3)m.rankLevel++;
 else {m.rankIndex++;m.rankLevel=1;}
 save();page("members");
}
function creatorPromote(i){
 if(!confirm("Le Créateur veut-il modifier manuellement ce grade ?"))return;
 const m=state.members[i];if(!m)return;
 m.rankIndex=Math.min(LAST_RANK,m.rankIndex+1);m.rankLevel=1;save();page("members");
}
function updateCreatorLevelOptions(){
 const rank=document.querySelector("#creatorRank"),level=document.querySelector("#creatorLevel");
 if(!rank||!level)return;
 const max=Number(rank.value)===LAST_RANK?10:3;
 level.innerHTML=Array.from({length:max},(_,i)=>`<option value="${i+1}">Niveau ${i+1}</option>`).join("");
}
function saveCreatorProfile(){
 const m=state.members[0],newName=document.querySelector("#creatorNewName").value.trim()||state.profileName;
 if(newName!==state.profileName){state.nameHistory.push(state.profileName);state.profileName=newName;m.name=newName;}
 m.rankIndex=Number(document.querySelector("#creatorRank").value);
 m.rankLevel=Number(document.querySelector("#creatorLevel").value);
 state.creatorRankIndex=m.rankIndex;state.creatorRankLevel=m.rankLevel;
 save();page("creator");
}
function restoreBaseName(){
 if(state.profileName!==state.creatorBaseName)state.nameHistory.push(state.profileName);
 state.profileName=state.creatorBaseName;state.members[0].name=state.profileName;save();page("creator");
}
function restoreOldName(i){
 const old=state.nameHistory[i];if(!old)return;
 state.nameHistory.push(state.profileName);state.profileName=old;state.members[0].name=old;save();page("creator");
}
function updateMemberLevelOptions(i){
 const rank=document.querySelector("#memberRank"+i),level=document.querySelector("#memberLevel"+i);
 if(!rank||!level)return;
 const max=Number(rank.value)===LAST_RANK?10:3;
 const current=Math.min(max,Number(level.value)||1);
 level.innerHTML=Array.from({length:max},(_,k)=>`<option value="${k+1}" ${current===k+1?"selected":""}>Niveau ${k+1}</option>`).join("");
}
function saveMemberRank(i){
 const m=state.members[i];if(!m)return;
 const idx=Number(document.querySelector("#memberRank"+i).value);
 const level=Number(document.querySelector("#memberLevel"+i).value);
 m.rankIndex=idx;m.rankLevel=Math.min(idx===LAST_RANK?10:3,Math.max(1,level));save();page("creator");
}
function addCustomRank(){
 const name=document.querySelector("#customRankName").value.trim();if(!name)return alert("Écris un nom de grade.");
 if(!Array.isArray(state.customRanks))state.customRanks=[];
 if(state.customRanks.some(x=>x.toLowerCase()===name.toLowerCase()))return alert("Ce grade existe déjà.");
 state.customRanks.push(name);save();page("creator");
}
function removeMember(i){if(i===0)return;state.members.splice(i,1);save();page("creator");}
function addCreature(){
 const name=document.querySelector("#creatureName").value.trim(),desc=document.querySelector("#creatureDesc").value.trim();
 if(!name)return alert("Nom requis.");state.creatures.push({name,desc});save();page("creatures");
}
function buy(currency,price,item){
 if(state[currency]<price)return alert("Solde insuffisant.");
 if(!confirm(`Acheter ${item} pour ${price} ${currency==="coins"?"Coins":"Points"} ?`))return;
 state[currency]-=price;state.purchases.push(item);save();page("shop");
}
function saveEmblem(){state.emblem=document.querySelector("#emblemText").value.trim()||"◈ CENTRAL AKUMA";save();page("emblem");}
function saveProfile(){
 const n=document.querySelector("#profileName").value.trim()||"Créateur";
 if(n!==state.profileName){state.nameHistory.push(state.profileName);state.profileName=n;state.members[0].name=n;}
 state.profileBackground=document.querySelector("#profileBg").value;save();page("settings");
}
function saveBackground(){state.background=document.querySelector("#appBg").value;document.body.style.background=state.background;save();page("settings");}
function addSanction(){
 const name=document.querySelector("#sanctionName").value.trim(),reason=document.querySelector("#sanctionReason").value.trim();
 if(!name||!reason)return alert("Indique un nom et un motif.");state.sanctions.push({name,reason});save();page("creator");
}
function exportData(){
 const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download="central-akuma-beta10.json";a.click();URL.revokeObjectURL(url);
}
function resetApp(){
 if(!confirm("Réinitialiser toutes les données locales de la démo ?"))return;
 localStorage.removeItem(STORAGE_KEY);state=structuredClone(DEFAULT_STATE);
 state.members=[{name:state.profileName,rankIndex:0,rankLevel:1,role:"creator"}];
 document.body.style.background=state.background;page("home");
}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
document.body.style.background=state.background;
page("home");
