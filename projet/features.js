'use strict';
/* Format : 'texte français': ['anglais', 'arabe'] */
const DICO = {
 'Tableau de bord':['Dashboard','لوحة القيادة'],'Dashboard':['Dashboard','لوحة القيادة'],'Connexions':['Logins','الاتصالات'],'Utilisateurs':['Users','المستخدمون'],'Règles':['Rules','القواعد'],'Règles de détection':['Detection rules','قواعد الكشف'],'Anomalies':['Anomalies','الحالات الشاذة'],'Analystes':['Analysts','المحللون'],'Analystes SOC':['SOC analysts','محللو مركز الأمن'],
 'Actualiser':['Refresh','تحديث'],'Déconnexion':['Log out','تسجيل الخروج'],'Lancer le scoring IA':['Run scoring','تشغيل التقييم'],'Recalculer scores':['Recalculate scores','إعادة الحساب'],'Nouvelle connexion':['New login','اتصال جديد'],'Nouvel utilisateur':['New user','مستخدم جديد'],'Nouvelle règle':['New rule','قاعدة جديدة'],'Anomalie manuelle':['Manual anomaly','حالة شاذة يدوية'],'Nouvel analyste':['New analyst','محلل جديد'],'Voir tout':['View all','عرض الكل'],'Enregistrer':['Save','حفظ'],'Annuler':['Cancel','إلغاء'],'Fermer':['Close','إغلاق'],'Supprimer':['Delete','حذف'],
 'Connexions par heure':['Logins per hour','الاتصالات حسب الساعة'],'Connexions par pays':['Logins by country','الاتصالات حسب البلد'],'Anomalies ouvertes':['Open anomalies','الحالات المفتوحة'],'Top utilisateurs à risque':['Riskiest users','المستخدمون الأكثر خطورة'],'Connexions totales':['Total logins','مجموع الاتصالات'],'Connexions suspectes':['Suspicious logins','اتصالات مشبوهة'],'Score max détecté':['Highest score','أعلى درجة'],'Utilisateurs actifs':['Active users','المستخدمون النشطون'],'Règles actives':['Active rules','القواعد النشطة'],
 'Utilisateur':['User','المستخدم'],'Statut':['Status','الحالة'],'Détecté':['Detected','تاريخ الكشف'],'Horodatage':['Timestamp','التوقيت'],'Pays':['Country','البلد'],'Échecs':['Failures','المحاولات الفاشلة'],'Score IA':['Risk score','درجة الخطر'],'Résultat':['Result','النتيجة'],'Actions':['Actions','الإجراءات'],'Nom':['Name','الاسم'],'Département':['Department','القسم'],'Pays habituel':['Usual country','البلد المعتاد'],'Plage horaire':['Working hours','ساعات العمل'],'Poids':['Weight','الوزن'],'Niveau':['Level','المستوى'],'Spécialité':['Specialty','التخصص'],'Analyste':['Analyst','المحلل'],
 'Succès':['Success','نجاح'],'Échec':['Failure','فشل'],'Ouverte':['Open','مفتوحة'],'En cours':['In progress','قيد المعالجة'],'Fermée':['Closed','مغلقة'],'Actif':['Active','نشط'],'Suspendu':['Suspended','موقوف'],'Tous les pays':['All countries','كل البلدان'],'Tous statuts':['All statuses','كل الحالات'],'Tous les départements':['All departments','كل الأقسام'],
 'Connexion':['Sign in','تسجيل الدخول'],'Adresse email':['Email address','البريد الإلكتروني'],'Mot de passe':['Password','كلمة المرور'],'Se connecter':['Sign in','دخول'],'Pays de connexion':['Login country','بلد الاتصال'],'Adresse IP':['IP address','عنوان IP'],'Comptes de démonstration':['Demo accounts','حسابات تجريبية'],'Utiliser':['Use','استعمال'],
 'Rechercher utilisateur, IP, pays…':['Search user, IP, country…','ابحث عن مستخدم أو IP أو بلد…'],'Rechercher nom, email…':['Search name, email…','ابحث بالاسم أو البريد…'],'Rechercher utilisateur, ID…':['Search user, ID…','ابحث عن مستخدم أو معرف…'],
 'Anomalies par statut':['Anomalies by status','الحالات حسب الوضع'],'Connexions par jour':['Logins per day','الاتصالات اليومية'],'Règles déclenchées':['Triggered rules','القواعد المفعلة'],'Succès / échecs':['Success / failure','نجاح / فشل']
};

class I18n {
  static lang = localStorage.getItem('cd_lang') || 'fr';
  static t(fr) { return this.lang === 'fr' ? fr : DICO[fr]?.[this.lang === 'en' ? 0 : 1] || fr; }
  static apply() {
    document.documentElement.lang = this.lang;
    document.documentElement.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode());) {
      if (n.parentElement.closest('script,style')) continue;
      n._fr ??= n.nodeValue;
      const key = n._fr.trim();
      if (DICO[key]) n.nodeValue = n._fr.replace(key, this.t(key));
    }
    document.querySelectorAll('[placeholder]').forEach(e => {
      e._fr ??= e.placeholder;
      e.placeholder = this.t(e._fr);
    });
  }
}

class Theme {
  static apply(name = localStorage.getItem('cd_theme') || 'dark') {
    localStorage.setItem('cd_theme', name);
    document.documentElement.dataset.theme = name;
  }
  static toggle() { this.apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }
}

class Roles {
  static isAdmin() { return JSON.parse(localStorage.getItem('cyberdetect_last_login'))?.role === 'admin'; }
  static protect() {
    document.body.classList.toggle('readonly', !this.isAdmin());
    const guard = (obj, name) => {
      const original = obj[name];
      obj[name] = (...args) => this.isAdmin() ? original(...args) : showToast('Accès réservé à l’administrateur', 'error');
    };
    [Connexions, Utilisateurs, Regles, Anomalies, Analystes].forEach(m =>
      ['openCreate', 'openEdit', 'save', 'delete'].forEach(n => guard(m, n)));
    guard(App, 'runScoring');
  }
}

class Charts {
  constructor() {
    this.items = {};
    this.specs = [
      { id: 'ch-doughnut', page: 'page-dashboard',  type: 'doughnut', title: 'Anomalies par statut',   colors: ['#00bfb3','#ff9f43','#00b894','#ff6b6b'] },
      { id: 'ch-line',     page: 'page-connexions', type: 'line',     title: 'Connexions par jour',    colors: null },
      { id: 'ch-pie',      page: 'page-connexions', type: 'pie',      title: 'Succes / echecs',        colors: ['#00bfb3','#ff6b6b'] },
      { id: 'ch-radar',    page: 'page-regles',     type: 'radar',    title: 'Regles declenchees',     colors: null },
      { id: 'ch-bar',      page: 'page-anomalies',  type: 'bar',      title: 'Anomalies par analyste', colors: ['#00bfb3','#0090d1','#a29bfe','#ff9f43'] },
    ];
    this.specs.forEach(s => {
      const page = document.getElementById(s.page);
      if (!page || document.getElementById(s.id)) return;
      const wrap = document.createElement('div');
      wrap.className = 'card chart-inline-card';
      wrap.style.cssText = 'margin-top:12px';
      wrap.innerHTML =
        '<div class="card-header"><div class="card-title">' + s.title + '</div></div>' +
        '<div class="card-body" style="height:260px;position:relative"><canvas id="' + s.id + '"></canvas></div>';
      page.appendChild(wrap);
    });
  }

  count(values) {
    return values.reduce(function(acc, v) { acc[v] = (acc[v] || 0) + 1; return acc; }, {});
  }

  render() {
    if (!window.Chart) return;
    var text = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#8fa5c0';
    var grid = 'rgba(255,255,255,0.05)';
    var statusLabels = { ouverte: 'Ouverte', en_cours: 'En cours', fermee: 'Fermee' };

    var rawData = {
      'ch-doughnut': this.count(DB.anomalies.map(function(a) {
        return statusLabels[a.statut] || a.statut;
      })),
      'ch-line': this.count([].concat(DB.connexions).map(function(c) {
        return c.timestamp.slice(0,10);
      }).sort()),
      'ch-pie': this.count(DB.connexions.map(function(c) {
        return c.succes ? 'Succes' : 'Echec';
      })),
      'ch-radar': this.count(DB.anomalies.reduce(function(acc, a) {
        return acc.concat(a.regles_declenchees || []);
      }, [])),
      'ch-bar': (function() {
        var counts = {};
        DB.anomalies.forEach(function(a) {
          var analyst = DB.analystes.find(function(x) { return x.id === a.analyste_id; });
          var name = analyst ? analyst.nom : 'Non assigne';
          counts[name] = (counts[name] || 0) + 1;
        });
        return counts;
      })()
    };

    var self = this;
    this.specs.forEach(function(s) {
      var canvas = document.getElementById(s.id);
      if (!canvas) return;
      if (self.items[s.id]) { self.items[s.id].destroy(); }

      var round   = s.type === 'doughnut' || s.type === 'pie';
      var isRadar = s.type === 'radar';
      var bgColor = s.colors || (round || isRadar
        ? ['#00bfb3','#0090d1','#a29bfe','#ff9f43','#ff6b6b','#00b894']
        : 'rgba(0,191,179,0.2)');
      var bdColor = (round || isRadar) ? 'transparent' : '#00bfb3';

      var scales = {};
      if (!round && !isRadar) {
        scales = {
          x: { grid: { color: grid }, ticks: { color: text, font: { size: 10 } } },
          y: { grid: { color: grid }, ticks: { color: text, font: { size: 10 } }, beginAtZero: true }
        };
      } else if (isRadar) {
        scales = {
          r: {
            grid: { color: grid },
            ticks: { color: text, font: { size: 10 }, backdropColor: 'transparent' },
            pointLabels: { color: text, font: { size: 11 } }
          }
        };
      }

      self.items[s.id] = new Chart(canvas, {
        type: s.type,
        data: {
          labels: Object.keys(rawData[s.id]),
          datasets: [{
            label: s.title,
            data: Object.values(rawData[s.id]),
            backgroundColor: bgColor,
            borderColor: bdColor,
            borderWidth: round ? 0 : 2,
            fill: (!round && !isRadar),
            tension: 0.4,
            pointBackgroundColor: '#00bfb3'
          }]
        },
        options: {
          maintainAspectRatio: false,
          animation: false,
          color: text,
          plugins: {
            legend: { labels: { color: text, boxWidth: 12, font: { size: 11 } } },
            title: { display: false }
          },
          scales: scales
        }
      });
    });
  }
}
const debounce = (fn, delay = 300) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, delay); }; };

document.addEventListener('DOMContentLoaded', () => {
  const dashboard = document.querySelector('.app-layout');

  /* Only inject the language toolbar on the dashboard, not on login */
  if (dashboard) {
    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML = '<select aria-label="Langue"><option value="fr">FR</option><option value="en">EN</option><option value="ar">AR</option></select><button aria-label="Thème">◐</button>';
    document.querySelector('.topbar-right').prepend(tools);

    const select = tools.querySelector('select');
    select.value = I18n.lang;
    select.onchange = () => { I18n.lang = select.value; localStorage.setItem('cd_lang', I18n.lang); I18n.apply(); charts?.render(); };

    tools.querySelector('button').onclick = () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      Theme.apply(next);
      charts?.render();
    };
  }

  Theme.apply('dark');

  let charts;
  if (dashboard) {
    Roles.protect();
    charts = new Charts();
    const render = Dashboard.render;
    Dashboard.render = () => { render(); charts.render(); };
    charts.render();
    [['connexions', Connexions], ['utilisateurs', Utilisateurs], ['anomalies', Anomalies]].forEach(([id, module]) => {
      document.getElementById('filter-' + id).oninput = debounce(() => module.render());
    });
    /* Re-render charts whenever a page is navigated to */
    const _nav = App.navigateTo.bind(App);
    App.navigateTo = (page) => { _nav(page); charts.render(); };
  }

  let waiting;
  new MutationObserver(() => {
    if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; I18n.apply(); });
  }).observe(document.body, { childList: true, subtree: true });
  I18n.apply();
});
