// ===== À MODIFIER : numéro WhatsApp du propriétaire (indicatif sans le +) =====
var NUMERO_WHATSAPP = "23500000000";

// ===== GALERIE : une ligne par coiffure =====
// Pour ajouter une coiffure : mets la photo dans images/coupes/ puis ajoute une ligne ici.
// Pour en retirer une : supprime sa ligne. La galerie s'adapte toute seule.
var coupes = [
  { nom: "Chignon couronne",       img: "images/coupes/chignon-couronne.jpg" },
  { nom: "Coiffure de mariée",     img: "images/coupes/mariee-afro.jpg" },
  { nom: "Tresses et chignon",     img: "images/coupes/tresses-chignon.jpg" },
  { nom: "Chignon sculpté",        img: "images/coupes/chignon-sculpte.jpg" },
  { nom: "Chignon torsadé",        img: "images/coupes/chignon-torsade.jpg" },
  { nom: "Coiffure de gala",       img: "images/coupes/gala.jpg" },
  { nom: "Torsades couronne",      img: "images/coupes/torsades-couronne.jpg" },
  { nom: "Bun bouclé",             img: "images/coupes/bun-boucle.jpg" }
];

var $ = function (id) { return document.getElementById(id); };
var galerie = $("galerie"), erreur = $("erreur"), choix = $("choix");
var coupeChoisie = null;

// Apparition douce au défilement
var obs = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); } });
}, { threshold: 0.12 }) : null;
function surveiller(el) { if (obs) obs.observe(el); else el.classList.add("vu"); }
document.querySelectorAll(".rev").forEach(surveiller);

function choisir(c, carte) {
  coupeChoisie = c;
  document.querySelectorAll(".carte").forEach(function (el) {
    el.classList.remove("on"); el.setAttribute("aria-pressed", "false");
  });
  carte.classList.add("on"); carte.setAttribute("aria-pressed", "true");
  $("vide").hidden = true;
  $("apercuImg").src = c.img; $("apercuImg").alt = c.nom; $("apercuImg").hidden = false;
  $("apercuNom").textContent = c.nom; $("apercuNom").hidden = false;
  $("choixImg").src = c.img; $("choixNom").textContent = c.nom;
  choix.classList.add("ouvert");
  erreur.textContent = "";
}

// Une coiffure dont la photo est introuvable disparaît : jamais de bloc vide
coupes.forEach(function (c, i) {
  var carte = document.createElement("button");
  carte.type = "button"; carte.className = "carte"; carte.setAttribute("aria-pressed", "false");
  var img = document.createElement("img");
  img.alt = c.nom; img.loading = "lazy";
  img.onerror = function () { carte.remove(); };
  img.src = c.img;
  var nom = document.createElement("span");
  nom.textContent = c.nom;
  carte.appendChild(img); carte.appendChild(nom);
  carte.style.transitionDelay = (i % 4) * 90 + "ms";
  carte.addEventListener("click", function () { choisir(c, carte); });
  galerie.appendChild(carte);
  surveiller(carte);
});

// Défilement : le film s'assombrit et zoome, l'accroche s'efface
var film = $("film"), voile = $("voile"), heroIn = $("heroIn"), nav = $("nav"), attente = false;
function defiler() {
  attente = false;
  var y = window.scrollY, h = window.innerHeight, p = Math.min(y / h, 1);
  voile.style.opacity = 0.68 + 0.27 * p;
  film.style.transform = "scale(" + (1 + p * 0.1) + ")";
  heroIn.style.opacity = Math.max(1 - p * 1.3, 0);
  heroIn.style.transform = "translateY(" + y * 0.25 + "px)";
  nav.classList.toggle("fond", y > 40);
}
window.addEventListener("scroll", function () {
  if (!attente) { attente = true; requestAnimationFrame(defiler); }
}, { passive: true });
defiler();

// La barre de choix se cache quand on est dans la zone de réservation
var resa = $("reservation");
if (obs) {
  new IntersectionObserver(function (es) {
    if (coupeChoisie) choix.classList.toggle("ouvert", !es[0].isIntersecting);
  }).observe(resa);
}

// Date : pas de jour passé
var d = new Date();
$("date").min = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

function afficher(msg) { erreur.textContent = msg; }

$("form").addEventListener("submit", function (e) {
  e.preventDefault();
  var nom = $("nom").value.trim(), tel = $("tel").value.trim();
  var date = $("date").value, heure = $("heure").value, note = $("note").value.trim();

  if (!coupeChoisie) { afficher("Choisissez d’abord une coiffure dans la galerie."); return; }
  if (!nom) { afficher("Entrez votre nom."); return; }
  if (!tel) { afficher("Entrez votre numéro de téléphone."); return; }
  if (!date) { afficher("Choisissez le jour du rendez-vous."); return; }
  if (!heure) { afficher("Choisissez l’heure du rendez-vous."); return; }

  var p = date.split("-");
  var message = "Bonjour Sousou Tchad Makeup, je voudrais prendre rendez-vous.\n\n" +
    "Coiffure : " + coupeChoisie.nom + "\n" +
    "Nom : " + nom + "\n" +
    "Téléphone : " + tel + "\n" +
    "Jour : " + p[2] + "/" + p[1] + "/" + p[0] + "\n" +
    "Heure : " + heure +
    (note ? "\nPrécisions : " + note : "");

  afficher("");
  window.open("https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(message), "_blank");
});
