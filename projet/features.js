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
 'Anomalies par statut':['Anomalies by status','الحالات حسب الوضع'],'Connexions par jour':['Logins per day','الاتصالات اليومية'],'Règles déclenchées':['Triggered rules','القواعد المفعلة'],'Succès / échecs':['Success / failure','نجاح / فشل'],
 'Anomalies par analyste':['Anomalies by analyst','الحالات حسب المحلل'],
 'Compte suspendu après 5 tentatives échouées. Contactez votre administrateur.':['Account suspended after 5 failed attempts. Contact your administrator.','تم إيقاف الحساب بعد 5 محاولات فاشلة. اتصل بالمسؤول.'],
 'Overview':['Overview','نظرة عامة'],
 'Entities':['Entities','الكيانات'],
 'Anomaly Platform':['Anomaly Platform','منصة كشف الشذوذ'],
 'SOC opérationnel':['SOC operational','مركز الأمن يعمل'],
 'Supervision des connexions — Scoring IA en temps réel':['Login monitoring — Real-time AI scoring','مراقبة الاتصالات — تقييم فوري بالذكاء الاصطناعي'],
 'logs analysés':['logs analysed','سجلات محللة'],
 'score IA ≥ #':['AI score ≥ #','درجة الخطر ≥ #'],
 'en attente analyste':['awaiting an analyst','في انتظار المحلل'],
 'sur # (IA)':['out of # (AI)','من أصل # (ذكاء اصطناعي)'],
 'comptes surveillés':['monitored accounts','حسابات مراقبة'],
 'sur # règles':['out of # rules','من أصل # قواعد'],
 'Hors plage (#h–#h)':['Off hours (#h–#h)','خارج الأوقات (#–#)'],
 'Horaire normal':['Normal hours','ساعات عادية'],
 'France':['France','فرنسا'],
 'Chine':['China','الصين'],
 'Russie':['Russia','روسيا'],
 'USA':['USA','الولايات المتحدة'],
 'Iran':['Iran','إيران'],
 'Corée du Nord':['North Korea','كوريا الشمالية'],
 '[RISQUE]':['[RISK]','[خطر]'],
 'Score':['Score','الدرجة'],
 'RH':['HR','الموارد البشرية'],
 'Direction':['Management','الإدارة'],
 'Finance':['Finance','المالية'],
 'Commercial':['Sales','المبيعات'],
 'Non défini':['Not set','غير محدد'],
 'Connexions suspectes — Score IA ≥ #':['Suspicious logins — AI score ≥ #','اتصالات مشبوهة — درجة الخطر ≥ #'],
 'Logs d\'authentification — CRUD complet':['Authentication logs — Full CRUD','سجلات الدخول — إدارة كاملة'],
 'Profils comportementaux et gestion des comptes':['Behaviour profiles and account management','ملفات السلوك وإدارة الحسابات'],
 'Modèles du moteur de scoring IA — pondérations configurables':['AI scoring models — configurable weights','نماذج التقييم — أوزان قابلة للضبط'],
 'Alertes générées par l\'IA — Workflow analyste SOC':['AI-generated alerts — SOC analyst workflow','تنبيهات الذكاء الاصطناعي — عمل المحلل'],
 'Équipe de réponse aux incidents':['Incident response team','فريق الاستجابة للحوادث'],
 'Email':['Email','البريد الإلكتروني'],
 'Type':['Type','النوع'],
 'Description':['Description','الوصف'],
 'Active':['Active','مفعلة'],
 'Oui':['Yes','نعم'],
 'Non':['No','لا'],
 'Connexion hors plage horaire':['Off-hours login','اتصال خارج أوقات العمل'],
 'horaire':['time','التوقيت'],
 'Connexion hors de la plage habituelle de l\'utilisateur':['Login outside the user\'s usual hours','اتصال خارج الساعات المعتادة للمستخدم'],
 'Connexion entre #h et #h (heure locale)':['Login between #h and #h (local time)','اتصال بين # و# (التوقيت المحلي)'],
 'Pays à risque élevé':['High-risk country','بلد عالي الخطورة'],
 'géolocalisation':['geolocation','الموقع الجغرافي'],
 'Connexion depuis RU, CN, KP, IR, BY, SY':['Login from RU, CN, KP, IR, BY, SY','اتصال من RU, CN, KP, IR, BY, SY'],
 'Connexion depuis RU, CN, KP, IR, BY':['Login from RU, CN, KP, IR, BY','اتصال من RU, CN, KP, IR, BY'],
 'Brute force (> # échecs)':['Brute force (> # failures)','هجوم التخمين (أكثر من # محاولات)'],
 'comportement':['behaviour','السلوك'],
 'Plus de # tentatives d\'authentification échouées':['More than # failed login attempts','أكثر من # محاولات دخول فاشلة'],
 'Impossible travel':['Impossible travel','تنقل مستحيل'],
 'Deux connexions depuis pays différents en moins de #h':['Two logins from different countries in under #h','اتصالان من بلدين مختلفين في أقل من # ساعات'],
 'Deux connexions depuis pays différents en < #h':['Two logins from different countries in < #h','اتصالان من بلدين مختلفين في أقل من # ساعات'],
 'User agent suspect':['Suspicious user agent','متصفح مشبوه'],
 'User agent non-navigateur (curl, wget, Python…)':['Non-browser user agent (curl, wget, Python…)','أداة ليست متصفحا (curl, wget, Python…)'],
 'User agent non-navigateur (curl, wget, Python)':['Non-browser user agent (curl, wget, Python)','أداة ليست متصفحا (curl, wget, Python)'],
 'Session très courte (‹ # min)':['Very short session (‹ # min)','جلسة قصيرة جدا (أقل من # دقائق)'],
 'Accès et déconnexion quasi-immédiate après succès':['Almost immediate logout after success','خروج شبه فوري بعد الدخول'],
 'Accès et déconnexion quasi-immédiate':['Almost immediate logout','خروج شبه فوري'],
 'Tout risque':['All risk levels','كل مستويات الخطر'],
 'Critique ≥ #':['Critical ≥ #','حرج ≥ #'],
 'Élevé #–#':['High #–#','مرتفع #–#'],
 'Moyen #–#':['Medium #–#','متوسط #–#'],
 'Anomalies traitées':['Handled anomalies','الحالات المعالجة'],
 'senior':['senior','خبير'],
 'confirmé':['intermediate','متمرس'],
 'junior':['junior','مبتدئ'],
 'Senior':['Senior','خبير'],
 'Confirmé':['Intermediate','متمرس'],
 'Junior':['Junior','مبتدئ'],
 'Threat Hunting':['Threat Hunting','تعقب التهديدات'],
 'Réponse à incident':['Incident response','الاستجابة للحوادث'],
 'Pays (code ISO)':['Country (ISO code)','البلد (رمز ISO)'],
 'Tentatives échouées':['Failed attempts','المحاولات الفاشلة'],
 'Durée session (min)':['Session length (min)','مدة الجلسة (دقيقة)'],
 'User Agent':['User Agent','المتصفح'],
 'Nom complet':['Full name','الاسم الكامل'],
 'Heure début':['Start hour','ساعة البداية'],
 'Heure fin':['End hour','ساعة النهاية'],
 'Nom de la règle':['Rule name','اسم القاعدة'],
 'Horaire':['Time','التوقيت'],
 'Géolocalisation':['Geolocation','الموقع الجغرافي'],
 'Comportement':['Behaviour','السلوك'],
 'Poids (#–#)':['Weight (#–#)','الوزن (#–#)'],
 'Anomalie':['Anomaly','حالة شاذة'],
 'Analyste assigné':['Assigned analyst','المحلل المكلف'],
 '— Aucun —':['— None —','— لا أحد —'],
 'Commentaire':['Comment','تعليق'],
 'Détail':['Details','التفاصيل'],
 'Confirmer la suppression':['Confirm deletion','تأكيد الحذف'],
 'Vous êtes sur le point de supprimer':['You are about to delete','أنت على وشك حذف'],
 'Cette action est irréversible.':['This action cannot be undone.','لا يمكن التراجع عن هذا الإجراء.'],
 'Réduire le menu':['Collapse menu','طي القائمة'],
 '#h : # connexion(s)':['#h: # login(s)','الساعة #: # اتصال'],
 'Pays à risque':['Risky country','بلد خطر'],
 'Voir':['View','عرض'],
 'Modifier':['Edit','تعديل'],
 'Succes / echecs':['Success / failure','نجاح / فشل'],
 'Regles declenchees':['Triggered rules','القواعد المفعلة'],
 'Succes':['Success','نجاح'],
 'Echec':['Failure','فشل'],
 'Fermee':['Closed','مغلقة'],
 'Non assigne':['Unassigned','غير مكلف'],
 'Authentification réussie':['Signed in successfully','تم تسجيل الدخول'],
 'Chargement du tableau de bord…':['Loading the dashboard…','جار تحميل لوحة القيادة…'],
 'Vérification…':['Checking…','جار التحقق…'],
 'Bienvenue':['Welcome','مرحبا'],
 'Compte bloqué après # tentatives. Contactez votre administrateur SOC.':['Account locked after # attempts. Contact your SOC administrator.','تم قفل الحساب بعد # محاولات. اتصل بمسؤول المركز.'],
 'Compte bloqué — # tentatives échouées. Incident enregistré.':['Account locked — # failed attempts. Incident recorded.','تم قفل الحساب — # محاولات فاشلة. تم تسجيل الحادث.'],
 'Compte suspendu. Contactez votre administrateur.':['Account suspended. Contact your administrator.','الحساب موقوف. اتصل بالمسؤول.'],
 'Adresse email introuvable dans le système.':['Email address not found.','البريد الإلكتروني غير موجود.'],
 'Mot de passe incorrect. Tentative #/# enregistrée.':['Wrong password. Attempt #/# recorded.','كلمة المرور خاطئة. المحاولة #/# مسجلة.'],
 'Scoring IA terminé — # nouvelles anomalies, # mises à jour':['AI scoring done — # new anomalies, # updated','انتهى التقييم — # حالات جديدة، # محدثة'],
 'Données actualisées':['Data refreshed','تم تحديث البيانات'],
 'Accès réservé à l’administrateur':['Administrator only','للمسؤول فقط'],
 'Utilisateur, pays et IP sont requis':['User, country and IP are required','المستخدم والبلد وعنوان IP مطلوبة'],
 'Nom et email requis':['Name and email are required','الاسم والبريد مطلوبان'],
 'Mot de passe requis':['Password is required','كلمة المرور مطلوبة'],
 'Mot de passe : les caractères < et " sont interdits':['Password: the characters < and " are not allowed','كلمة المرور: الرمزان < و " ممنوعان'],
 'Cet email est déjà utilisé':['This email is already used','هذا البريد مستعمل'],
 'Le nom de la règle est requis':['The rule name is required','اسم القاعدة مطلوب'],
 'Connexion C# mise à jour':['Login C# updated','تم تحديث الاتصال C#'],
 'Connexion C# créée':['Login C# created','تم إنشاء الاتصال C#'],
 'Connexion C# supprimée':['Login C# deleted','تم حذف الاتصال C#'],
 'Connexion — C#':['Login — C#','الاتصال — C#'],
 'Anomalie A# mise à jour':['Anomaly A# updated','تم تحديث الحالة A#'],
 'Anomalie créée':['Anomaly created','تم إنشاء الحالة'],
 'Anomalie supprimée':['Anomaly deleted','تم حذف الحالة'],
 'Anomalie — A#':['Anomaly — A#','الحالة — A#'],
 'Règle mise à jour':['Rule updated','تم تحديث القاعدة'],
 'Règle créée':['Rule created','تم إنشاء القاعدة'],
 'Règle supprimée':['Rule deleted','تم حذف القاعدة'],
 'Utilisateur supprimé':['User deleted','تم حذف المستخدم'],
 'Analyste supprimé':['Analyst deleted','تم حذف المحلل'],
 'mis à jour':['updated','تم التحديث'],
 'créé':['created','تم الإنشاء']
};

/* Traduction : français, anglais, arabe */
const I18n = {
  lang: localStorage.getItem('cd_lang') || 'fr',

  // Traduire un texte français dans la langue choisie
  t(fr) {
    if (this.lang === 'fr') return fr;
    const i = this.lang === 'en' ? 0 : 1;
    if (DICO[fr]) return DICO[fr][i];

    // Texte avec des nombres : chercher avec # puis remettre les nombres
    const nombres = fr.match(/\d+/g) || [];
    const modele = DICO[fr.replace(/\d+/g, '#')];
    if (modele) {
      let texte = modele[i];
      nombres.forEach(n => { texte = texte.replace('#', n); });
      return texte;
    }

    // Texte avec un nom : "Modifier — X", "Bienvenue, X", "X créé"
    for (const debut of ['Modifier — ', 'Bienvenue, ']) {
      if (fr.startsWith(debut)) {
        const mot = debut.startsWith('Modifier') ? 'Modifier' : 'Bienvenue';
        return debut.replace(mot, DICO[mot][i]) + fr.slice(debut.length);
      }
    }
    for (const fin of ['mis à jour', 'créé']) {
      if (fr.endsWith(' ' + fin)) return fr.replace(fin, DICO[fin][i]);
    }
    return fr;
  },

  apply() {
    document.documentElement.lang = this.lang;
    document.documentElement.dir = this.lang === 'ar' ? 'rtl' : 'ltr';

    const elements = Array.from(document.body.querySelectorAll('*'));
    elements.unshift(document.body);
    for (const element of elements) {
      if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') continue;
      for (const n of element.childNodes) {
        if (n.nodeType !== 3) continue;                  // 3 = nœud texte
        if (n._fr === undefined) n._fr = n.nodeValue;    // garder le texte français
        const key = n._fr.trim();
        // Garder la valeur d'une option avant de traduire son texte
        if (element.tagName === 'OPTION' && !element.hasAttribute('value')) element.setAttribute('value', key);
        n.nodeValue = n._fr.replace(key, this.t(key));
      }
    }

    document.querySelectorAll('[placeholder]').forEach(e => {
      if (e._fr === undefined) e._fr = e.placeholder;
      e.placeholder = this.t(e._fr);
    });

    // Bulles d'aide (title)
    document.querySelectorAll('[title]').forEach(e => {
      if (e._titre === undefined) e._titre = e.title;
      e.title = this.t(e._titre);
    });
  }
};

/* Thème sombre / clair */
const Theme = {
  apply(name) {
    localStorage.setItem('cd_theme', name);
    document.documentElement.setAttribute('data-theme', name);
  },
  toggle() {
    const actuel = document.documentElement.getAttribute('data-theme');
    this.apply(actuel === 'dark' ? 'light' : 'dark');
  }
};

/* Rôles : seul l'administrateur peut créer, modifier et supprimer */
const Roles = {
  isAdmin() {
    const session = JSON.parse(localStorage.getItem('cyberdetect_last_login'));
    return session !== null && session.role === 'admin';
  },

  // Remplacer une méthode par une version qui vérifie le rôle
  guard(objet, nom) {
    const original = objet[nom];
    objet[nom] = (id) => {
      if (this.isAdmin()) original(id);
      else showToast('Accès réservé à l’administrateur', 'error');
    };
  },

  protect() {
    if (this.isAdmin()) document.body.classList.remove('readonly');
    else document.body.classList.add('readonly');

    [Connexions, Utilisateurs, Regles, Anomalies, Analystes].forEach(module => {
      this.guard(module, 'openCreate');
      this.guard(module, 'openEdit');
      this.guard(module, 'save');
      this.guard(module, 'delete');
    });
    this.guard(App, 'runScoring');
  }
};

/* Graphiques (bibliothèque externe Chart.js) */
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

  // Compter combien de fois chaque valeur apparaît
  count(values) {
    const total = {};
    for (const v of values) total[v] = (total[v] || 0) + 1;
    return total;
  }

  // Nom de l'analyste d'une anomalie
  analystName(anomalie) {
    const analyste = DB.analystes.find(x => x.id === anomalie.analyste_id);
    return analyste ? analyste.nom : 'Non assigne';
  }

  render() {
    if (!window.Chart) return;
    const text = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#8fa5c0';
    const grid = 'rgba(255,255,255,0.05)';
    const statusLabels = { ouverte: 'Ouverte', en_cours: 'En cours', fermee: 'Fermee' };

    const rawData = {
      'ch-doughnut': this.count(DB.anomalies.map(a => statusLabels[a.statut] || a.statut)),
      'ch-line':     this.count(DB.connexions.map(c => c.timestamp.slice(0, 10)).sort()),
      'ch-pie':      this.count(DB.connexions.map(c => c.succes ? 'Succes' : 'Echec')),
      'ch-radar':    this.count(DB.anomalies.reduce((acc, a) => acc.concat(a.regles_declenchees || []), [])),
      'ch-bar':      this.count(DB.anomalies.map(a => this.analystName(a)))
    };

    this.specs.forEach(s => {
      const canvas = document.getElementById(s.id);
      if (!canvas) return;
      if (this.items[s.id]) this.items[s.id].destroy();   // effacer l'ancien graphique

      const round   = s.type === 'doughnut' || s.type === 'pie';
      const isRadar = s.type === 'radar';
      const bgColor = s.colors || (round
        ? ['#00bfb3','#0090d1','#a29bfe','#ff9f43','#ff6b6b','#00b894']
        : 'rgba(0,191,179,0.2)');
      const bdColor = round ? 'transparent' : '#00bfb3';

      let scales = {};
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

      this.items[s.id] = new Chart(canvas, {
        type: s.type,
        data: {
          labels: Object.keys(rawData[s.id]).map(k => I18n.t(k)),
          datasets: [{
            label: I18n.t(s.title),
            data: Object.values(rawData[s.id]),
            backgroundColor: bgColor,
            borderColor: bdColor,
            borderWidth: round ? 0 : 2,
            fill: !round,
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
// Attendre que l'utilisateur arrête de taper avant de filtrer
function debounce(fn, delay) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const dashboard = document.querySelector('.app-layout');

  /* Only inject the language toolbar on the dashboard, not on login */
  if (dashboard) {
    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML = '<select aria-label="Langue"><option value="fr">FR</option><option value="en">EN</option><option value="ar">AR</option></select><button aria-label="Thème">◐</button>';
    const topbar = document.querySelector('.topbar-right');
    topbar.insertBefore(tools, topbar.firstChild);

    const select = tools.querySelector('select');
    select.value = I18n.lang;
    select.onchange = () => {
      I18n.lang = select.value;
      localStorage.setItem('cd_lang', I18n.lang);
      I18n.apply();
      if (charts) charts.render();
    };

    tools.querySelector('button').onclick = () => {
      Theme.toggle();
      if (charts) charts.render();
    };
  }

  Theme.apply(localStorage.getItem('cd_theme') || 'dark');

  let charts;
  if (dashboard) {
    Roles.protect();
    charts = new Charts();
    const render = Dashboard.render;
    Dashboard.render = () => { render(); charts.render(); };
    charts.render();
    document.getElementById('filter-connexions').oninput  = debounce(() => Connexions.render(), 300);
    document.getElementById('filter-utilisateurs').oninput = debounce(() => Utilisateurs.render(), 300);
    document.getElementById('filter-anomalies').oninput   = debounce(() => Anomalies.render(), 300);
    /* Re-render charts whenever a page is navigated to */
    const navigation = App.navigateTo;
    App.navigateTo = (page) => { navigation(page); charts.render(); };
  }

  // Retraduire quand le contenu de la page change
  let attente = false;
  new MutationObserver(() => {
    if (attente) return;
    attente = true;
    setTimeout(() => { attente = false; I18n.apply(); }, 16);
  }).observe(document.body, { childList: true, subtree: true });
  I18n.apply();
});
