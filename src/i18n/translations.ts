import type { Language } from '@/types/sanad';

export interface SanadTranslations {
  brand: string;
  appTitle: string;
  appDescription: string;
  nav: {
    demander: string;
    verifier: string;
    rediger: string;
  };
  models: {
    cloud: string;
    cloudDesc: string;
    local: string;
    localDesc: string;
    apiLive: string;
    apiDemo: string;
    corpusLiveStats: (issues: number, passages: number) => string;
  };
  home: {
    welcomePrefix: string;
    welcomeBrand: string;
    subtitleLine1: string;
    subtitleLine2: string;
    cards: {
      demander: { title: string; desc: string };
      verifier: { title: string; desc: string };
      rediger: { title: string; desc: string };
    };
  };
  sidebar: {
    tabs: {
      demander: string;
      verifier: string;
      rediger: string;
    };
    recentHeader: {
      demander: string;
      verifier: string;
      rediger: string;
    };
    newSession: string;
    deleteSession: string;
    userName: string;
    corpusBadge: string;
    inspectJson: string;
  };
  ask: {
    placeholder: string;
    sendAria: string;
    attachTooltip: string;
    thinking: string;
    waitSteps: [string, string, string];
    rephrase: string;
    coveredLabel: string;
    coveredTopics: string;
    suggestions: [string, string, string];
    emptyTitle: string;
    emptySub: string;
    liveRefusedText: string;
    liveRefusedMeta: string;
    liveVerifiedMeta: (n: number) => string;
    apiErrorPrefix: string;
  };
  proof: {
    title: string;
    tabScan: string;
    tabExcerpt: string;
    editionLabel: string;
    meta: {
      text: string;
      art: string;
      jo: string;
      date: string;
      page: string;
      passageId: string;
    };
    verifiedBadge: string;
    viewJoPage: string;
    copyRef: string;
    openPdf: string;
    closeModal: string;
    joHeader: string;
    artShort: string;
    artFull: string;
    verifiedPagePrefix: string;
    copied: string;
    liveExcerptTitle: string;
  };
  check: {
    title: string;
    fileMeta: string;
    uploadBtn: string;
    pasteToggle: string;
    pastePlaceholder: string;
    runAuditBtn: string;
    auditingLive: string;
    agentTrace: string;
    rerun: string;
    agentSteps: string[];
    illegal: string;
    missing: string;
    conform: string;
    sectionContraire: string;
    sectionManquant: string;
    inDoc: string;
    requirementLabel: string;
    citationLabel: string;
    sourceLink: string;
    proposedFix: string;
    accept: string;
    reject: string;
    accepted: string;
    rejected: string;
    undo: string;
    conformListLabel: string;
    copyFixed: string;
    copiedFixed: string;
    noAcceptedYet: string;
    noFindingsLive: string;
    liveFindingsMeta: (n: number) => string;
    apiErrorText: string;
  };
  draft: {
    briefTitle: string;
    docTypeLabel: string;
    docType: string;
    objetLabel: string;
    objetPlaceholder: string;
    generateBtn: string;
    generatingBtn: string;
    roleLabel: string;
    cityLabel: string;
    trialLabel: string;
    hoursLabel: string;
    salaryLabel: string;
    hint: string;
    copyText: string;
    docTitle: string;
    docSub: string;
    freeClause: string;
    warnTrial: string;
    warnHours: string;
    allOk: string;
    alertsCount: (n: number) => string;
    verifiedCount: (n: number) => string;
    defaultDocType: string;
    defaultObjet: string;
    defaultRole: string;
    defaultCity: string;
    defaultSalary: string;
    modeInteractive: string;
    modeGenerated: string;
    liveRefusedTitle: string;
    liveRefusedBody: string;
    sourcesUsed: string;
    unavailable501: string;
    apiErrorText: string;
  };
}

export const TRANSLATIONS: Record<Language, SanadTranslations> = {
  fr: {
    brand: 'Sanad',
    appTitle: 'Sanad — Assistant juridique pour le droit algérien',
    appDescription:
      'Sanad lit le Journal officiel pour vous, répond avec des citations vérifiées mot pour mot, vérifie vos contrats et rédige vos brouillons conformes.',
    nav: {
      demander: 'Demander',
      verifier: 'Vérifier',
      rediger: 'Rédiger',
    },
    models: {
      cloud: 'Cloud rapide',
      cloudDesc: 'Réponses rapides · Modèle Cloud',
      local: 'Local · Ollama',
      localDesc: 'Confidentiel · Exécution locale',
      apiLive: 'Backend connecté',
      apiDemo: 'Mode démo JORADP',
      corpusLiveStats: (issues, passages) =>
        `${issues.toLocaleString('fr-FR')} JO · ${passages.toLocaleString('fr-FR')} passages`,
    },
    home: {
      welcomePrefix: 'Bienvenue chez ',
      welcomeBrand: 'Sanad',
      subtitleLine1: 'Votre assistant juridique pour le droit algérien.',
      subtitleLine2:
        "Sanad lit le Journal officiel pour vous et cite toujours l'article, avec un lien vers la page du PDF officiel.",
      cards: {
        demander: {
          title: 'Demandez',
          desc: "Posez une question en français ou en arabe. Sanad répond en quelques phrases et montre l'article qui le prouve.",
        },
        verifier: {
          title: 'Vérifiez',
          desc: 'Déposez un contrat. Sanad le compare clause par clause au droit en vigueur et propose une correction.',
        },
        rediger: {
          title: 'Rédigez',
          desc: 'Remplissez quelques champs. Sanad rédige un brouillon dont chaque clause est appuyée par un texte.',
        },
      },
    },
    sidebar: {
      tabs: {
        demander: 'Demandé',
        verifier: 'Vérifié',
        rediger: 'Rédigé',
      },
      recentHeader: {
        demander: 'Chats Récents',
        verifier: 'Audits Récents',
        rediger: 'Brouillons Récents',
      },
      newSession: 'Nouveau',
      deleteSession: 'Supprimer',
      userName: 'Ibtissem',
      corpusBadge: 'JORADP 2020 – nov. 2026 · 1 842 textes',
      inspectJson: 'Inspecter answers.json',
    },
    ask: {
      placeholder: 'Posez une question de droit algérien…',
      sendAria: 'Envoyer la question',
      attachTooltip: 'Déposer un contrat à vérifier (.txt, .pdf, .docx)',
      thinking: 'Recherche dans le Journal officiel…',
      waitSteps: [
        'Analyse de la question juridique',
        'Recherche FTS dans les textes du JORADP',
        'Vérification mot pour mot des citations',
      ],
      rephrase: 'Reformuler la question',
      coveredLabel: 'Voir les thèmes couverts',
      coveredTopics:
        'Relations de travail · Période d’essai · Durée du travail & congés · Commerce · Famille · Procédure civile · Marchés publics (hors actifs numériques)',
      suggestions: [
        'Combien de jours de congé annuel ?',
        'Quelle est la durée légale du travail ?',
        "Peut-on rompre le contrat pendant l'essai ?",
      ],
      emptyTitle: 'Nouvelle consultation juridique',
      emptySub:
        'Posez votre question sur le droit algérien. Chaque réponse est appuyée par un article vérifié du Journal officiel.',
      liveRefusedText:
        "Pas de réponse dans le corpus. Aucun texte vérifié dans la base du Journal officiel ne permet de répondre de façon fiable à cette question.",
      liveRefusedMeta: '0 texte pertinent dans le corpus',
      liveVerifiedMeta: (n) =>
        `${n} ${n > 1 ? 'citations vérifiées' : 'citation vérifiée'} mot pour mot · API JORADP`,
      apiErrorPrefix: 'Erreur serveur backend',
    },
    proof: {
      title: 'Preuve et source officielle',
      tabScan: 'Page du JO',
      tabExcerpt: 'Texte exact',
      editionLabel: 'Édition',
      meta: {
        text: 'Texte',
        art: 'Article',
        jo: 'JO n°',
        date: 'Publication',
        page: 'Page',
        passageId: 'Passage ID',
      },
      verifiedBadge: 'Citation vérifiée mot pour mot',
      viewJoPage: 'Voir la page du JO',
      copyRef: 'Copier la référence',
      openPdf: 'Ouvrir le PDF officiel',
      closeModal: 'Fermer',
      joHeader: 'Journal officiel de la République algérienne',
      artShort: 'art.',
      artFull: 'Article',
      verifiedPagePrefix: 'Passage vérifié mot pour mot dans le PDF officiel, page',
      copied: 'Copié dans le presse-papiers',
      liveExcerptTitle: 'Extrait officiel vérifié',
    },
    check: {
      title: 'Vérification contre le droit en vigueur',
      fileMeta: '3 pages · 11 clauses · analysé à l’instant',
      uploadBtn: 'Déposer un document',
      pasteToggle: 'Coller / éditer le texte du contrat',
      pastePlaceholder:
        'Collez ici le texte complet de votre contrat ou règlement (Article 1…, Article 2…) pour l’auditer contre le droit algérien…',
      runAuditBtn: 'Vérifier ce document',
      auditingLive: 'Analyse juridique en cours via le backend (peut prendre 1 à 2 min)…',
      agentTrace: 'ÉTAPES DE L’AGENT',
      rerun: 'Relancer',
      agentSteps: [
        'Lecture du document · extraction des clauses',
        'Identification du cadre juridique applicable',
        'Recherche FTS dans le corpus du Journal officiel',
        'Comparaison clause par clause (contraires & manquants)',
        'Génération des corrections vérifiées',
      ],
      illegal: 'Contraire à la loi',
      missing: 'Manquant',
      conform: 'Conforme',
      sectionContraire: 'Clauses contraires à la loi',
      sectionManquant: 'Exigences légales manquantes',
      inDoc: 'Dans le document',
      requirementLabel: 'Exigence légale',
      citationLabel: 'Citation officielle',
      sourceLink: 'Voir la source (PDF)',
      proposedFix: 'CORRECTION PROPOSÉE',
      accept: 'Accepter',
      reject: 'Rejeter',
      accepted: 'Correction acceptée',
      rejected: 'Rejetée · clause conservée',
      undo: 'Annuler',
      conformListLabel: 'clauses conformes',
      copyFixed: 'Copier le contrat corrigé',
      copiedFixed: 'Contrat corrigé copié !',
      noAcceptedYet: 'Contrat avec corrections proposées copié !',
      noFindingsLive:
        'Aucune contradiction ni exigence manquante détectée par rapport aux articles retrouvés dans le corpus.',
      liveFindingsMeta: (n) => `Audit API en direct · ${n} ${n > 1 ? 'constats' : 'constat'}`,
      apiErrorText: 'Impossible de finaliser l’audit via le backend.',
    },
    draft: {
      briefTitle: 'PARAMÈTRES DU BRIEF',
      docTypeLabel: 'Type de document',
      docType: 'Contrat de travail · CDI',
      objetLabel: 'Objet / consigne',
      objetPlaceholder: 'Ex. : Période d’essai, durée hebdomadaire, congés annuels et droits du salarié…',
      generateBtn: 'Rédiger via API',
      generatingBtn: 'Rédaction en cours…',
      roleLabel: 'Poste',
      cityLabel: 'Lieu de travail',
      trialLabel: 'Essai (mois)',
      hoursLabel: 'Heures / sem.',
      salaryLabel: 'Salaire mensuel brut',
      hint: 'Astuce : testez 9 mois d’essai ou 45 h/sem. pour l’alerte en direct, ou cliquez sur « Rédiger via API » pour générer un brouillon sourcé par le backend.',
      copyText: 'Copier le texte',
      docTitle: 'Contrat de travail à durée indéterminée',
      docSub: 'Brouillon généré · SARL Exemple Numérique',
      freeClause: 'Clause libre',
      warnTrial: 'Dépasse 6 mois',
      warnHours: 'Au-delà de 40 h',
      allOk: 'Toutes les obligations sont sourcées',
      alertsCount: (n) => `${n} ${n > 1 ? 'alertes' : 'alerte'} : clause contraire à la loi`,
      verifiedCount: (n) => `${n} citations vérifiées`,
      defaultDocType: 'Contrat de travail à durée indéterminée (CDI)',
      defaultObjet:
        'Contrat de travail algérien précisant la période d’essai, la durée légale hebdomadaire, le congé annuel rémunéré et la protection des droits du salarié.',
      defaultRole: 'Développeur web',
      defaultCity: 'Oran',
      defaultSalary: '85 000 DA',
      modeInteractive: 'Aperçu interactif CDI',
      modeGenerated: 'Document généré (API)',
      liveRefusedTitle: 'Rédaction refusée par le moteur de vérification',
      liveRefusedBody:
        'Les passages trouvés dans le corpus du Journal officiel ne permettent pas de rédiger ce document avec des citations vérifiées. Reformulez le type ou l’objet.',
      sourcesUsed: 'Sources officielles citées',
      unavailable501: 'Le module de rédaction backend (src/draft.py) n’est pas déployé sur ce serveur (HTTP 501).',
      apiErrorText: 'Erreur lors de la génération via le backend.',
    },
  },
  ar: {
    brand: 'سند',
    appTitle: 'سند — مساعدكم القانوني للقانون الجزائري',
    appDescription:
      'يقرأ سند الجريدة الرسمية نيابةً عنكم، ويجيب باستشهادات مطابقة حرفيًا، ويدقّق عقودكم ويحرّر مسودّات مطابقة للقانون.',
    nav: {
      demander: 'اسأل',
      verifier: 'تحقّق',
      rediger: 'حرّر',
    },
    models: {
      cloud: 'سحابي سريع',
      cloudDesc: 'إجابات سريعة · نموذج سحابي',
      local: 'محلي · Ollama',
      localDesc: 'خصوصية عالية · تشغيل محلي',
      apiLive: 'الخادم متصل',
      apiDemo: 'وضع عرض الجريدة الرسمية',
      corpusLiveStats: (issues, passages) =>
        `${issues.toLocaleString('ar-DZ')} عدد · ${passages.toLocaleString('ar-DZ')} فقرة`,
    },
    home: {
      welcomePrefix: 'مرحبًا بكم في ',
      welcomeBrand: 'سند',
      subtitleLine1: 'مساعدكم القانوني للقانون الجزائري.',
      subtitleLine2:
        'يقرأ سند الجريدة الرسمية نيابةً عنكم ويستشهد دائمًا بالمادة القانونية، مع رابط مباشر نحو صفحة ملف PDF الرسمي.',
      cards: {
        demander: {
          title: 'اسأل',
          desc: 'اطرح سؤالًا بالفرنسية أو العربية. يجيب سند في بضع جمل ويعرض المادة القانونية التي تثبت ذلك.',
        },
        verifier: {
          title: 'تحقّق',
          desc: 'أودِع عقدًا. يقارنه سند بندًا بندًا مع القانون الساري المفعول ويقترح عليك التصحيح المناسب.',
        },
        rediger: {
          title: 'حرّر',
          desc: 'املأ بضعة حقول فقط. يحرّر سند مسودّة عقد يكون فيها كلّ بند مدعومًا بنصّ قانوني رسمي.',
        },
      },
    },
    sidebar: {
      tabs: {
        demander: 'المسائل',
        verifier: 'التدقيقات',
        rediger: 'المحرّرات',
      },
      recentHeader: {
        demander: 'المحادثات الأخيرة',
        verifier: 'التدقيقات الأخيرة',
        rediger: 'المسودّات الأخيرة',
      },
      newSession: 'جديد',
      deleteSession: 'حذف',
      userName: 'ابتسام',
      corpusBadge: 'الجريدة الرسمية 2020 – نوفمبر 2026 · 1842 نصًا',
      inspectJson: 'معاينة answers.json',
    },
    ask: {
      placeholder: 'اطرح سؤالًا في القانون الجزائري…',
      sendAria: 'إرسال السؤال',
      attachTooltip: 'إيداع عقد للتدقيق (.txt, .pdf, .docx)',
      thinking: 'جارٍ البحث في الجريدة الرسمية…',
      waitSteps: [
        'تحليل السؤال القانوني',
        'البحث النصي في قاعدة الجريدة الرسمية',
        'التحقّق الحرفي من الاستشهادات',
      ],
      rephrase: 'إعادة صياغة السؤال',
      coveredLabel: 'عرض المواضيع المشمولة',
      coveredTopics:
        'علاقات العمل · الفترة التجريبية · مدّة العمل والعطل · التجارة · الأسرة · الإجراءات المدنية · الصفقات العمومية (باستثناء الأصول الرقمية)',
      suggestions: [
        'كم عدد أيام العطلة السنوية؟',
        'ما هي المدّة القانونية للعمل؟',
        'هل يمكن فسخ العقد خلال الفترة التجريبية؟',
      ],
      emptyTitle: 'استشارة قانونية جديدة',
      emptySub:
        'اطرح سؤالك حول القانون الجزائري. كلّ إجابة مدعومة بمادة قانونية موثّقة من الجريدة الرسمية.',
      liveRefusedText:
        'لا توجد إجابة موثّقة في المجموعة. لم يُعثر على نصّ في الجريدة الرسمية يسمح بالإجابة الموثوقة عن هذا السؤال.',
      liveRefusedMeta: '0 نص ذو صلة في المجموعة',
      liveVerifiedMeta: (n) => `${n} استشهادات مطابقة حرفيًا · خادم الجريدة الرسمية`,
      apiErrorPrefix: 'خطأ في الاتصال بالخادم',
    },
    proof: {
      title: 'الدليل والمصدر الرسمي',
      tabScan: 'صفحة الجريدة',
      tabExcerpt: 'النصّ الحرفي',
      editionLabel: 'الطبعة',
      meta: {
        text: 'النصّ',
        art: 'المادة',
        jo: 'الجريدة رقم',
        date: 'تاريخ النشر',
        page: 'الصفحة',
        passageId: 'معرّف المقطع',
      },
      verifiedBadge: 'استشهاد مطابق حرفيًا',
      viewJoPage: 'عرض صفحة الجريدة الرسمية',
      copyRef: 'نسخ المرجع',
      openPdf: 'فتح ملف PDF الرسمي',
      closeModal: 'إغلاق',
      joHeader: 'الجريدة الرسمية للجمهورية الجزائرية',
      artShort: 'المادة',
      artFull: 'المادة',
      verifiedPagePrefix: 'المقطع مطابق حرفيًا لما ورد في ملف PDF الرسمي، الصفحة',
      copied: 'تم النسخ إلى الحافظة',
      liveExcerptTitle: 'مقتطف رسمي موثّق',
    },
    check: {
      title: 'تدقيق الوثيقة وفق القانون الساري',
      fileMeta: '3 صفحات · 11 بندًا · حُلّل للتو',
      uploadBtn: 'إيداع وثيقة',
      pasteToggle: 'لصق أو تعديل نصّ العقد',
      pastePlaceholder:
        'الصق هنا النصّ الكامل للعقد أو النظام الداخلي (المادة 1…، المادة 2…) لتدقيقه وفق القانون الجزائري…',
      runAuditBtn: 'تدقيق هذه الوثيقة',
      auditingLive: 'جارٍ التدقيق القانوني عبر الخادم (قد يستغرق دقيقة إلى دقيقتين)…',
      agentTrace: 'مراحل عمل الوكيل',
      rerun: 'إعادة التحليل',
      agentSteps: [
        'قراءة الوثيقة · استخراج البنود',
        'تحديد الإطار القانوني المطبق',
        'البحث في نصوص الجريدة الرسمية',
        'مقارنة بندًا بندًا (المخالفات والنقائص)',
        'اقتراح التصحيحات الموثّقة',
      ],
      illegal: 'مخالف للقانون',
      missing: 'ناقص',
      conform: 'مطابق',
      sectionContraire: 'بنود مخالفة للقانون',
      sectionManquant: 'متطلبات قانونية ناقصة',
      inDoc: 'في الوثيقة',
      requirementLabel: 'المتطلّب القانوني',
      citationLabel: 'النصّ الرسمي المستشهد به',
      sourceLink: 'فتح المصدر (PDF)',
      proposedFix: 'التصحيح المقترح',
      accept: 'قبول',
      reject: 'رفض',
      accepted: 'تم قبول التصحيح',
      rejected: 'مرفوض · أُبقي على البند',
      undo: 'تراجع',
      conformListLabel: 'بنود مطابقة',
      copyFixed: 'نسخ العقد المصحّح',
      copiedFixed: 'تم نسخ العقد المصحّح!',
      noAcceptedYet: 'تم نسخ العقد بالتصحيحات المقترحة!',
      noFindingsLive:
        'لم تُكتشف أي مخالفة أو متطلّب ناقص مقارنة بالمواد القانونية المعتمدة في المجموعة.',
      liveFindingsMeta: (n) => `تدقيق مباشر عبر الخادم · ${n} ملاحظات`,
      apiErrorText: 'تعذّر إتمام التدقيق عبر الخادم.',
    },
    draft: {
      briefTitle: 'معطيات العقد',
      docTypeLabel: 'نوع الوثيقة',
      docType: 'عقد عمل · مدّة غير محدّدة',
      objetLabel: 'الموضوع / التعليمات',
      objetPlaceholder: 'مثال: الفترة التجريبية، مدّة العمل الأسبوعية، العطلة السنوية وحقوق العامل…',
      generateBtn: 'توليد عبر الخادم',
      generatingBtn: 'جارٍ التحرير…',
      roleLabel: 'المنصب',
      cityLabel: 'مكان العمل',
      trialLabel: 'التجربة (أشهر)',
      hoursLabel: 'ساعات / أسبوع',
      salaryLabel: 'الأجر الشهري الإجمالي',
      hint: 'تلميح: جرّب 9 أشهر تجربة أو 45 ساعة/أسبوع للتنبيه الفوري، أو اضغط «توليد عبر الخادم» لتحرير مسودّة موثّقة.',
      copyText: 'نسخ النصّ',
      docTitle: 'عقد عمل لمدّة غير محدّدة',
      docSub: 'مسودّة مُولَّدة · شركة «مثال الرقمية» ذ.م.م',
      freeClause: 'بند حرّ',
      warnTrial: 'يتجاوز 6 أشهر',
      warnHours: 'يتجاوز 40 ساعة',
      allOk: 'جميع الالتزامات موثّقة بمصادرها',
      alertsCount: (n) => `${n} ${n > 1 ? 'تنبيهات' : 'تنبيه'} : بند مخالف للقانون`,
      verifiedCount: (n) => `${n} استشهادات موثّقة`,
      defaultDocType: 'عقد عمل لمدّة غير محدّدة',
      defaultObjet:
        'عقد عمل جزائري يحدّد الفترة التجريبية، والمدّة القانونية الأسبوعية للعمل، والعطلة السنوية مدفوعة الأجر وحماية حقوق العامل.',
      defaultRole: 'مطوّر ويب',
      defaultCity: 'وهران',
      defaultSalary: '85 000 دج',
      modeInteractive: 'المعاينة التفاعلية',
      modeGenerated: 'الوثيقة المُولّدة (API)',
      liveRefusedTitle: 'تعذّر التحرير من طرف محرّك التحقّق',
      liveRefusedBody:
        'لم تسمح المقاطع المستخرجة من الجريدة الرسمية بتحرير هذه الوثيقة باستشهادات موثّقة. حاول توضيح نوع الوثيقة أو موضوعها.',
      sourcesUsed: 'المصادر القانونية المستشهد بها',
      unavailable501: 'وحدة التحرير غير مفعّلة على الخادم حاليًا (HTTP 501).',
      apiErrorText: 'حدث خطأ أثناء التحرير عبر الخادم.',
    },
  },
};
