/* =============================================
   CYBERDETECT — app.js
   Anomaly Detection Platform
   Professional Enterprise UI
   ============================================= */

'use strict';

/* =================== GLOBAL STATE =================== */
const DB = {
  utilisateurs: [],
  connexions:   [],
  regles:       [],
  anomalies:    [],
  analystes:    []
};

class Store {
  static KEYS = ['utilisateurs','connexions','regles','anomalies','analystes'];
  static clean(v) { return typeof v === 'string' ? v.replace(/</g,'‹').replace(/"/g,'”') : v; }
  static load(defaults) {
    this.KEYS.forEach(k => {
      const raw = localStorage.getItem('cyberdetect_' + k);
      DB[k] = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(defaults[k]));
    });
  }
  static save() {
    this.KEYS.forEach(k => {
      DB[k].forEach(o => Object.keys(o).forEach(p => o[p] = this.clean(o[p])));
      localStorage.setItem('cyberdetect_' + k, JSON.stringify(DB[k]));
    });
  }
}

/* =================== CONSTANTS =================== */
const PAYS_RISQUE  = ['RU', 'CN', 'KP', 'IR', 'BY', 'SY', 'AF'];
const UA_SUSPECTS  = ['curl', 'wget', 'python', 'requests', 'httpx', 'go-http'];

const PAYS_NOMS = {
  FR: 'France', US: 'USA', CN: 'Chine', RU: 'Russie',
  DE: 'Allemagne', GB: 'Royaume-Uni', KP: 'Corée du Nord',
  IR: 'Iran', BY: 'Biélorussie', SY: 'Syrie',
  JP: 'Japon', BR: 'Brésil', IN: 'Inde', AF: 'Afghanistan'
};

/* =================== AI SCORING ENGINE =================== */
const ScoreEngine = {

  computeScore(connexion, utilisateur) {
    const reglesActives = DB.regles.filter(r => r.active);
    let score = 0;
    const declenchees = [];

    const heure    = new Date(connexion.timestamp).getHours();
    const pays     = (connexion.pays || '').toUpperCase();
    const ua       = (connexion.user_agent || '').toLowerCase();
    const nbEchecs = Number(connexion.nb_echecs) || 0;

    for (const regle of reglesActives) {
      let poids    = Number(regle.poids) || 0;
      let triggered = false;

      switch (regle.id) {
        case 'R001':
          if (utilisateur) {
            const debut = Number(utilisateur.heure_habituelle_debut);
            const fin   = Number(utilisateur.heure_habituelle_fin);
            if (heure < debut || heure > fin) triggered = true;
          } else {
            if (heure < 6 || heure > 22) triggered = true;
          }
          break;
        case 'R002':
          if (PAYS_RISQUE.includes(pays)) triggered = true;
          break;
        case 'R003':
          if (nbEchecs > 5) {
            triggered = true;
            poids = Math.round(poids * Math.min(nbEchecs / 10, 1.5));
          }
          break;
        case 'R004': {
          const autres = DB.connexions.filter(c =>
            c.utilisateur_id === connexion.utilisateur_id &&
            c.id !== connexion.id &&
            c.pays !== connexion.pays
          );
          if (autres.length > 0) {
            const t0 = new Date(connexion.timestamp).getTime();
            const proche = autres.some(c =>
              Math.abs(new Date(c.timestamp).getTime() - t0) < 2 * 3600 * 1000
            );
            if (proche) triggered = true;
          }
          break;
        }
        case 'R005':
          if (UA_SUSPECTS.some(s => ua.includes(s))) triggered = true;
          break;
        case 'R006':
          if (Number(connexion.duree_session) < 5 && connexion.succes === true) triggered = true;
          break;
        default:
          if (regle.type === 'horaire' && (heure < 6 || heure > 22)) triggered = true;
          if (regle.type === 'géolocalisation' && PAYS_RISQUE.includes(pays)) triggered = true;
          break;
      }

      if (triggered) {
        score += poids;
        declenchees.push(regle.id);
      }
    }

    return {
      score: Math.min(Math.round(score), 100),
      regles_declenchees: declenchees
    };
  },

  runAll() {
    let nouvelles = 0, mises_a_jour = 0;

    DB.connexions.forEach(connexion => {
      const utilisateur = DB.utilisateurs.find(u => u.id === connexion.utilisateur_id);
      const { score, regles_declenchees } = ScoreEngine.computeScore(connexion, utilisateur);

      if (score >= 20) {
        const existing = DB.anomalies.find(a => a.connexion_id === connexion.id);
        if (existing) {
          existing.score = score;
          existing.regles_declenchees = regles_declenchees;
          mises_a_jour++;
        } else {
          DB.anomalies.push({
            id: generateId('A'),
            connexion_id: connexion.id,
            utilisateur_id: connexion.utilisateur_id,
            regles_declenchees,
            score,
            statut: 'ouverte',
            analyste_id: null,
            date_detection: new Date().toISOString(),
            commentaire: ''
          });
          nouvelles++;
        }
      }
    });

    App.refreshAllViews();
    showToast(`Scoring IA terminé — ${nouvelles} nouvelles anomalies, ${mises_a_jour} mises à jour`, 'success');
    return { nouvelles, mises_a_jour };
  },

  getScore(connexion) {
    const u = DB.utilisateurs.find(u => u.id === connexion.utilisateur_id);
    return ScoreEngine.computeScore(connexion, u).score;
  }
};

/* =================== HELPERS =================== */

function generateId(prefix) {
  const entity = { C: 'connexions', U: 'utilisateurs', R: 'regles', A: 'anomalies', AN: 'analystes' }[prefix] || '';
  const existing = DB[entity] || [];
  const nums = existing.map(e => parseInt(e.id.replace(prefix, ''), 10)).filter(n => !isNaN(n));
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR') + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function scoreColor(s) {
  if (s >= 80) return '#ef4444';
  if (s >= 50) return '#f97316';
  if (s >= 20) return '#eab308';
  return '#22c55e';
}

function scoreBadge(s) {
  if (s >= 80) return `<span class="badge b-red">${s}/100</span>`;
  if (s >= 50) return `<span class="badge b-orange">${s}/100</span>`;
  if (s >= 20) return `<span class="badge b-yellow">${s}/100</span>`;
  return `<span class="badge b-green">${s}/100</span>`;
}

function statutBadge(s) {
  const map = {
    ouverte:  '<span class="badge b-red">Ouverte</span>',
    en_cours: '<span class="badge b-orange">En cours</span>',
    fermée:   '<span class="badge b-green">Fermée</span>',
    actif:    '<span class="badge b-green">Actif</span>',
    suspendu: '<span class="badge b-red">Suspendu</span>',
  };
  return map[s] || `<span class="badge b-gray">${s}</span>`;
}

function paysBadge(code) {
  const nom = PAYS_NOMS[code] || code;
  const dangereux = PAYS_RISQUE.includes((code || '').toUpperCase());
  return dangereux
    ? `<span class="badge b-red" title="Pays à risque">${nom}</span>`
    : `<span class="badge b-blue">${nom}</span>`;
}

function getNomUtilisateur(id) {
  const u = DB.utilisateurs.find(u => u.id === id);
  return u ? u.nom : (id || '—');
}

function getNomAnalyste(id) {
  const a = DB.analystes.find(a => a.id === id);
  return a ? a.nom : '—';
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

const SVG_ICONS = {
  success: `<svg viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  error:   `<svg viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  warning: `<svg viewBox="0 0 24 24" fill="none" stroke="#fb923c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info:    `<svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
};

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `${SVG_ICONS[type] || SVG_ICONS.info}<span>${Store.clean(msg)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function confirmDelete(label, callback) {
  document.getElementById('delete-target-name').textContent = label;
  document.getElementById('btn-confirm-delete').onclick = () => {
    callback();
    closeModal('modal-delete');
  };
  openModal('modal-delete');
}

/* =================== DEMO DATA =================== */
const DEMO_DATA = {
  "utilisateurs": [
    { "id": "U001", "nom": "Alice Martin",  "email": "alice.martin@corp.fr",  "departement": "Finance",    "pays_habituel": "FR", "heure_habituelle_debut": 8, "heure_habituelle_fin": 18, "statut": "actif" },
    { "id": "U002", "nom": "Bob Dupont",    "email": "bob.dupont@corp.fr",    "departement": "IT",         "pays_habituel": "FR", "heure_habituelle_debut": 7, "heure_habituelle_fin": 20, "statut": "actif" },
    { "id": "U003", "nom": "Clara Lefevre", "email": "clara.lefevre@corp.fr", "departement": "RH",         "pays_habituel": "FR", "heure_habituelle_debut": 9, "heure_habituelle_fin": 17, "statut": "actif" },
    { "id": "U004", "nom": "David Morel",   "email": "david.morel@corp.fr",   "departement": "Commercial", "pays_habituel": "FR", "heure_habituelle_debut": 8, "heure_habituelle_fin": 19, "statut": "suspendu" },
    { "id": "U005", "nom": "Eve Bernard",   "email": "eve.bernard@corp.fr",   "departement": "Direction",  "pays_habituel": "FR", "heure_habituelle_debut": 7, "heure_habituelle_fin": 22, "statut": "actif" },
    { "id": "U006", "nom": "Frank Chen",    "email": "frank.chen@corp.fr",    "departement": "IT",         "pays_habituel": "CN", "heure_habituelle_debut": 6, "heure_habituelle_fin": 15, "statut": "actif" },
    { "id": "U007", "nom": "Grace Kim",     "email": "grace.kim@corp.fr",     "departement": "Finance",    "pays_habituel": "FR", "heure_habituelle_debut": 9, "heure_habituelle_fin": 18, "statut": "actif" }
  ],
  "connexions": [
    { "id": "C001", "utilisateur_id": "U001", "timestamp": "2024-01-15T02:34:00", "pays": "RU", "ip": "185.220.101.45", "user_agent": "Mozilla/5.0",      "nb_echecs": 7,  "succes": true,  "duree_session": 45 },
    { "id": "C002", "utilisateur_id": "U002", "timestamp": "2024-01-15T09:12:00", "pays": "FR", "ip": "192.168.1.10",  "user_agent": "Chrome/120",        "nb_echecs": 0,  "succes": true,  "duree_session": 240 },
    { "id": "C003", "utilisateur_id": "U003", "timestamp": "2024-01-15T03:15:00", "pays": "CN", "ip": "103.21.244.0",  "user_agent": "Python-requests",   "nb_echecs": 12, "succes": false, "duree_session": 0 },
    { "id": "C004", "utilisateur_id": "U004", "timestamp": "2024-01-15T14:30:00", "pays": "FR", "ip": "192.168.1.55",  "user_agent": "Firefox/121",       "nb_echecs": 1,  "succes": true,  "duree_session": 120 },
    { "id": "C005", "utilisateur_id": "U005", "timestamp": "2024-01-15T22:50:00", "pays": "US", "ip": "74.125.224.72", "user_agent": "Safari/17",         "nb_echecs": 3,  "succes": true,  "duree_session": 30 },
    { "id": "C006", "utilisateur_id": "U001", "timestamp": "2024-01-15T10:00:00", "pays": "FR", "ip": "192.168.1.10",  "user_agent": "Chrome/120",        "nb_echecs": 0,  "succes": true,  "duree_session": 300 },
    { "id": "C007", "utilisateur_id": "U006", "timestamp": "2024-01-15T01:22:00", "pays": "CN", "ip": "1.180.0.5",    "user_agent": "curl/7.88",         "nb_echecs": 15, "succes": true,  "duree_session": 10 },
    { "id": "C008", "utilisateur_id": "U007", "timestamp": "2024-01-15T04:05:00", "pays": "IR", "ip": "5.144.130.10", "user_agent": "Mozilla/5.0",       "nb_echecs": 5,  "succes": false, "duree_session": 0 },
    { "id": "C009", "utilisateur_id": "U002", "timestamp": "2024-01-15T16:45:00", "pays": "FR", "ip": "192.168.1.11", "user_agent": "Edge/120",          "nb_echecs": 0,  "succes": true,  "duree_session": 180 },
    { "id": "C010", "utilisateur_id": "U003", "timestamp": "2024-01-15T11:30:00", "pays": "FR", "ip": "192.168.1.22", "user_agent": "Chrome/120",        "nb_echecs": 0,  "succes": true,  "duree_session": 200 },
    { "id": "C011", "utilisateur_id": "U005", "timestamp": "2024-01-16T03:10:00", "pays": "KP", "ip": "175.45.176.0", "user_agent": "wget/1.21",         "nb_echecs": 20, "succes": false, "duree_session": 0 },
    { "id": "C012", "utilisateur_id": "U004", "timestamp": "2024-01-16T08:00:00", "pays": "FR", "ip": "192.168.1.55", "user_agent": "Firefox/121",       "nb_echecs": 0,  "succes": true,  "duree_session": 400 }
  ],
  "regles": [
    { "id": "R001", "nom": "Connexion hors plage horaire",  "description": "Connexion hors de la plage habituelle de l'utilisateur",   "poids": 30, "active": true,  "type": "horaire" },
    { "id": "R002", "nom": "Pays à risque élevé",           "description": "Connexion depuis RU, CN, KP, IR, BY, SY",                  "poids": 35, "active": true,  "type": "géolocalisation" },
    { "id": "R003", "nom": "Brute force (> 5 échecs)",      "description": "Plus de 5 tentatives d'authentification échouées",          "poids": 25, "active": true,  "type": "comportement" },
    { "id": "R004", "nom": "Impossible travel",             "description": "Deux connexions depuis pays différents en moins de 2h",     "poids": 40, "active": true,  "type": "géolocalisation" },
    { "id": "R005", "nom": "User agent suspect",            "description": "User agent non-navigateur (curl, wget, Python…)",           "poids": 15, "active": true,  "type": "comportement" },
    { "id": "R006", "nom": "Session très courte (< 5 min)", "description": "Accès et déconnexion quasi-immédiate après succès",         "poids": 10, "active": false, "type": "comportement" }
  ],
  "anomalies": [
    { "id": "A001", "connexion_id": "C001", "utilisateur_id": "U001", "regles_declenchees": ["R001","R002","R003"], "score": 90,  "statut": "ouverte",  "analyste_id": "AN001", "date_detection": "2024-01-15T02:35:00", "commentaire": "Brute force depuis Russie en pleine nuit" },
    { "id": "A002", "connexion_id": "C003", "utilisateur_id": "U003", "regles_declenchees": ["R001","R002","R003"], "score": 95,  "statut": "en_cours", "analyste_id": "AN002", "date_detection": "2024-01-15T03:16:00", "commentaire": "Tentatives massives depuis Chine" },
    { "id": "A003", "connexion_id": "C007", "utilisateur_id": "U006", "regles_declenchees": ["R001","R005"],        "score": 65,  "statut": "fermée",   "analyste_id": "AN001", "date_detection": "2024-01-15T01:23:00", "commentaire": "curl depuis Chine - accès légitime dev confirmé" },
    { "id": "A004", "connexion_id": "C008", "utilisateur_id": "U007", "regles_declenchees": ["R001","R002","R003"], "score": 88,  "statut": "ouverte",  "analyste_id": null,    "date_detection": "2024-01-15T04:06:00", "commentaire": "" },
    { "id": "A005", "connexion_id": "C011", "utilisateur_id": "U005", "regles_declenchees": ["R001","R002","R003"], "score": 100, "statut": "ouverte",  "analyste_id": "AN002", "date_detection": "2024-01-16T03:11:00", "commentaire": "Corée du Nord - critique" }
  ],
  "analystes": [
    { "id": "AN001", "nom": "Nadia Rousseau", "email": "n.rousseau@soc.corp.fr", "niveau": "senior",   "specialite": "Threat Hunting",    "anomalies_traitees": 142, "actif": true },
    { "id": "AN002", "nom": "Karim Bouali",   "email": "k.bouali@soc.corp.fr",   "niveau": "confirmé", "specialite": "SIEM / UEBA",        "anomalies_traitees": 89,  "actif": true },
    { "id": "AN003", "nom": "Lucie Vidal",    "email": "l.vidal@soc.corp.fr",    "niveau": "junior",   "specialite": "Réponse à incident", "anomalies_traitees": 23,  "actif": true }
  ]
};

/* =================== APP CORE =================== */
const App = {

  currentPage: 'dashboard',

  init() {
    App.loadData();
    if (!document.querySelector('.app-layout')) return; // page de connexion
    const session = JSON.parse(localStorage.getItem('cyberdetect_last_login'));
    if (!session?.succes) { location.href = 'login.html'; return; }
    /* Restore sidebar collapsed state */
    if (localStorage.getItem('cd_sidebar') === '1') {
      document.body.classList.add('sidebar-collapsed');
      const btn = document.getElementById('sidebar-toggle');
      if (btn) btn.title = 'Déployer le menu';
    }
    App.renderSessionBanner();
    App.startClock();
    App.initNav();
    App.refreshAllViews();
  },

  loadData() { Store.load(DEMO_DATA); },

  renderSessionBanner() {
    const session = localStorage.getItem('cyberdetect_last_login');
    if (!session) return;
    const s = JSON.parse(session);
    const topbar = document.querySelector('.topbar-right');
    if (!topbar) return;

    const u = DB.utilisateurs.find(u => u.id === s.userId);
    const name = u ? u.nom : (s.userId === 'ADMIN' ? 'Admin SOC' : s.email);

    const el = document.createElement('div');
    el.style.cssText = `
      display:flex;align-items:center;gap:8px;
      font-size:11px;color:var(--text-muted);
      background:var(--bg-card);border:1px solid var(--border-subtle);
      padding:4px 10px 4px 8px;border-radius:6px;
    `;
    el.innerHTML = `
      <div style="width:22px;height:22px;border-radius:50%;background:var(--blue-600);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;color:#fff;flex-shrink:0">
        ${name.charAt(0).toUpperCase()}
      </div>
      <span>${name}</span>
      <span style="color:var(--border-default)">|</span>
      <button onclick="Auth.logout()" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:11px;font-family:var(--font-sans);padding:0;transition:color 0.15s" onmouseover="this.style.color='var(--red-400)'" onmouseout="this.style.color='var(--text-muted)'">
        Déconnexion
      </button>
    `;
    topbar.prepend(el);
  },

  startClock() {
    const el = document.getElementById('live-clock');
    const tick = () => { el.textContent = new Date().toLocaleTimeString('fr-FR'); };
    tick();
    setInterval(tick, 1000);
  },

  initNav() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', () => App.navigateTo(item.dataset.page));
    });
  },

  navigateTo(page) {
    App.currentPage = page;
    document.querySelectorAll('.page-view').forEach(v => v.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });
    const titles = {
      dashboard:    'Dashboard',
      connexions:   'Connexions',
      utilisateurs: 'Utilisateurs',
      regles:       'Règles de détection',
      anomalies:    'Anomalies',
      analystes:    'Analystes SOC'
    };
    document.getElementById('topbar-title').textContent = titles[page] || page;
  },

  refreshData() {
    App.loadData();
    App.refreshAllViews();
    showToast('Données actualisées', 'info');
  },

  toggleSidebar() {
    const collapsed = document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem('cd_sidebar', collapsed ? '1' : '0');
    const btn = document.getElementById('sidebar-toggle');
    if (btn) btn.title = collapsed ? 'Déployer le menu' : 'Réduire le menu';
  },

  refreshAllViews() {
    Store.save();
    Dashboard.render();
    Connexions.render();
    Utilisateurs.render();
    Regles.render();
    Anomalies.render();
    Analystes.render();
    App.updateBadges();
    App.populateSelects();
  },

  updateBadges() {
    const suspectCount  = DB.connexions.filter(c => ScoreEngine.getScore(c) >= 50).length;
    const ouvertesCount = DB.anomalies.filter(a => a.statut === 'ouverte').length;
    const bc = document.getElementById('badge-connexions');
    const ba = document.getElementById('badge-anomalies');
    if (bc) bc.textContent = suspectCount;
    if (ba) ba.textContent = ouvertesCount;
  },

  runScoring() {
    ScoreEngine.runAll();
    App.updateBadges();
    App.navigateTo('anomalies');
  },

  populateSelects() {
    const sel = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

    sel('connexion-utilisateur',
      DB.utilisateurs.map(u => `<option value="${u.id}">${u.nom} (${u.id})</option>`).join('')
    );
    sel('anomalie-connexion',
      DB.connexions.map(c => `<option value="${c.id}">${c.id} — ${getNomUtilisateur(c.utilisateur_id)} — ${c.pays}</option>`).join('')
    );
    sel('anomalie-utilisateur',
      DB.utilisateurs.map(u => `<option value="${u.id}">${u.nom}</option>`).join('')
    );
    sel('anomalie-analyste',
      `<option value="">— Aucun —</option>` +
      DB.analystes.map(a => `<option value="${a.id}">${a.nom}</option>`).join('')
    );

    // Filtre pays connexions
    const selFPays = document.getElementById('filter-connexions-pays');
    if (selFPays) {
      const pays = [...new Set(DB.connexions.map(c => c.pays))].sort();
      const cur  = selFPays.value;
      selFPays.innerHTML = `<option value="">Tous les pays</option>` +
        pays.map(p => `<option value="${p}" ${p === cur ? 'selected' : ''}>${PAYS_NOMS[p] || p}</option>`).join('');
    }
    // Filtre département utilisateurs
    const selFDept = document.getElementById('filter-utilisateurs-dept');
    if (selFDept) {
      const depts = [...new Set(DB.utilisateurs.map(u => u.departement))].sort();
      const cur   = selFDept.value;
      selFDept.innerHTML = `<option value="">Tous les départements</option>` +
        depts.map(d => `<option value="${d}" ${d === cur ? 'selected' : ''}>${d}</option>`).join('');
    }
  }
};

/* =================== DASHBOARD =================== */
const Dashboard = {
  render() {
    Dashboard.renderKPIs();
    Dashboard.renderChartHeures();
    Dashboard.renderChartPays();
    Dashboard.renderAnomaliesTable();
    Dashboard.renderTopUsers();
    Dashboard.renderSuspectTable();
  },

  renderKPIs() {
    const grid = document.getElementById('kpi-grid');
    if (!grid) return;

    const totalConnexions  = DB.connexions.length;
    const totalSuspectes   = DB.connexions.filter(c => ScoreEngine.getScore(c) >= 50).length;
    const anomaliesOuvertes = DB.anomalies.filter(a => a.statut === 'ouverte').length;
    const scoreMax = DB.connexions.reduce((m, c) => { const s = ScoreEngine.getScore(c); return s > m ? s : m; }, 0);
    const utilisateursActifs = DB.utilisateurs.filter(u => u.statut === 'actif').length;
    const reglesActives = DB.regles.filter(r => r.active).length;

    const kpis = [
      {
        label: 'Connexions totales', value: totalConnexions, sub: 'logs analysés',
        color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 7V2"/><path d="M15 7V2"/><rect x="6" y="7" width="12" height="10" rx="2"/></svg>`
      },
      {
        label: 'Connexions suspectes', value: totalSuspectes, sub: 'score IA ≥ 50',
        color: '#ef4444', bg: 'rgba(239,68,68,0.1)',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
      },
      {
        label: 'Anomalies ouvertes', value: anomaliesOuvertes, sub: 'en attente analyste',
        color: '#f97316', bg: 'rgba(249,115,22,0.1)',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
      },
      {
        label: 'Score max détecté', value: scoreMax, sub: 'sur 100 (IA)',
        color: scoreColor(scoreMax), bg: `rgba(239,68,68,0.1)`,
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`
      },
      {
        label: 'Utilisateurs actifs', value: utilisateursActifs, sub: 'comptes surveillés',
        color: '#a855f7', bg: 'rgba(168,85,247,0.1)',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
      },
      {
        label: 'Règles actives', value: reglesActives, sub: `sur ${DB.regles.length} règles`,
        color: '#14b8a6', bg: 'rgba(20,184,166,0.1)',
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
      }
    ];

    grid.innerHTML = kpis.map(k => `
      <div class="kpi-card">
        <div class="kpi-top">
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-icon-wrap" style="background:${k.bg};color:${k.color}">${k.icon}</div>
        </div>
        <div class="kpi-value" style="color:${k.color}">${k.value}</div>
        <div class="kpi-sub">${k.sub}</div>
        <div class="kpi-accent-line" style="background:${k.color};opacity:0.4"></div>
      </div>
    `).join('');
  },

  renderChartHeures() {
    const container = document.getElementById('chart-heures');
    if (!container) return;

    const counts = Array(24).fill(0);
    DB.connexions.forEach(c => { counts[new Date(c.timestamp).getHours()]++; });
    const max = Math.max(...counts, 1);

    container.innerHTML = counts.map((count, h) => {
      const pct    = Math.round((count / max) * 100);
      const isNight = h < 6 || h > 22;
      const color  = isNight ? 'var(--red-500)' : 'var(--blue-500)';
      return `
        <div class="bar-col" title="${h}h : ${count} connexion(s)">
          <div class="bar-fill" style="height:${pct}%;background:${color};opacity:${count ? 1 : 0.15}"></div>
          <div class="bar-lbl">${h}</div>
        </div>`;
    }).join('');
  },

  renderChartPays() {
    const container = document.getElementById('chart-pays');
    if (!container) return;

    const counts = {};
    DB.connexions.forEach(c => { counts[c.pays] = (counts[c.pays] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const max = sorted[0] ? sorted[0][1] : 1;

    container.innerHTML = sorted.map(([pays, count]) => {
      const pct       = Math.round((count / max) * 100);
      const dangerous = PAYS_RISQUE.includes(pays.toUpperCase());
      const color     = dangerous ? 'var(--red-500)' : 'var(--blue-500)';
      const nom       = PAYS_NOMS[pays] || pays;
      return `
        <div style="margin-bottom:11px">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px">
            <span style="font-size:12px;color:var(--text-secondary)">${nom}${dangerous ? ' <span style="font-size:10px;color:var(--red-400)">[RISQUE]</span>' : ''}</span>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">${count}</span>
          </div>
          <div class="score-bar">
            <div class="score-bar-fill" style="width:${pct}%;background:${color}"></div>
          </div>
        </div>`;
    }).join('');
  },

  renderAnomaliesTable() {
    const tbody = document.getElementById('dash-anomalies-table');
    if (!tbody) return;

    const ouvertes = DB.anomalies
      .filter(a => a.statut !== 'fermée')
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (!ouvertes.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:20px;font-size:12px">Aucune anomalie ouverte</td></tr>`;
      return;
    }

    tbody.innerHTML = ouvertes.map(a => `
      <tr>
        <td class="td-primary">${getNomUtilisateur(a.utilisateur_id)}</td>
        <td>${scoreBadge(a.score)}</td>
        <td>${statutBadge(a.statut)}</td>
        <td style="font-size:11px;color:var(--text-muted)">${formatDate(a.date_detection)}</td>
      </tr>`).join('');
  },

  renderTopUsers() {
    const container = document.getElementById('top-users-risk');
    if (!container) return;

    const userScores = {};
    DB.connexions.forEach(c => {
      const s = ScoreEngine.getScore(c);
      if (!userScores[c.utilisateur_id] || s > userScores[c.utilisateur_id]) userScores[c.utilisateur_id] = s;
    });

    const sorted = Object.entries(userScores).sort((a, b) => b[1] - a[1]).slice(0, 6);

    if (!sorted.length) {
      container.innerHTML = `<div class="empty-state"><p>Aucun score calculé</p></div>`;
      return;
    }

    container.innerHTML = sorted.map(([uid, score]) => {
      const u    = DB.utilisateurs.find(u => u.id === uid);
      const nom  = u ? u.nom : uid;
      const dept = u ? u.departement : '';
      return `
        <div style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
            <div>
              <div style="font-size:12px;font-weight:600;color:var(--text-primary)">${nom}</div>
              <div style="font-size:11px;color:var(--text-muted)">${dept}</div>
            </div>
            <div class="score-circle" style="color:${scoreColor(score)};font-size:11px">${score}</div>
          </div>
          <div class="score-bar">
            <div class="score-bar-fill" style="width:${score}%;background:${scoreColor(score)}"></div>
          </div>
        </div>`;
    }).join('');
  },

  renderSuspectTable() {
    const tbody = document.getElementById('dash-suspect-table');
    if (!tbody) return;

    const suspects = DB.connexions
      .map(c => ({ ...c, _score: ScoreEngine.getScore(c) }))
      .filter(c => c._score >= 50)
      .sort((a, b) => b._score - a._score)
      .slice(0, 8);

    if (!suspects.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:20px;font-size:12px">Aucune connexion suspecte</td></tr>`;
      return;
    }

    tbody.innerHTML = suspects.map(c => `
      <tr>
        <td class="td-mono">${c.id}</td>
        <td class="td-primary">${getNomUtilisateur(c.utilisateur_id)}</td>
        <td style="font-size:11px;color:var(--text-muted)">${formatDate(c.timestamp)}</td>
        <td>${paysBadge(c.pays)}</td>
        <td><span class="ip-chip">${c.ip}</span></td>
        <td style="color:${c.nb_echecs > 5 ? 'var(--red-400)' : 'var(--text-secondary)'};font-weight:${c.nb_echecs > 5 ? '600' : '400'};font-family:var(--font-mono);font-size:12px">${c.nb_echecs}</td>
        <td>${scoreBadge(c._score)}</td>
        <td>${c.succes ? '<span class="badge b-green">Succès</span>' : '<span class="badge b-red">Échec</span>'}</td>
      </tr>`).join('');
  }
};

/* =================== CONNEXIONS CRUD =================== */
const Connexions = {
  render() {
    const tbody = document.getElementById('connexions-table');
    if (!tbody) return;

    const search       = (document.getElementById('filter-connexions')?.value || '').toLowerCase();
    const filterPays   = document.getElementById('filter-connexions-pays')?.value || '';
    const filterSucces = document.getElementById('filter-connexions-succes')?.value;

    let data = DB.connexions.map(c => ({ ...c, _score: ScoreEngine.getScore(c) }));
    if (search)       data = data.filter(c =>
      getNomUtilisateur(c.utilisateur_id).toLowerCase().includes(search) ||
      (c.ip || '').includes(search) || (c.pays || '').toLowerCase().includes(search) ||
      c.id.toLowerCase().includes(search)
    );
    if (filterPays)   data = data.filter(c => c.pays === filterPays);
    if (filterSucces !== '' && filterSucces !== undefined)
      data = data.filter(c => String(c.succes) === filterSucces);
    data.sort((a, b) => b._score - a._score);

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22v-5"/><path d="M9 7V2"/><path d="M15 7V2"/><rect x="6" y="7" width="12" height="10" rx="2"/></svg><p>Aucune connexion trouvée</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(c => `
      <tr>
        <td class="td-mono">${c.id}</td>
        <td class="td-primary">${getNomUtilisateur(c.utilisateur_id)}</td>
        <td style="font-size:11px;color:var(--text-muted)">${formatDate(c.timestamp)}</td>
        <td>${paysBadge(c.pays)}</td>
        <td><span class="ip-chip">${c.ip}</span></td>
        <td style="color:${c.nb_echecs > 5 ? 'var(--red-400)' : 'var(--text-secondary)'};font-weight:${c.nb_echecs > 5 ? '600' : '400'};font-family:var(--font-mono);font-size:12px">${c.nb_echecs}</td>
        <td>${scoreBadge(c._score)}</td>
        <td>${c.succes ? '<span class="badge b-green">Succès</span>' : '<span class="badge b-red">Échec</span>'}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn btn-secondary btn-sm btn-icon" onclick="Connexions.openDetail('${c.id}')" title="Voir">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="btn btn-secondary btn-sm btn-icon" onclick="Connexions.openEdit('${c.id}')" title="Modifier">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="Connexions.delete('${c.id}')" title="Supprimer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('');
  },

  openCreate() {
    document.getElementById('modal-connexion-title').textContent = 'Nouvelle connexion';
    document.getElementById('connexion-edit-id').value = '';
    document.getElementById('connexion-utilisateur').value = DB.utilisateurs[0]?.id || '';
    document.getElementById('connexion-timestamp').value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    document.getElementById('connexion-pays').value = 'FR';
    document.getElementById('connexion-ip').value = '';
    document.getElementById('connexion-echecs').value = '0';
    document.getElementById('connexion-duree').value = '0';
    document.getElementById('connexion-ua').value = '';
    document.getElementById('connexion-succes').value = 'true';
    openModal('modal-connexion');
  },

  openEdit(id) {
    const c = DB.connexions.find(c => c.id === id);
    if (!c) return;
    document.getElementById('modal-connexion-title').textContent = `Modifier — ${id}`;
    document.getElementById('connexion-edit-id').value  = id;
    document.getElementById('connexion-utilisateur').value = c.utilisateur_id;
    document.getElementById('connexion-timestamp').value   = c.timestamp.slice(0, 16);
    document.getElementById('connexion-pays').value        = c.pays;
    document.getElementById('connexion-ip').value          = c.ip;
    document.getElementById('connexion-echecs').value      = c.nb_echecs;
    document.getElementById('connexion-duree').value       = c.duree_session;
    document.getElementById('connexion-ua').value          = c.user_agent;
    document.getElementById('connexion-succes').value      = String(c.succes);
    openModal('modal-connexion');
  },

  save() {
    const id   = document.getElementById('connexion-edit-id').value;
    const pays = (document.getElementById('connexion-pays').value || '').toUpperCase().trim();
    const ip   = document.getElementById('connexion-ip').value.trim();
    const uid  = document.getElementById('connexion-utilisateur').value;
    if (!uid || !pays || !ip) { showToast('Utilisateur, pays et IP sont requis', 'error'); return; }

    const data = {
      utilisateur_id: uid,
      timestamp:   document.getElementById('connexion-timestamp').value + ':00',
      pays, ip,
      user_agent:    document.getElementById('connexion-ua').value.trim(),
      nb_echecs:     parseInt(document.getElementById('connexion-echecs').value) || 0,
      duree_session: parseInt(document.getElementById('connexion-duree').value)  || 0,
      succes: document.getElementById('connexion-succes').value === 'true'
    };

    if (id) {
      const idx = DB.connexions.findIndex(c => c.id === id);
      if (idx !== -1) DB.connexions[idx] = { ...DB.connexions[idx], ...data };
      showToast(`Connexion ${id} mise à jour`, 'success');
    } else {
      const newId = generateId('C');
      DB.connexions.push({ id: newId, ...data });
      showToast(`Connexion ${newId} créée`, 'success');
    }
    closeModal('modal-connexion');
    App.refreshAllViews();
  },

  delete(id) {
    confirmDelete(`la connexion ${id}`, () => {
      DB.connexions = DB.connexions.filter(c => c.id !== id);
      DB.anomalies  = DB.anomalies.filter(a => a.connexion_id !== id);
      showToast(`Connexion ${id} supprimée`, 'warning');
      App.refreshAllViews();
    });
  },

  openDetail(id) {
    const c = DB.connexions.find(c => c.id === id);
    if (!c) return;
    const score = ScoreEngine.getScore(c);
    const u     = DB.utilisateurs.find(u => u.id === c.utilisateur_id);
    const { regles_declenchees } = ScoreEngine.computeScore(c, u);

    document.getElementById('modal-detail-title').textContent = `Connexion — ${id}`;
    document.getElementById('modal-detail-body').innerHTML = `
      <div style="display:flex;align-items:center;gap:16px;padding:16px;background:var(--bg-surface);border-radius:8px;margin-bottom:20px;border:1px solid var(--border-subtle)">
        <div style="font-size:40px;font-weight:800;font-family:var(--font-mono);color:${scoreColor(score)}">${score}</div>
        <div>
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:3px">Score de risque IA</div>
          ${scoreBadge(score)}
        </div>
      </div>
      ${[
        ['ID Connexion',           c.id],
        ['Utilisateur',            getNomUtilisateur(c.utilisateur_id)],
        ['Horodatage',             formatDate(c.timestamp)],
        ['Pays',                   paysBadge(c.pays)],
        ['Adresse IP',             `<span class="ip-chip">${c.ip}</span>`],
        ['User Agent',             `<span style="font-size:11px;color:var(--text-muted)">${c.user_agent || '—'}</span>`],
        ['Tentatives échouées',    `<span style="font-family:var(--font-mono);color:${c.nb_echecs > 5 ? 'var(--red-400)' : 'var(--text-primary)'};">${c.nb_echecs}</span>`],
        ['Durée session',          `${c.duree_session} min`],
        ['Résultat',               c.succes ? '<span class="badge b-green">Succès</span>' : '<span class="badge b-red">Échec</span>'],
        ['Règles déclenchées',     regles_declenchees.length
          ? regles_declenchees.map(rid => { const r = DB.regles.find(r => r.id === rid); return `<span class="badge b-orange" style="margin:2px">${r ? r.nom : rid}</span>`; }).join('')
          : '<span class="badge b-green">Aucune</span>'
        ]
      ].map(([lbl, val]) => `
        <div class="detail-row">
          <div class="detail-lbl">${lbl}</div>
          <div class="detail-val">${val}</div>
        </div>`).join('')}
    `;
    openModal('modal-detail');
  }
};

/* =================== UTILISATEURS CRUD =================== */
const Utilisateurs = {
  render() {
    const tbody = document.getElementById('utilisateurs-table');
    if (!tbody) return;

    const search  = (document.getElementById('filter-utilisateurs')?.value || '').toLowerCase();
    const dept    = document.getElementById('filter-utilisateurs-dept')?.value || '';
    const statut  = document.getElementById('filter-utilisateurs-statut')?.value || '';

    let data = [...DB.utilisateurs];
    if (search) data = data.filter(u =>
      u.nom.toLowerCase().includes(search) || u.email.toLowerCase().includes(search) || u.id.toLowerCase().includes(search)
    );
    if (dept)   data = data.filter(u => u.departement === dept);
    if (statut) data = data.filter(u => u.statut === statut);

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><p>Aucun utilisateur trouvé</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(u => `
      <tr>
        <td class="td-mono">${u.id}</td>
        <td class="td-primary">${u.nom}</td>
        <td style="color:var(--text-muted);font-size:11px">${u.email}</td>
        <td><span class="badge b-blue">${u.departement}</span></td>
        <td>${paysBadge(u.pays_habituel)}</td>
        <td style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">${u.heure_habituelle_debut}h – ${u.heure_habituelle_fin}h</td>
        <td>${statutBadge(u.statut)}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn btn-secondary btn-sm btn-icon" onclick="Utilisateurs.openEdit('${u.id}')" title="Modifier">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="Utilisateurs.delete('${u.id}')" title="Supprimer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('');
  },

  openCreate() {
    document.getElementById('modal-utilisateur-title').textContent = 'Nouvel utilisateur';
    document.getElementById('utilisateur-edit-id').value = '';
    ['nom','email','dept','pays'].forEach(f => document.getElementById(`utilisateur-${f}`).value = '');
    document.getElementById('utilisateur-hdebut').value = '8';
    document.getElementById('utilisateur-hfin').value   = '18';
    document.getElementById('utilisateur-statut').value = 'actif';
    openModal('modal-utilisateur');
  },

  openEdit(id) {
    const u = DB.utilisateurs.find(u => u.id === id);
    if (!u) return;
    document.getElementById('modal-utilisateur-title').textContent = `Modifier — ${u.nom}`;
    document.getElementById('utilisateur-edit-id').value  = id;
    document.getElementById('utilisateur-nom').value      = u.nom;
    document.getElementById('utilisateur-email').value    = u.email;
    document.getElementById('utilisateur-dept').value     = u.departement;
    document.getElementById('utilisateur-pays').value     = u.pays_habituel;
    document.getElementById('utilisateur-hdebut').value   = u.heure_habituelle_debut;
    document.getElementById('utilisateur-hfin').value     = u.heure_habituelle_fin;
    document.getElementById('utilisateur-statut').value   = u.statut;
    openModal('modal-utilisateur');
  },

  save() {
    const id    = document.getElementById('utilisateur-edit-id').value;
    const nom   = document.getElementById('utilisateur-nom').value.trim();
    const email = document.getElementById('utilisateur-email').value.trim();
    if (!nom || !email) { showToast('Nom et email requis', 'error'); return; }

    const data = {
      nom, email,
      departement:          document.getElementById('utilisateur-dept').value.trim() || 'Non défini',
      pays_habituel:        (document.getElementById('utilisateur-pays').value || 'FR').toUpperCase(),
      heure_habituelle_debut: parseInt(document.getElementById('utilisateur-hdebut').value) || 8,
      heure_habituelle_fin:   parseInt(document.getElementById('utilisateur-hfin').value)   || 18,
      statut: document.getElementById('utilisateur-statut').value
    };

    if (id) {
      const idx = DB.utilisateurs.findIndex(u => u.id === id);
      if (idx !== -1) DB.utilisateurs[idx] = { ...DB.utilisateurs[idx], ...data };
      showToast(`${nom} mis à jour`, 'success');
    } else {
      DB.utilisateurs.push({ id: generateId('U'), ...data });
      showToast(`${nom} créé`, 'success');
    }
    closeModal('modal-utilisateur');
    App.refreshAllViews();
  },

  delete(id) {
    const u = DB.utilisateurs.find(u => u.id === id);
    confirmDelete(`l'utilisateur ${u?.nom || id}`, () => {
      DB.utilisateurs = DB.utilisateurs.filter(u => u.id !== id);
      showToast('Utilisateur supprimé', 'warning');
      App.refreshAllViews();
    });
  }
};

/* =================== RÈGLES CRUD =================== */
const Regles = {
  render() {
    const tbody = document.getElementById('regles-table');
    if (!tbody) return;

    if (!DB.regles.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><p>Aucune règle configurée</p></div></td></tr>`;
      return;
    }

    const typeColors = { horaire: 'b-blue', géolocalisation: 'b-orange', comportement: 'b-purple' };

    tbody.innerHTML = DB.regles.map(r => `
      <tr>
        <td class="td-mono">${r.id}</td>
        <td class="td-primary">${r.nom}</td>
        <td><span class="badge ${typeColors[r.type] || 'b-gray'}">${r.type}</span></td>
        <td>
          <div class="score-bar-wrap">
            <div class="score-bar"><div class="score-bar-fill" style="width:${r.poids}%;background:var(--blue-500)"></div></div>
            <span class="score-num" style="color:var(--blue-400)">${r.poids}</span>
          </div>
        </td>
        <td style="font-size:11px;color:var(--text-muted);max-width:200px">${r.description}</td>
        <td>${r.active ? '<span class="badge b-green">Oui</span>' : '<span class="badge b-gray">Non</span>'}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn btn-secondary btn-sm btn-icon" onclick="Regles.openEdit('${r.id}')" title="Modifier">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="Regles.delete('${r.id}')" title="Supprimer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('');
  },

  openCreate() {
    document.getElementById('modal-regle-title').textContent = 'Nouvelle règle';
    document.getElementById('regle-edit-id').value = '';
    document.getElementById('regle-nom').value = '';
    document.getElementById('regle-type').value = 'comportement';
    document.getElementById('regle-poids').value = '20';
    document.getElementById('regle-description').value = '';
    document.getElementById('regle-active').value = 'true';
    openModal('modal-regle');
  },

  openEdit(id) {
    const r = DB.regles.find(r => r.id === id);
    if (!r) return;
    document.getElementById('modal-regle-title').textContent = `Modifier — ${id}`;
    document.getElementById('regle-edit-id').value     = id;
    document.getElementById('regle-nom').value         = r.nom;
    document.getElementById('regle-type').value        = r.type;
    document.getElementById('regle-poids').value       = r.poids;
    document.getElementById('regle-description').value = r.description;
    document.getElementById('regle-active').value      = String(r.active);
    openModal('modal-regle');
  },

  save() {
    const id  = document.getElementById('regle-edit-id').value;
    const nom = document.getElementById('regle-nom').value.trim();
    if (!nom) { showToast('Le nom de la règle est requis', 'error'); return; }

    const data = {
      nom,
      type:        document.getElementById('regle-type').value,
      poids:       parseInt(document.getElementById('regle-poids').value) || 10,
      description: document.getElementById('regle-description').value.trim(),
      active:      document.getElementById('regle-active').value === 'true'
    };

    if (id) {
      const idx = DB.regles.findIndex(r => r.id === id);
      if (idx !== -1) DB.regles[idx] = { ...DB.regles[idx], ...data };
      showToast('Règle mise à jour', 'success');
    } else {
      DB.regles.push({ id: generateId('R'), ...data });
      showToast('Règle créée', 'success');
    }
    closeModal('modal-regle');
    App.refreshAllViews();
  },

  delete(id) {
    const r = DB.regles.find(r => r.id === id);
    confirmDelete(`la règle "${r?.nom || id}"`, () => {
      DB.regles = DB.regles.filter(r => r.id !== id);
      showToast('Règle supprimée', 'warning');
      App.refreshAllViews();
    });
  }
};

/* =================== ANOMALIES CRUD =================== */
const Anomalies = {
  render() {
    const tbody = document.getElementById('anomalies-table');
    if (!tbody) return;

    const search       = (document.getElementById('filter-anomalies')?.value || '').toLowerCase();
    const filterStatut = document.getElementById('filter-anomalies-statut')?.value || '';
    const filterScore  = document.getElementById('filter-anomalies-score')?.value || '';

    let data = [...DB.anomalies];
    if (search)       data = data.filter(a =>
      getNomUtilisateur(a.utilisateur_id).toLowerCase().includes(search) || a.id.toLowerCase().includes(search)
    );
    if (filterStatut) data = data.filter(a => a.statut === filterStatut);
    if (filterScore === 'critical') data = data.filter(a => a.score >= 80);
    else if (filterScore === 'high')   data = data.filter(a => a.score >= 50 && a.score < 80);
    else if (filterScore === 'medium') data = data.filter(a => a.score >= 20 && a.score < 50);

    data.sort((a, b) => {
      if (a.statut === 'ouverte' && b.statut !== 'ouverte') return -1;
      if (b.statut === 'ouverte' && a.statut !== 'ouverte') return 1;
      return b.score - a.score;
    });

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg><p>Aucune anomalie trouvée</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = data.map(a => {
      const reglesLabels = a.regles_declenchees.map(rid =>
        `<span class="badge b-orange" style="margin:1px;font-size:10px">${rid}</span>`
      ).join('');

      return `
        <tr>
          <td class="td-mono">${a.id}</td>
          <td class="td-primary">${getNomUtilisateur(a.utilisateur_id)}</td>
          <td>${scoreBadge(a.score)}</td>
          <td>${reglesLabels || '<span class="badge b-gray">—</span>'}</td>
          <td>${statutBadge(a.statut)}</td>
          <td style="font-size:12px;color:var(--text-secondary)">${getNomAnalyste(a.analyste_id)}</td>
          <td style="font-size:11px;color:var(--text-muted)">${formatDate(a.date_detection)}</td>
          <td>
            <div style="display:flex;gap:4px">
              <button class="btn btn-secondary btn-sm btn-icon" onclick="Anomalies.openDetail('${a.id}')" title="Voir">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="btn btn-secondary btn-sm btn-icon" onclick="Anomalies.openEdit('${a.id}')" title="Modifier">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn btn-danger btn-sm btn-icon" onclick="Anomalies.delete('${a.id}')" title="Supprimer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>
          </td>
        </tr>`;
    }).join('');
  },

  openCreate() {
    document.getElementById('modal-anomalie-title').textContent = 'Anomalie manuelle';
    document.getElementById('anomalie-edit-id').value     = '';
    document.getElementById('anomalie-statut').value      = 'ouverte';
    document.getElementById('anomalie-commentaire').value = '';
    document.getElementById('anomalie-analyste').value    = '';
    openModal('modal-anomalie');
  },

  openEdit(id) {
    const a = DB.anomalies.find(a => a.id === id);
    if (!a) return;
    document.getElementById('modal-anomalie-title').textContent  = `Modifier — ${id}`;
    document.getElementById('anomalie-edit-id').value     = id;
    document.getElementById('anomalie-connexion').value   = a.connexion_id || '';
    document.getElementById('anomalie-utilisateur').value = a.utilisateur_id || '';
    document.getElementById('anomalie-statut').value      = a.statut;
    document.getElementById('anomalie-analyste').value    = a.analyste_id || '';
    document.getElementById('anomalie-commentaire').value = a.commentaire || '';
    openModal('modal-anomalie');
  },

  save() {
    const id   = document.getElementById('anomalie-edit-id').value;
    const data = {
      connexion_id:  document.getElementById('anomalie-connexion').value,
      utilisateur_id: document.getElementById('anomalie-utilisateur').value,
      statut:        document.getElementById('anomalie-statut').value,
      analyste_id:   document.getElementById('anomalie-analyste').value || null,
      commentaire:   document.getElementById('anomalie-commentaire').value.trim()
    };

    if (id) {
      const idx = DB.anomalies.findIndex(a => a.id === id);
      if (idx !== -1) DB.anomalies[idx] = { ...DB.anomalies[idx], ...data };
      showToast(`Anomalie ${id} mise à jour`, 'success');
    } else {
      const connexion = DB.connexions.find(c => c.id === data.connexion_id);
      const score     = connexion ? ScoreEngine.getScore(connexion) : 0;
      DB.anomalies.push({ id: generateId('A'), ...data, regles_declenchees: [], score, date_detection: new Date().toISOString() });
      showToast('Anomalie créée', 'success');
    }
    closeModal('modal-anomalie');
    App.refreshAllViews();
  },

  delete(id) {
    confirmDelete(`l'anomalie ${id}`, () => {
      DB.anomalies = DB.anomalies.filter(a => a.id !== id);
      showToast('Anomalie supprimée', 'warning');
      App.refreshAllViews();
    });
  },

  openDetail(id) {
    const a = DB.anomalies.find(a => a.id === id);
    if (!a) return;
    const connexion = DB.connexions.find(c => c.id === a.connexion_id);

    document.getElementById('modal-detail-title').textContent = `Anomalie — ${id}`;
    document.getElementById('modal-detail-body').innerHTML = `
      <div style="display:flex;align-items:center;gap:16px;padding:16px;background:var(--bg-surface);border-radius:8px;margin-bottom:20px;border:1px solid var(--border-subtle)">
        <div style="font-size:40px;font-weight:800;font-family:var(--font-mono);color:${scoreColor(a.score)}">${a.score}</div>
        <div>
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:3px">Score de risque IA</div>
          ${scoreBadge(a.score)}
        </div>
      </div>
      ${[
        ['ID Anomalie',         a.id],
        ['Utilisateur',         getNomUtilisateur(a.utilisateur_id)],
        ['Connexion liée',      a.connexion_id || '—'],
        ['Pays',                connexion ? paysBadge(connexion.pays) : '—'],
        ['IP',                  connexion ? `<span class="ip-chip">${connexion.ip}</span>` : '—'],
        ['Horodatage',          connexion ? formatDate(connexion.timestamp) : '—'],
        ['Statut',              statutBadge(a.statut)],
        ['Analyste',            getNomAnalyste(a.analyste_id)],
        ['Détecté le',          formatDate(a.date_detection)],
        ['Règles déclenchées',  a.regles_declenchees.map(rid => {
          const r = DB.regles.find(r => r.id === rid);
          return `<span class="badge b-orange" style="margin:2px">${r ? r.nom : rid}</span>`;
        }).join('') || '<span class="badge b-green">Aucune</span>'],
        ['Commentaire',         a.commentaire ? `<em style="color:var(--text-secondary);font-size:12px">${a.commentaire}</em>` : '<span style="color:var(--text-muted)">—</span>']
      ].map(([lbl, val]) => `
        <div class="detail-row">
          <div class="detail-lbl">${lbl}</div>
          <div class="detail-val">${val}</div>
        </div>`).join('')}
    `;
    openModal('modal-detail');
  }
};

/* =================== ANALYSTES CRUD =================== */
const Analystes = {
  render() {
    const tbody = document.getElementById('analystes-table');
    if (!tbody) return;

    if (!DB.analystes.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><p>Aucun analyste enregistré</p></div></td></tr>`;
      return;
    }

    const niveauMap = { junior: 'b-blue', confirmé: 'b-orange', senior: 'b-purple' };

    tbody.innerHTML = DB.analystes.map(a => `
      <tr>
        <td class="td-mono">${a.id}</td>
        <td class="td-primary">${a.nom}</td>
        <td style="color:var(--text-muted);font-size:11px">${a.email}</td>
        <td><span class="badge ${niveauMap[a.niveau] || 'b-gray'}">${a.niveau}</span></td>
        <td style="color:var(--text-secondary);font-size:12px">${a.specialite}</td>
        <td>
          <div class="score-bar-wrap">
            <div class="score-bar"><div class="score-bar-fill" style="width:${Math.min(a.anomalies_traitees / 2, 100)}%;background:var(--purple-500)"></div></div>
            <span class="score-num" style="color:var(--purple-400)">${a.anomalies_traitees}</span>
          </div>
        </td>
        <td>${a.actif ? '<span class="badge b-green">Actif</span>' : '<span class="badge b-gray">Inactif</span>'}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="btn btn-secondary btn-sm btn-icon" onclick="Analystes.openEdit('${a.id}')" title="Modifier">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn btn-danger btn-sm btn-icon" onclick="Analystes.delete('${a.id}')" title="Supprimer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`).join('');
  },

  openCreate() {
    document.getElementById('modal-analyste-title').textContent = 'Nouvel analyste';
    document.getElementById('analyste-edit-id').value = '';
    ['nom','email','specialite'].forEach(f => document.getElementById(`analyste-${f}`).value = '');
    document.getElementById('analyste-niveau').value = 'junior';
    document.getElementById('analyste-actif').value  = 'true';
    openModal('modal-analyste');
  },

  openEdit(id) {
    const a = DB.analystes.find(a => a.id === id);
    if (!a) return;
    document.getElementById('modal-analyste-title').textContent = `Modifier — ${a.nom}`;
    document.getElementById('analyste-edit-id').value   = id;
    document.getElementById('analyste-nom').value       = a.nom;
    document.getElementById('analyste-email').value     = a.email;
    document.getElementById('analyste-niveau').value    = a.niveau;
    document.getElementById('analyste-specialite').value = a.specialite;
    document.getElementById('analyste-actif').value     = String(a.actif);
    openModal('modal-analyste');
  },

  save() {
    const id    = document.getElementById('analyste-edit-id').value;
    const nom   = document.getElementById('analyste-nom').value.trim();
    const email = document.getElementById('analyste-email').value.trim();
    if (!nom || !email) { showToast('Nom et email requis', 'error'); return; }

    const data = {
      nom, email,
      niveau:     document.getElementById('analyste-niveau').value,
      specialite: document.getElementById('analyste-specialite').value.trim(),
      actif:      document.getElementById('analyste-actif').value === 'true'
    };

    if (id) {
      const idx = DB.analystes.findIndex(a => a.id === id);
      if (idx !== -1) {
        const existing = DB.analystes[idx];
        DB.analystes[idx] = { ...existing, ...data, anomalies_traitees: existing.anomalies_traitees };
      }
      showToast(`${nom} mis à jour`, 'success');
    } else {
      DB.analystes.push({
        id: generateId('AN'),
        ...data,
        anomalies_traitees: 0
      });
      showToast(`${nom} créé`, 'success');
    }
    closeModal('modal-analyste');
    App.refreshAllViews();
  },

  delete(id) {
    const a = DB.analystes.find(a => a.id === id);
    confirmDelete(`l'analyste ${a?.nom || id}`, () => {
      DB.analystes = DB.analystes.filter(a => a.id !== id);
      DB.anomalies.forEach(an => { if (an.analyste_id === id) an.analyste_id = null; });
      showToast('Analyste supprimé', 'warning');
      App.refreshAllViews();
    });
  }
};

/* =================== AUTH MODULE =================== */
const Auth = {
  logout() {
    localStorage.removeItem('cyberdetect_last_login');
    window.location.href = 'login.html';
  }
};

/* =================== CLOSE ON OVERLAY CLICK =================== */
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
});

/* =================== BOOT =================== */
document.addEventListener('DOMContentLoaded', () => App.init());
