import type { Language } from '@/types/sanad';

/** 8000 -> "8 000" (déterministe : même rendu serveur et client). */
const groupDigits = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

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
    sourcesLabel: string;
    unavailable: string;
    refusedMeta: string;
    refused: string;
    suggestions: [string, string, string];
    emptyTitle: string;
    emptySub: string;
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
    };
    verifiedBadge: string;
    livePlaceholder: string;
    passageId: string;
    inspectPassage: string;
    passageMeta: string;
    passageNotFound: string;
    viewJoPage: string;
    copyRef: string;
    openPdf: string;
    closeModal: string;
    joHeader: string;
    artShort: string;
    artFull: string;
    verifiedPagePrefix: string;
    copied: string;
  };
  check: {
    title: string;
    noFile: string;
    analyzing: string;
    resultsMeta: (n: number) => string;
    truncatedNotice: (chars: number, clauses: number) => string;
    uploadBtn: string;
    agentTrace: string;
    rerun: string;
    agentSteps: string[];
    stepDetails: {
      read: (n: number) => string;
      clauses: (n: number) => string;
      articles: (n: number) => string;
      findings: (n: number) => string;
      fixes: (n: number) => string;
    };
    illegal: string;
    missing: string;
    conform: string;
    inDoc: string;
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
    empty: string;
    unavailable: string;
  };
  coverage: {
    title: string;
    supported: string;
    noConflict: string;
    contradicted: string;
    missing: string;
    flagged: string;
    passages: string;
    insufficient: string;
    empty: string;
  };
  collection: {
    title: string;
    issues: string;
    textes: string;
    articles: string;
    passages: string;
    languages: string;
    period: string;
    source: string;
    loading: string;
  };
  draft: {
    briefTitle: string;
    docType: string;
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
    planCount: (n: number) => string;
    defaultRole: string;
    defaultCity: string;
    defaultSalary: string;
    generate: string;
    generating: string;
    emptyDraft: string;
    noSources: string;
    unavailable: string;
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
      attachTooltip: 'Déposer un contrat à vérifier (.pdf, .docx)',
      thinking: 'Recherche dans le Journal officiel…',
      waitSteps: [
        'Analyse de la question juridique',
        'Recherche dans 1 842 textes du JORADP',
        'Vérification mot pour mot des citations',
      ],
      rephrase: 'Reformuler la question',
      coveredLabel: 'Voir les thèmes couverts',
      coveredTopics:
        'Journal officiel 2020–2026 : délais de recours · sanctions · agréments · fonction publique · marchés publics · procédure administrative',
      sourcesLabel: 'Sources citées · cliquez pour ouvrir le Journal officiel',
      unavailable:
        'Le service de recherche est indisponible. Vérifiez que le backend est démarré, puis réessayez.',
      refusedMeta: 'Aucun texte pertinent trouvé dans le Journal officiel',
      refused:
        "Je ne peux pas répondre de façon fiable : aucun article du Journal officiel ne permet d'appuyer cette réponse. Je n'affirme rien sans texte à citer.",
      suggestions: [
        'Quel est le délai de recours ?',
        'Quelles sanctions sont prévues ?',
        "Quelles sont les conditions d'agrément ?",
      ],
      emptyTitle: 'Nouvelle consultation juridique',
      emptySub:
        'Posez votre question sur le droit algérien. Chaque réponse est appuyée par un article vérifié du Journal officiel.',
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
      },
      verifiedBadge: 'Citation vérifiée mot pour mot',
      livePlaceholder:
        'Posez une question : chaque article cité s’affichera ici avec sa page du Journal officiel.',
      passageId: 'Passage',
      inspectPassage: 'Inspecter le passage',
      passageMeta: 'Métadonnées du passage',
      passageNotFound: 'Passage introuvable dans la collection.',
      viewJoPage: 'Voir la page du JO',
      copyRef: 'Copier la référence',
      openPdf: 'Ouvrir le PDF officiel',
      closeModal: 'Fermer',
      joHeader: 'Journal officiel de la République algérienne',
      artShort: 'art.',
      artFull: 'Article',
      verifiedPagePrefix: 'Passage vérifié mot pour mot dans le PDF officiel, page',
      copied: 'Copié dans le presse-papiers',
    },
    check: {
      title: 'Vérification contre le droit en vigueur',
      noFile: 'Aucun document',
      analyzing: 'analyse en cours…',
      resultsMeta: (n) => `${n} constat${n > 1 ? 's' : ''}`,
      truncatedNotice: (chars, clauses) =>
        `Analyse limitée aux ${groupDigits(chars)} premiers caractères (${clauses} clause${
          clauses > 1 ? 's' : ''
        }) : le reste du document n’a pas été vérifié.`,
      uploadBtn: 'Déposer un document',
      agentTrace: 'ÉTAPES DE L’AGENT',
      rerun: 'Relancer',
      agentSteps: [
        'Lecture et extraction du texte du document',
        'Identification des clauses à vérifier',
        'Recherche des articles pertinents au Journal officiel',
        'Comparaison clause par clause au droit en vigueur',
        'Rédaction des constats et des corrections proposées',
      ],
      stepDetails: {
        read: (n) => `${n} caractères`,
        clauses: (n) => `${n} clause${n > 1 ? 's' : ''}`,
        articles: (n) => `${n} article${n > 1 ? 's' : ''}`,
        findings: (n) => `${n} constat${n > 1 ? 's' : ''}`,
        fixes: (n) => `${n} correction${n > 1 ? 's' : ''}`,
      },
      illegal: 'Contraire à la loi',
      missing: 'Manquant',
      conform: 'Sans écart détecté',
      inDoc: 'Dans le document',
      proposedFix: 'CORRECTION PROPOSÉE',
      accept: 'Accepter',
      reject: 'Rejeter',
      accepted: 'Correction acceptée',
      rejected: 'Rejetée · clause conservée',
      undo: 'Annuler',
      conformListLabel: 'clauses sans écart détecté',
      copyFixed: 'Copier le contrat corrigé',
      copiedFixed: 'Contrat corrigé copié !',
      noAcceptedYet: 'Contrat avec corrections proposées copié !',
      empty: 'Aucun document analysé. Importez un contrat (PDF, DOCX ou TXT) pour lancer l’audit.',
      unavailable:
        'L’audit est indisponible : vérifiez que le backend est démarré, puis réessayez.',
    },
    coverage: {
      title: 'Couverture des preuves',
      supported: 'Appuyé par un article',
      noConflict: 'Sans écart détecté',
      contradicted: 'Contredit par la loi',
      missing: 'Manquant',
      flagged: 'À vérifier',
      passages: 'Passages sources',
      insufficient: 'Preuve insuffisante',
      empty: 'Aucune preuve à afficher pour le moment.',
    },
    collection: {
      title: 'Collection Journal officiel',
      issues: 'numéros',
      textes: 'textes',
      articles: 'articles',
      passages: 'passages',
      languages: 'langues',
      period: 'période',
      source: 'source officielle',
      loading: 'Chargement des statistiques…',
    },
    draft: {
      briefTitle: 'PARAMÈTRES DU BRIEF',
      docType: 'Contrat de travail · CDI',
      roleLabel: 'Poste',
      cityLabel: 'Lieu de travail',
      trialLabel: 'Essai (mois)',
      hoursLabel: 'Heures / sem.',
      salaryLabel: 'Salaire mensuel brut',
      hint: 'Le brouillon est rédigé à partir du Journal officiel : chaque clause doit être appuyée par un article.',
      copyText: 'Copier le texte',
      docTitle: 'Contrat de travail à durée indéterminée',
      docSub: 'Brouillon généré · SARL Exemple Numérique',
      freeClause: 'Clause libre',
      warnTrial: 'Dépasse 6 mois',
      warnHours: 'Au-delà de 40 h',
      allOk: 'Toutes les obligations sont sourcées',
      alertsCount: (n) => `${n} ${n > 1 ? 'alertes' : 'alerte'} : clause contraire à la loi`,
      verifiedCount: (n) => `${n} citations vérifiées`,
      planCount: (n) => `plan · ${n} point${n > 1 ? 's' : ''}`,
      defaultRole: 'Développeur web',
      defaultCity: 'Oran',
      defaultSalary: '85 000 DA',
      generate: 'Rédiger le contrat',
      generating: 'Rédaction en cours…',
      emptyDraft:
        'Renseignez le brief puis lancez la rédaction : chaque clause sera sourcée dans le Journal officiel.',
      noSources:
        'Le corpus ne contient pas assez d’articles pour rédiger ce document de façon sourcée.',
      unavailable:
        'La rédaction est indisponible : vérifiez que le backend est démarré, puis réessayez.',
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
      attachTooltip: 'إيداع عقد للتدقيق (.pdf, .docx)',
      thinking: 'جارٍ البحث في الجريدة الرسمية…',
      waitSteps: [
        'تحليل السؤال القانوني',
        'البحث في 1842 نصًا من الجريدة الرسمية',
        'التحقّق الحرفي من الاستشهادات',
      ],
      rephrase: 'إعادة صياغة السؤال',
      coveredLabel: 'عرض المواضيع المشمولة',
      coveredTopics:
        'الجريدة الرسمية 2020–2026: آجال الطعن · العقوبات · الاعتمادات · الوظيفة العمومية · الصفقات العمومية · الإجراءات الإدارية',
      sourcesLabel: 'المصادر المستشهد بها · انقر لفتح الجريدة الرسمية',
      unavailable: 'خدمة البحث غير متاحة. تأكد من تشغيل الخادم ثم أعد المحاولة.',
      refusedMeta: 'لم يُعثر على أي نصّ ذي صلة في الجريدة الرسمية',
      refused:
        'لا يمكنني الإجابة بشكل موثوق: لا توجد مادة في الجريدة الرسمية تدعم هذه الإجابة، ولا أؤكّد أيّ معلومة دون نصّ أستند إليه.',
      suggestions: [
        'ما هي مدة الطعن؟',
        'ما هي العقوبات المقررة؟',
        'ما هي شروط الاعتماد؟',
      ],
      emptyTitle: 'استشارة قانونية جديدة',
      emptySub:
        'اطرح سؤالك حول القانون الجزائري. كلّ إجابة مدعومة بمادة قانونية موثّقة من الجريدة الرسمية.',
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
      },
      verifiedBadge: 'استشهاد مطابق حرفيًا',
      livePlaceholder:
        'اطرح سؤالًا: ستظهر هنا كل مادة مستشهد بها مع صفحتها من الجريدة الرسمية.',
      passageId: 'المقطع',
      inspectPassage: 'فحص المقطع',
      passageMeta: 'بيانات المقطع',
      passageNotFound: 'المقطع غير موجود في المجموعة.',
      viewJoPage: 'عرض صفحة الجريدة الرسمية',
      copyRef: 'نسخ المرجع',
      openPdf: 'فتح ملف PDF الرسمي',
      closeModal: 'إغلاق',
      joHeader: 'الجريدة الرسمية للجمهورية الجزائرية',
      artShort: 'المادة',
      artFull: 'المادة',
      verifiedPagePrefix: 'المقطع مطابق حرفيًا لما ورد في ملف PDF الرسمي، الصفحة',
      copied: 'تم النسخ إلى الحافظة',
    },
    check: {
      title: 'تدقيق الوثيقة وفق القانون الساري',
      noFile: 'لا يوجد مستند',
      analyzing: 'جارٍ التحليل…',
      resultsMeta: (n) => `${n} ملاحظة`,
      truncatedNotice: (chars, clauses) =>
        `تمّت مراجعة أول ${groupDigits(chars)} حرفًا فقط (${clauses} بندًا)؛ لم تُدقَّق بقية الوثيقة.`,
      uploadBtn: 'إيداع وثيقة',
      agentTrace: 'مراحل عمل الوكيل',
      rerun: 'إعادة التحليل',
      agentSteps: [
        'قراءة نصّ الوثيقة واستخراجه',
        'تحديد البنود الواجب تدقيقها',
        'البحث عن المواد ذات الصلة في الجريدة الرسمية',
        'مقارنة كل بند بالقانون الساري',
        'صياغة الملاحظات والتصحيحات المقترحة',
      ],
      stepDetails: {
        read: (n) => `${n} حرفًا`,
        clauses: (n) => `${n} بندًا`,
        articles: (n) => `${n} مادة`,
        findings: (n) => `${n} ملاحظة`,
        fixes: (n) => `${n} تصحيحًا`,
      },
      illegal: 'مخالف للقانون',
      missing: 'ناقص',
      conform: 'دون تعارض ظاهر',
      inDoc: 'في الوثيقة',
      proposedFix: 'التصحيح المقترح',
      accept: 'قبول',
      reject: 'رفض',
      accepted: 'تم قبول التصحيح',
      rejected: 'مرفوض · أُبقي على البند',
      undo: 'تراجع',
      conformListLabel: 'بنود دون تعارض ظاهر',
      copyFixed: 'نسخ العقد المصحّح',
      copiedFixed: 'تم نسخ العقد المصحّح!',
      noAcceptedYet: 'تم نسخ العقد بالتصحيحات المقترحة!',
      empty: 'لم يُحلَّل أي مستند. استوردوا عقدًا (PDF أو DOCX أو TXT) لبدء التدقيق.',
      unavailable: 'التدقيق غير متاح: تأكدوا من تشغيل الخادم ثم أعيدوا المحاولة.',
    },
    coverage: {
      title: 'تغطية الأدلة',
      supported: 'مدعوم بمادة قانونية',
      noConflict: 'دون تعارض ظاهر',
      contradicted: 'مخالف للقانون',
      missing: 'ناقص',
      flagged: 'يحتاج تحقّقًا',
      passages: 'المقاطع المصدرية',
      insufficient: 'دليل غير كافٍ',
      empty: 'لا توجد أدلة لعرضها حاليًا.',
    },
    collection: {
      title: 'مجموعة الجريدة الرسمية',
      issues: 'عددًا',
      textes: 'نصًا',
      articles: 'مادة',
      passages: 'مقطعًا',
      languages: 'لغتان',
      period: 'الفترة',
      source: 'المصدر الرسمي',
      loading: 'جارٍ تحميل الإحصائيات…',
    },
    draft: {
      briefTitle: 'معطيات العقد',
      docType: 'عقد عمل · مدّة غير محدّدة',
      roleLabel: 'المنصب',
      cityLabel: 'مكان العمل',
      trialLabel: 'التجربة (أشهر)',
      hoursLabel: 'ساعات / أسبوع',
      salaryLabel: 'الأجر الشهري الإجمالي',
      hint: 'تُصاغ المسودّة انطلاقًا من الجريدة الرسمية: كل بند يجب أن يستند إلى مادة قانونية.',
      copyText: 'نسخ النصّ',
      docTitle: 'عقد عمل لمدّة غير محدّدة',
      docSub: 'مسودّة مُولَّدة · شركة «مثال الرقمية» ذ.م.م',
      freeClause: 'بند حرّ',
      warnTrial: 'يتجاوز 6 أشهر',
      warnHours: 'يتجاوز 40 ساعة',
      allOk: 'جميع الالتزامات موثّقة بمصادرها',
      alertsCount: (n) => `${n} ${n > 1 ? 'تنبيهات' : 'تنبيه'} : بند مخالف للقانون`,
      verifiedCount: (n) => `${n} استشهادات موثّقة`,
      planCount: (n) => `خطة · ${n} نقطة`,
      defaultRole: 'مطوّر ويب',
      defaultCity: 'وهران',
      defaultSalary: '85 000 دج',
      generate: 'صياغة العقد',
      generating: 'جارٍ الصياغة…',
      emptyDraft:
        'املأوا معطيات العقد ثم ابدأوا الصياغة: كل بند سيُوثَّق من الجريدة الرسمية.',
      noSources:
        'لا تتضمن المجموعة مواد كافية لصياغة هذا المستند بمصادر موثوقة.',
      unavailable: 'الصياغة غير متاحة: تأكدوا من تشغيل الخادم ثم أعيدوا المحاولة.',
    },
  },
};
