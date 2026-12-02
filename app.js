const DEFAULT_STATE = {
  coins: 1000,
  points: 5000,
  projects: [],
  members: [{name:"Créateur", rank:"Oméga Apocalypse Noir", role:"creator", background:"#111111"}],
  creatures: [],
  messages: [],
  purchases: [],
  background: "#111111",
  profileName: "Créateur",
  profileBackground: "#111111",
  emblem: "◈ CENTRAL AKUMA",
  sanctions: []
};

const STORAGE_KEY = "centralAkumaBeta8";
let state;
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  state = saved ? {...DEFAULT_STATE, ...JSON.parse(saved)} : structuredClone(DEFAULT_STATE);
} catch {
  state = structuredClone(DEFAULT_STATE);
}

const view = document.querySelector("#view");
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  refresh();
}
function refresh() {
  document.querySelector("#coins").textContent = state.coins;
  document.querySelector("#points").textContent = state.points;
}
function panel(title, body) {
  return `<div class="panel"><h3>${title}</h3>${body}</div>`;
}
function page(name) {
  const pages = {
    home: () => `
      <h2>Accueil</h2>
      ${panel("Bienvenue dans CENTRAL AKUMA", `<p>Console personnelle de projets, membres, créatures et cosmétiques.</p><span class="tag">BÊTA 8</span>`)}
      <div class="card-grid">
        <div class="akuma-card"><b>Projets</b><p>${state.projects.length} projet(s)</p></div>
        <div class="akuma-card"><b>Membres</b><p>${state.members.length} membre(s) local(aux)</p></div>
        <div class="akuma-card"><b>Créatures</b><p>${state.creatures.length} créature(s)</p></div>
        <div class="akuma-card"><b>Discussions</b><p>${state.messages.length} message(s)</p></div>
      </div>
      ${panel("Profil actif", `<b>${escapeHTML(state.profileName)}</b><p>Grade : ${escapeHTML(state.members[0]?.rank || "Membre")}</p>`)}
    `,
    discussions: () => `
      <h2>Discussions</h2>
      ${panel("Nouvelle discussion", `<input id="messageAuthor" value="${escapeHTML(state.profileName)}" placeholder="Ton pseudo"><textarea id="messageText" placeholder="Écris un message..."></textarea><button onclick="addMessage()">Publier</button>`)}
      ${state.messages.length ? [...state.messages].reverse().map(m => `<div class="panel"><b>${escapeHTML(m.author)}</b><p>${escapeHTML(m.text)}</p><small class="muted">${escapeHTML(m.date)}</small></div>`).join("") : `<p class="muted">Aucun message pour le moment.</p>`}
      <p class="muted">Prototype local : les messages ne sont visibles que sur cet appareil et ce navigateur.</p>
    `,
    projects: () => `
      <h2>Projets</h2>
      ${panel("Créer un projet", `<input id="projectTitle" placeholder="Nom du projet"><textarea id="projectDesc" placeholder="Description"></textarea><button onclick="addProject()">Créer un projet (+25 Points)</button>`)}
      ${state.projects.map((p,i) => `<div class="panel"><b>${escapeHTML(p.title)}</b><p>${escapeHTML(p.desc)}</p><button onclick="deleteProject(${i})">Supprimer</button></div>`).join("") || `<p class="muted">Aucun projet créé.</p>`}
    `,
    members: () => `
      <h2>Membres</h2>
      ${panel("Ajouter un membre (démo)", `<input id="memberName" placeholder="Nom du membre"><input id="memberRank" placeholder="Grade"><button onclick="addMember()">Ajouter</button>`)}
      ${state.members.map((m,i) => `<div class="panel"><b>${escapeHTML(m.name)}</b> <span class="tag">${escapeHTML(m.rank)}</span><p class="muted">${m.role === "creator" ? "Créateur local" : "Membre local"}</p><input id="rank${i}" value="${escapeHTML(m.rank)}" aria-label="Grade"><button onclick="setRank(${i})">Modifier le grade</button></div>`).join("")}
      <p class="muted">Les membres de cette démo ne sont pas de vrais comptes connectés.</p>
    `,
    creatures: () => `
      <h2>Créatures</h2>
      ${panel("Créer une créature", `<input id="creatureName" placeholder="Nom de la créature"><textarea id="creatureDesc" placeholder="Description, pouvoirs, habitat..."></textarea><button onclick="addCreature()">Créer</button>`)}
      ${state.creatures.map(c => `<div class="panel"><b>${escapeHTML(c.name)}</b><p>${escapeHTML(c.desc)}</p></div>`).join("") || `<p class="muted">Aucune créature créée.</p>`}
    `,
    pokedex: () => `
      <h2>Pokédex</h2>
      ${panel("Recherche Pokédex", `<input id="pokemonSearch" placeholder="Recherche un Pokémon par nom ou numéro..." oninput="filterPokemon()">`)}
      <div id="pokemonResults" class="card-grid"></div>
      <p class="muted">Catalogue de démonstration : cette version contient quelques entrées d'exemple, pas encore le Pokédex complet.</p>
    `,
    emblem: () => `
      <h2>Emblème</h2>
      ${panel("Emblème CENTRAL AKUMA", `<div style="font-size:28px;color:#ef233c;text-align:center;padding:24px">${escapeHTML(state.emblem)}</div><input id="emblemText" value="${escapeHTML(state.emblem)}" placeholder="Nom de l'emblème"><button onclick="saveEmblem()">Modifier l'emblème</button>`)}
      <p class="muted">Tu pourras ajouter tes images d'emblèmes dans une prochaine version.</p>
    `,
    shop: () => `
      <h2>Boutique</h2>
      ${panel("AKUMA Coins", `<p>Solde : <b>${state.coins} Coins</b></p>${[
        ["Cadre animé",500],["Fond animé",800],["Effet lumineux",1000],["Avatar spécial",1500],["Emblème spécial",2000],["Animation de profil",2500]
      ].map(([n,v]) => `<button onclick="buy('coins',${v},'${n}')">${n} — ${v} Coins</button>`).join("")}`)}
      ${panel("◈ Apocalypse Noir — AKUMA Points", `<p>Solde : <b>${state.points} Points</b></p><p>Cosmétiques de prestige. Les noms ci-dessous sont des articles de démonstration, pas des images officielles.</p><div class="card-grid">${animeCatalog.map(([n,v]) => `<div class="akuma-card"><b>${escapeHTML(n)}</b><p>${v.toLocaleString("fr-FR")} Points</p><button onclick="buy('points',${v},'Skin ${escapeHTML(n)}')">Acheter</button></div>`).join("")}</div>`)}
      ${state.purchases.length ? panel("Mes achats", state.purchases.map(p => `<p>${escapeHTML(p)}</p>`).join("")) : ""}
    `,
    creator: () => `
      <h2>Espace Créateur</h2>
      ${panel("Console de gestion (prototype)", `<p><b>Grade :</b> Oméga Apocalypse Noir</p><p><b>Profil :</b> ${escapeHTML(state.profileName)}</p><p><b>Membres locaux :</b> ${state.members.length}</p><p><b>Projets :</b> ${state.projects.length}</p><p><b>Sanctions enregistrées :</b> ${state.sanctions.length}</p>`)}
      ${panel("Gestion des membres", state.members.map((m,i) => `<div class="row"><span>${escapeHTML(m.name)} — ${escapeHTML(m.rank)}</span><button onclick="removeMember(${i})" ${m.role==="creator"?"disabled":""}>Retirer</button></div>`).join(""))}
      ${panel("Gestion des sanctions (démo)", `<input id="sanctionName" placeholder="Nom du membre concerné"><input id="sanctionReason" placeholder="Motif"><button onclick="addSanction()">Enregistrer une sanction</button>${state.sanctions.map(s=>`<p>${escapeHTML(s.name)} — ${escapeHTML(s.reason)}</p>`).join("")}`)}
      <p class="muted">Attention : les outils de gestion sont uniquement locaux. Il n'y a pas encore de comptes sécurisés, de bannissement réel ni de synchronisation entre utilisateurs.</p>
    `,
    settings: () => `
      <h2>Paramètres</h2>
      ${panel("Profil", `<label>Nom du profil</label><input id="profileName" value="${escapeHTML(state.profileName)}"><label>Fond personnel</label><input id="profileBg" type="color" value="${state.profileBackground}"><button onclick="saveProfile()">Enregistrer mon profil</button>`)}
      ${panel("Fond général de l'application", `<input id="appBg" type="color" value="${state.background}"><button onclick="saveBackground()">Appliquer</button>`)}
      ${panel("Données", `<p class="muted">Les données sont enregistrées localement dans ce navigateur.</p><button onclick="exportData()">Exporter mes données</button><button onclick="resetApp()">Réinitialiser la démo</button>`)}
    `
  };
  view.innerHTML = (pages[name] || pages.home)();
  refresh();
  if (name === "pokedex") filterPokemon();
}
const animeCatalog = [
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
const pokemonSamples = [
  ["0001","Bulbizarre","Plante / Poison"],["0025","Pikachu","Électrik"],["0133","Évoli","Normal"],
  ["0150","Mewtwo","Psy"],["0445","Carchacrok","Dragon / Sol"],["0643","Reshiram","Dragon / Feu"],
  ["0644","Zekrom","Dragon / Électrik"],["0717","Yveltal","Ténèbres / Vol"],["0887","Éthernatos","Poison / Dragon"],
  ["0898","Sylveroy","Psy / Plante"],["1000","Gromago","Acier / Spectre"]
];
function filterPokemon() {
  const input = document.querySelector("#pokemonSearch");
  const target = document.querySelector("#pokemonResults");
  if (!input || !target) return;
  const q = input.value.toLowerCase();
  target.innerHTML = pokemonSamples.filter(p => p.join(" ").toLowerCase().includes(q))
    .map(p => `<div class="akuma-card"><b>#${p[0]} — ${p[1]}</b><p>${p[2]}</p></div>`).join("") || `<p>Aucun résultat.</p>`;
}
function addMessage() {
  const author = document.querySelector("#messageAuthor").value.trim() || state.profileName;
  const text = document.querySelector("#messageText").value.trim();
  if (!text) return alert("Écris un message avant de publier.");
  state.messages.push({author, text, date:new Date().toLocaleString("fr-FR")});
  save(); page("discussions");
}
function addProject() {
  const title = document.querySelector("#projectTitle").value.trim();
  const desc = document.querySelector("#projectDesc").value.trim();
  if (!title) return alert("Donne un nom au projet.");
  state.projects.push({title,desc}); state.points += 25; save(); page("projects");
}
function deleteProject(i) { state.projects.splice(i,1); save(); page("projects"); }
function addMember() {
  const name = document.querySelector("#memberName").value.trim();
  const rank = document.querySelector("#memberRank").value.trim() || "Membre";
  if (!name) return alert("Nom requis.");
  state.members.push({name,rank,role:"member",background:"#111111"}); save(); page("members");
}
function setRank(i) {
  state.members[i].rank = document.querySelector("#rank"+i).value;
  save(); page("members");
}
function removeMember(i) {
  if (i===0) return;
  state.members.splice(i,1); save(); page("creator");
}
function addCreature() {
  const name = document.querySelector("#creatureName").value.trim();
  const desc = document.querySelector("#creatureDesc").value.trim();
  if (!name) return alert("Nom requis.");
  state.creatures.push({name,desc}); save(); page("creatures");
}
function buy(currency, price, item) {
  if (state[currency] < price) return alert("Solde insuffisant.");
  if (!confirm(`Acheter ${item} pour ${price} ${currency==="coins"?"Coins":"Points"} ?`)) return;
  state[currency] -= price;
  state.purchases.push(item);
  save(); page("shop");
}
function saveEmblem() {
  state.emblem = document.querySelector("#emblemText").value.trim() || "◈ CENTRAL AKUMA";
  save(); page("emblem");
}
function saveProfile() {
  state.profileName = document.querySelector("#profileName").value.trim() || "Créateur";
  state.profileBackground = document.querySelector("#profileBg").value;
  document.body.style.background = state.profileBackground;
  save(); page("settings");
}
function saveBackground() {
  state.background = document.querySelector("#appBg").value;
  document.body.style.background = state.background;
  save(); page("settings");
}
function addSanction() {
  const name = document.querySelector("#sanctionName").value.trim();
  const reason = document.querySelector("#sanctionReason").value.trim();
  if (!name || !reason) return alert("Indique un nom et un motif.");
  state.sanctions.push({name,reason}); save(); page("creator");
}
function exportData() {
  const blob = new Blob([JSON.stringify(state,null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="central-akuma-beta8.json"; a.click();
  URL.revokeObjectURL(url);
}
function resetApp() {
  if (!confirm("Réinitialiser toutes les données locales de la démo ?")) return;
  localStorage.removeItem(STORAGE_KEY); state=structuredClone(DEFAULT_STATE);
  document.body.style.background=state.background; page("home");
}
document.querySelectorAll("nav button").forEach(button => {
  button.addEventListener("click", () => page(button.dataset.page));
});
document.body.style.background = state.background;
page("home");
