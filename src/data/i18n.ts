// src/data/i18n.ts
import type {
  BespokeStudyId,
  ClientPathway,
  DisciplineItem,
  EngagementModel,
  Language,
  MethodologyStep,
  PracticeCluster,
  PracticeSlug,
} from '../types/architecture';

export const BRAND_ACCENT_HEX = '#D6B27C' as const;
export const BRAND_ACCENT_RGB_NORMALIZED: [number, number, number] = [0.8392, 0.6980, 0.4863];

export const CONTACT = {
  email: '',
  emailFallback: {
    en: 'Address to follow',
    ar: 'يُعلَن قريباً',
  } as Record<Language, string>,
  phones: ['009647722222222', '009647822222222'] as const,
};

export const formatPhoneDisplay = (raw: string): string =>
  raw.replace(/^00964(\d{3})(\d{3})(\d{4})$/, '00964 $1 $2 $3');

export const formatPhoneHref = (raw: string): string =>
  `tel:+${raw.replace(/^00/, '')}`;

export const CURSOR_AR: Record<string, string> = {
  Explore: 'استكشف',
  Open: 'افتح',
  Drag: 'اسحب',
  Go: 'انتقل',
  Top: 'للأعلى',
  Scroll: 'مرّر',
  Write: 'راسلنا',
  Call: 'اتصل',
  Copy: 'انسخ',
  Lang: 'اللغة',
  Close: 'أغلق',
  Play: 'العب',
  View: 'عرض',
  Inspect: 'افحص',
  Peel: 'اكشف',
};

export const MARQUEE: Record<Language, string[]> = {
  en: ['Trust', 'Clarity', 'Accountability', 'Innovation'],
  ar: ['الثقة', 'الوضوح', 'المسؤولية', 'الابتكار'],
};

export const TATTOO: Record<Language, { word: string[]; row: string }> = {
  en: {
    word: ['S', 'A', 'W', 'N'],
    row: 'SAWN — صَوْن — BUSINESS ADVISORY & DEVELOPMENT — LAUNCH · TRANSFORM · ACCELERATE — ',
  },
  ar: {
    word: ['صَوْن'],
    row: 'صَوْن — استشارات وتطوير الأعمال — إطلاق · تحوّل · تسريع — SAWN — ',
  },
};

export const STR: Record<Language, Record<string, string>> = {
  en: {
    'doc.title': 'SAWN — Business Advisory & Development',
    skip: 'Skip to content',
    'hud.home': 'SAWN — back to top',
    'lang.label': 'Language',
    'idx.open': 'Menu',
    'idx.close': 'Close',
    'menu.aria': 'Site index',
    'nav.home': 'Overview',
    'nav.work': 'Practice',
    'nav.craft': 'Method',
    'nav.lab': 'Pathways',
    'nav.contact': 'Contact',
    'ch.1': 'Overview',
    'ch.2': 'Practice',
    'ch.3': 'Method',
    'ch.4': 'Pathways',
    'ch.5': 'Contact',
    'menu.d1': 'Who we are',
    'menu.d2': '14 disciplines',
    'menu.d3': 'How we work',
    'menu.d4': 'Client pathways & models',
    'menu.d5': 'Contact us',
    'menu.pathways': 'Pathways',
    'menu.pathwaysList': 'Launch · Transform · Accelerate',
    'menu.principle': 'Principle',
    'menu.principleText': 'From vision to execution. From challenges to growth.',

    'hero.m1': '(Est.) Business Advisory & Development',
    'hero.m2.ar': 'صَوْن',
    'hero.m2.translit': 'Ṣawn',
    'hero.m2.meaning': 'to safeguard, to preserve',
    'hero.m3': 'Launch — Transform — Accelerate',
    'hero.title.l1': 'One partner.',
    'hero.title.l2': 'Complete',
    'hero.title.l3': 'business',
    'hero.title.l4': 'solutions.',
    'hero.titleAria': 'One partner. Complete business solutions.',
    'hero.lede':
      'From business creation to transformation, growth and execution — advisory, supervision or hands-on management, shaped around what each client needs.',
    'hero.scroll': 'Scroll',
    'hero.fig': 'Fig. 01 — Silk vortex, wireframe study',
    'hero.cta.work': 'See the 14 disciplines',
    'hero.cta.contact': 'Start a conversation',
    'home.cta.paths': 'Compare the three pathways',
    'home.cta.method': 'How we work',
    'hero.cta.lab': 'Configure Engagement',

    'about.label': 'Who we are',
    'about.note': 'Each engagement is tailored to the client’s goals and priorities.',
    'about.statement':
      'Your strategic partner in business. We help entrepreneurs and organizations build, improve and grow — connecting strategy, operations, brand, technology and measurable results.',
    'about.statement.em': 'build, improve and grow',
    'about.vH': 'Vision',
    'about.vP': 'To be a trusted partner in building efficient, sustainable businesses.',
    'about.mH': 'Mission',
    'about.mP': 'Practical solutions combining diagnosis, planning and delivery.',
    'about.wH': 'Why SAWN',
    'about.wP':
      'One integrated partner — business, management, branding and technology expertise, focused on execution.',
    'about.values': 'Values: Trust, Clarity, Accountability, Innovation',

    'prac.label': 'Services',
    'prac.title.l1': 'Fourteen connected',
    'prac.title.l2': 'areas of',
    'prac.title.em': 'expertise.',
    'prac.titleAria': 'Fourteen connected areas of expertise.',
    'prac.aside':
      'Integrated solutions across the business lifecycle — building new businesses from concept to operation, resolving waste and underperformance in existing companies, and strengthening brands, systems and leadership.',
    'prac.count': '4 practices · 14 disciplines',
    'prac.disciplines': 'disciplines',
    'prac.practice': 'Practice',
    'prac.focus': 'Focus',
    'prac.fig': 'Fig.',
    'prac.filter.all': 'All practices',
    'prac.inspect': 'View practice',
    'prac.deliverables': 'What we deliver',
    'prac.backToWork': '← All services',
    'prac.nextPractice': 'Next practice',
    'prac.prevPractice': 'Previous practice',

    'meth.label': 'How we work',
    'meth.w1': 'Diagnose.',
    'meth.d1': 'Understand the current situation, challenges and objectives.',
    'meth.w2': 'Design.',
    'meth.d2': 'Define the roadmap, responsibilities and performance measures.',
    'meth.w3': 'Execute.',
    'meth.d3': 'Execute solutions or supervise delivery as agreed.',
    'meth.w4': 'Measure.',
    'meth.d4': 'Measure outcomes and continuously improve.',
    'meth.manifesto':
      'We connect strategy, operations, brand, technology and measurable results. Every engagement is tailored to the client’s stage and specific needs — advisory, supervision or direct implementation. We combine business, management, branding and technology expertise into one partner, and we hold ourselves to practical, measurable and sustainable outcomes. From vision to execution. From challenges to growth.',
    'meth.xray.label': 'See inside an engagement',
    'meth.xray.hint': 'Drag the slider to move from the business as it looks today, to its structure, to the diagnosis underneath.',
    'meth.xray.shell': 'Surface',
    'meth.xray.wireframe': 'Structure',
    'meth.xray.core': 'Diagnosis',

    'path.label': 'Three client pathways',
    'path.title.l1': 'Launch. Transform.',
    'path.title.em': 'Accelerate.',
    'path.titleAria': 'Launch. Transform. Accelerate.',
    'path.n1': 'P—01',
    'path.t1': 'Launch',
    'path.d1': 'Create and establish a new business from scratch.',
    'path.n2': 'P—02',
    'path.t2': 'Transform',
    'path.d2': 'Repair performance, structure and brand positioning.',
    'path.n3': 'P—03',
    'path.t3': 'Accelerate',
    'path.d3': 'Scale revenue, sales and market presence.',
    'path.recommended': 'Related practices',

    'eng.label': 'Engagement models',
    'eng.sub':
      'Flexible support for every business — choose advisory, supervision or direct implementation.',
    'lab.hint': 'Pick the pathway that matches where your business is today.',

    'con.label': 'Contact',
    'con.giant.l1': 'Let’s build',
    'con.giant.l2': 'what’s next.',
    'con.giantAria': 'Let’s build what’s next.',
    'con.next.1': 'Tell us about your business idea or operational challenges.',
    'con.next.2': 'Together we define the scope, timeline and engagement model.',
    'con.next.3': 'From vision to execution. From challenges to growth.',
    'con.reach': 'Direct lines',
    'con.email': 'Email',
    'con.phone': 'Phone',
    'con.write': 'Write',
    'con.call': 'Call',
    'con.copy': 'Copy',
    'con.copied': 'Copied',
    'con.copiedSr': 'Copied to clipboard',
    'con.pending': 'Address to follow',
    'con.scope.title': 'Tell us what you need',
    'con.scope.pathway': 'Where is your business today?',
    'con.scope.model': 'How should we work with you?',
    'con.scope.practice': 'What matters most?',
    'con.scope.summary': 'Your selection',
    'con.scope.pulse': 'Call to discuss',
    'con.scope.brief': 'Anything else we should know?',
    'con.scope.briefPh': 'Your business idea or the challenge you are facing',
    'con.scope.copy': 'Copy summary',

    'foot.pages': 'Pages',
    'home.method.title.l1': 'Four steps,',
    'home.method.title.em': 'one accountable partner.',
    'home.values.label': 'What we stand on',
    'home.paths.lede': 'Three ways in, depending on where your business is today.',
    'home.close.l1': 'Tell us where',
    'home.close.em': 'your business is today.',
    'prac.count.one': 'discipline',
    'foot.1': '© 2026 SAWN — صَوْن',
    'foot.2': 'Business Advisory & Development',
    'foot.top': 'Back to top',
    'buddy.aria': 'SAWN logo — tap to spin, drag to play',
    'h.hint': 'Scroll to travel →',
  },

  ar: {
    'doc.title': 'صَوْن — استشارات وتطوير الأعمال',
    skip: 'انتقل إلى المحتوى',
    'hud.home': 'صَوْن — العودة إلى الأعلى',
    'lang.label': 'اللغة',
    'idx.open': 'القائمة',
    'idx.close': 'إغلاق',
    'menu.aria': 'فهرس الموقع',
    'nav.home': 'نظرة عامة',
    'nav.work': 'الخدمات',
    'nav.craft': 'المنهجية',
    'nav.lab': 'المسارات',
    'nav.contact': 'تواصل',
    'ch.1': 'نظرة عامة',
    'ch.2': 'الخدمات',
    'ch.3': 'المنهجية',
    'ch.4': 'المسارات',
    'ch.5': 'تواصل',
    'menu.d1': 'من نحن',
    'menu.d2': 'أربعة عشر مجالاً',
    'menu.d3': 'كيف نعمل',
    'menu.d4': 'مسارات العملاء ونماذج التعاون',
    'menu.d5': 'تواصل معنا',
    'menu.pathways': 'المسارات',
    'menu.pathwaysList': 'إطلاق · تحوّل · تسريع',
    'menu.principle': 'المبدأ',
    'menu.principleText': 'من الرؤية إلى التنفيذ، ومن التحديات إلى النمو.',

    'hero.m1': 'استشارات وتطوير الأعمال',
    'hero.m2.ar': 'صَوْن',
    'hero.m2.translit': 'Ṣawn',
    'hero.m2.meaning': 'الحفظ والرعاية والإتقان',
    'hero.m3': 'إطلاق — تحوّل — تسريع',
    'hero.title.l1': 'شريكٌ واحد',
    'hero.title.l2': 'لحلول أعمال',
    'hero.title.l3': 'متكاملة.',
    'hero.title.l4': '',
    'hero.titleAria': 'شريك واحد لحلول أعمال متكاملة.',
    'hero.lede':
      'من تأسيس الأعمال إلى تطويرها وتحويلها وتنفيذ حلولها — استشارات، أو إشراف، أو إدارة وتنفيذ مباشر حسب الاتفاق.',
    'hero.scroll': 'مرّر',
    'hero.fig': 'شكل 01 — دوّامة حريرية، دراسة خطّية',
    'hero.cta.work': 'استكشف 14 مجالاً',
    'hero.cta.contact': 'ابدأ الحوار معنا',
    'home.cta.paths': 'قارن المسارات الثلاثة',
    'home.cta.method': 'كيف نعمل',
    'hero.cta.lab': 'صمّم نموذج التعاون',

    'about.label': 'من نحن',
    'about.note': 'نحدّد نطاق عمل واضحاً لكل مشروع وفق احتياجات العميل.',
    'about.statement':
      'شريك استراتيجي في رحلة الأعمال. نساعد روّاد الأعمال والمؤسسات على البناء والتطوير والنمو — ونربط الاستراتيجية بالعمليات والهوية والتقنية والنتائج.',
    'about.statement.em': 'البناء والتطوير والنمو',
    'about.vH': 'الرؤية',
    'about.vP': 'أن نكون شريكاً موثوقاً لبناء مؤسسات أكثر كفاءة واستدامة.',
    'about.mH': 'الرسالة',
    'about.mP': 'حلول عملية تجمع التشخيص والتخطيط والتنفيذ والقياس.',
    'about.wH': 'لماذا صَوْن؟',
    'about.wP':
      'شريك واحد برؤية متكاملة — يجمع بين الأعمال والإدارة والعلامة والتقنية، ويركّز على النتائج العملية.',
    'about.values': 'قيمنا: الثقة، الوضوح، المسؤولية، الابتكار',

    'prac.label': 'خدمات صَوْن',
    'prac.title.l1': 'أربعة عشر مجالاً',
    'prac.title.l2': '',
    'prac.title.em': 'مترابطاً.',
    'prac.titleAria': 'أربعة عشر مجالاً مترابطاً.',
    'prac.aside':
      'خدمات متكاملة عبر دورة حياة المشروع — نؤسّس الأعمال الجديدة من الفكرة إلى التشغيل، ونعالج الهدر والتحديات في الشركات القائمة، ونطوّر العلامة التجارية والأنظمة والإدارة ونقود النمو.',
    'prac.count': '4 ممارسات · 14 مجالاً',
    'prac.disciplines': 'المجالات',
    'prac.practice': 'الممارسة',
    'prac.focus': 'التركيز',
    'prac.fig': 'شكل',
    'prac.filter.all': 'جميع الممارسات',
    'prac.inspect': 'استعرض الممارسة',
    'prac.deliverables': 'المخرجات الرئيسية',
    'prac.backToWork': '→ جميع الخدمات',
    'prac.nextPractice': 'الممارسة التالية',
    'prac.prevPractice': 'الممارسة السابقة',

    'meth.label': 'منهجية التنفيذ',
    'meth.w1': 'التشخيص.',
    'meth.d1': 'فهم الوضع الحالي والاحتياجات والأهداف.',
    'meth.w2': 'التصميم.',
    'meth.d2': 'إعداد خارطة طريق ومسؤوليات ومؤشرات واضحة.',
    'meth.w3': 'التنفيذ.',
    'meth.d3': 'تنفيذ الحلول أو الإشراف عليها حسب الاتفاق.',
    'meth.w4': 'القياس.',
    'meth.d4': 'قياس النتائج وإجراء التحسين المستمر.',
    'meth.manifesto':
      'نربط الاستراتيجية بالعمليات والهوية والتقنية والنتائج. نحدّد لكل مشروع نطاق عمل واضحاً وفق مرحلة الشركة واحتياجاتها — استشارةً، أو إشرافاً، أو تنفيذاً فعلياً. نجمع بين الأعمال والإدارة والعلامة والتقنية في شريك واحد، ونلتزم بنتائج عملية قابلة للقياس ومستدامة. من الرؤية إلى التنفيذ، ومن التحديات إلى النمو.',
    'meth.xray.label': 'انظر داخل المشروع',
    'meth.xray.hint': 'اسحب المؤشر للانتقال من صورة الشركة اليوم، إلى هيكلها، ثم إلى التشخيص.',
    'meth.xray.shell': 'الواجهة',
    'meth.xray.wireframe': 'الهيكل',
    'meth.xray.core': 'التشخيص',

    'path.label': 'مسارات العملاء',
    'path.title.l1': 'إطلاق. تحوّل.',
    'path.title.em': 'تسريع.',
    'path.titleAria': 'إطلاق. تحوّل. تسريع.',
    'path.n1': 'مسار 01',
    'path.t1': 'إطلاق',
    'path.d1': 'صَوْن للإطلاق: بناء المشروع من الصفر.',
    'path.n2': 'مسار 02',
    'path.t2': 'تحوّل',
    'path.d2': 'صَوْن للتحوّل: إصلاح الأداء وإعادة الهيكلة والهوية.',
    'path.n3': 'مسار 03',
    'path.t3': 'تسريع',
    'path.d3': 'صَوْن للتسريع: النمو والتوسع وتطوير المبيعات.',
    'path.recommended': 'الممارسات المرتبطة',

    'eng.label': 'نماذج التعاون',
    'eng.sub': 'مرونة وفق احتياج كل عميل — استشارة، أو إشراف، أو تنفيذ فعلي.',
    'lab.hint': 'اختر المسار الأقرب لوضع شركتك اليوم.',

    'con.label': 'تواصل معنا',
    'con.giant.l1': 'لنبدأ',
    'con.giant.l2': 'معاً.',
    'con.giantAria': 'لنبدأ معاً.',
    'con.next.1': 'ناقشنا بفكرة مشروعك أو التحديات التي تواجه شركتك.',
    'con.next.2': 'نحدّد معاً نطاق العمل والجدول الزمني ونموذج التعاون.',
    'con.next.3': 'من الرؤية إلى التنفيذ، ومن التحديات إلى النمو.',
    'con.reach': 'قنوات التواصل المباشر',
    'con.email': 'البريد الإلكتروني',
    'con.phone': 'الهاتف',
    'con.write': 'راسلنا',
    'con.call': 'اتصل',
    'con.copy': 'نسخ',
    'con.copied': 'تم النسخ',
    'con.copiedSr': 'تم النسخ إلى الحافظة',
    'con.pending': 'يُعلَن قريباً',
    'con.scope.title': 'أخبرنا بما تحتاجه',
    'con.scope.pathway': 'أين تقف شركتك اليوم؟',
    'con.scope.model': 'كيف تفضّل أن نعمل معك؟',
    'con.scope.practice': 'ما الأهم بالنسبة لك؟',
    'con.scope.summary': 'اختيارك',
    'con.scope.pulse': 'اتصل لمناقشة التفاصيل',
    'con.scope.brief': 'هل هناك ما تودّ إضافته؟',
    'con.scope.briefPh': 'فكرة مشروعك أو التحدي الذي تواجهه',
    'con.scope.copy': 'نسخ الملخّص',

    'foot.pages': 'الصفحات',
    'home.method.title.l1': 'أربع خطوات،',
    'home.method.title.em': 'وشريك واحد مسؤول.',
    'home.values.label': 'قيمنا',
    'home.paths.lede': 'ثلاثة مسارات بحسب وضع شركتك اليوم.',
    'home.close.l1': 'أخبرنا أين تقف',
    'home.close.em': 'شركتك اليوم.',
    'prac.count.one': 'مجال',
    'foot.1': '© 2026 صَوْن — SAWN',
    'foot.2': 'استشارات وتطوير الأعمال',
    'foot.top': 'العودة إلى الأعلى',
    'buddy.aria': 'شعار صَوْن — انقر ليدور، واسحبه للّعب',
    'h.hint': 'مرّر للتنقّل ←',
  },
};

export const t = (lang: Language, key: string): string =>
  STR[lang]?.[key] ?? STR.en[key] ?? key;

export const PRACTICES: PracticeCluster[] = [
  {
    id: '01',
    slug: 'create',
    figureId: 'genesis',
    figureCaption: {
      en: 'Genesis',
      ar: 'النشأة',
    },
    shortName: {
      en: 'Create',
      ar: 'التأسيس',
    },
    title: {
      en: 'Create from idea',
      ar: 'التأسيس من الفكرة',
    },
    subtitle: {
      en: 'New ventures',
      ar: 'مشاريع جديدة',
    },
    description: {
      en: 'Designing and engineering bespoke digital products, software and technical infrastructure — from the ground up.',
      ar: 'نصمّم ونهندس منتجات رقمية وبرمجيات وبنى تقنية مُفصّلة على المقاس — من الأساس.',
    },
    disciplines: [
      {
        id: '01',
        indexLabel: '01 / 14',
        slug: 'business-creation-a-to-z',
        practiceSlug: 'create',
        title: {
          en: 'Business Creation — A to Z',
          ar: 'تأسيس المشاريع من الصفر',
        },
        summary: {
          en: 'From idea to fully operating business',
          ar: 'من الفكرة إلى التشغيل الكامل',
        },
        deliverables: {
          en: [
            'Assess the opportunity, concept and business model.',
            'Develop feasibility, financial projections and operating plans.',
            'Design the brand, organization, processes and core systems.',
            'Support setup, hiring, procurement, launch and early operations.',
          ],
          ar: [
            'تقييم الفكرة والفرصة الاستثمارية ونموذج العمل.',
            'دراسة الجدوى والتخطيط المالي والتشغيلي.',
            'تطوير الهوية والهيكل التنظيمي والإجراءات والأنظمة.',
            'دعم التأسيس والتوظيف والتجهيز والإطلاق والمتابعة.',
          ],
        },
      },
      {
        id: '02',
        indexLabel: '02 / 14',
        slug: 'market-research-and-feasibility',
        practiceSlug: 'create',
        title: {
          en: 'Market Research & Feasibility',
          ar: 'دراسات السوق والجدوى',
        },
        summary: {
          en: 'Make investment decisions with evidence',
          ar: 'قرارات استثمارية مبنية على معلومات',
        },
        deliverables: {
          en: [
            'Analyze market size, demand and target customer segments.',
            'Review competitors, pricing and distribution channels.',
            'Model costs, revenues, cash flow and investment requirements.',
            'Evaluate risks, scenarios and break-even points.',
          ],
          ar: [
            'تحليل حجم السوق والطلب والعملاء المستهدفين.',
            'دراسة المنافسين والأسعار وقنوات التوزيع.',
            'تقدير التكاليف والإيرادات والتدفقات النقدية.',
            'تحليل المخاطر والسيناريوهات ونقطة التعادل.',
          ],
        },
      },
    ],
  },
  {
    id: '02',
    slug: 'optimize',
    figureId: 'convergence',
    figureCaption: {
      en: 'Convergence',
      ar: 'التقارب',
    },
    shortName: {
      en: 'Optimize',
      ar: 'التحسين',
    },
    title: {
      en: 'Optimize performance',
      ar: 'التحسين الأداء',
    },
    subtitle: {
      en: 'Existing businesses',
      ar: 'شركات قائمة',
    },
    description: {
      en: 'Auditing, accelerating and hardening existing workflows, systems and operations for peak performance and security.',
      ar: 'ندقّق سير العمل والأنظمة والعمليات القائمة، ونسرّعها ونحصّنها لتبلغ ذروة الأداء والأمان.',
    },
    disciplines: [
      {
        id: '03',
        indexLabel: '03 / 14',
        slug: 'waste-reduction-and-optimization',
        practiceSlug: 'optimize',
        title: {
          en: 'Waste Reduction & Optimization',
          ar: 'معالجة الهدر وتحسين الأداء',
        },
        summary: {
          en: 'Lower costs. Improve performance.',
          ar: 'رفع الكفاءة وتقليل التكاليف',
        },
        deliverables: {
          en: [
            'Identify financial, operational and administrative inefficiencies.',
            'Review procurement, inventory and supply-chain performance.',
            'Redesign workflows to reduce delays, errors and rework.',
            'Track savings and operational improvements through KPIs.',
          ],
          ar: [
            'تشخيص الهدر المالي والتشغيلي والإداري.',
            'مراجعة المشتريات والمخزون وسلسلة الإمداد.',
            'إعادة تصميم الإجراءات وتقليل التأخير والأخطاء.',
            'بناء مؤشرات أداء لقياس الوفورات والتحسين.',
          ],
        },
      },
      {
        id: '04',
        indexLabel: '04 / 14',
        slug: 'growth-and-expansion-strategy',
        practiceSlug: 'optimize',
        title: {
          en: 'Growth & Expansion Strategy',
          ar: 'استراتيجية النمو والتوسع',
        },
        summary: {
          en: 'Turn current performance into new potential',
          ar: 'من المبيعات الحالية إلى طموحات أكبر',
        },
        deliverables: {
          en: [
            'Refine revenue models, positioning and pricing strategies.',
            'Improve sales channels, conversion and customer acquisition.',
            'Assess new branches, geographic markets and expansion options.',
            'Set realistic growth targets and review progress regularly.',
          ],
          ar: [
            'تطوير نموذج الإيرادات واستراتيجية التسعير.',
            'تحسين قنوات البيع ورفع معدلات التحويل.',
            'دراسة التوسع الجغرافي والفروع والأسواق الجديدة.',
            'وضع أهداف نمو واقعية وخطط متابعة دورية.',
          ],
        },
      },
      {
        id: '05',
        indexLabel: '05 / 14',
        slug: 'sales-performance-management',
        practiceSlug: 'optimize',
        title: {
          en: 'Sales Performance Management',
          ar: 'إدارة أداء المبيعات',
        },
        summary: {
          en: 'Convert opportunities into results',
          ar: 'تحويل الفرص إلى نتائج',
        },
        deliverables: {
          en: [
            'Build a structured sales pipeline and customer follow-up process.',
            'Develop sales teams, incentives, coaching and training.',
            'Analyze profitability by product, customer and channel.',
            'Monitor sales KPIs, forecasts and commercial performance.',
          ],
          ar: [
            'تصميم مسار المبيعات وآليات متابعة العملاء.',
            'تطوير فرق البيع والحوافز والتدريب.',
            'تحليل الربحية بحسب المنتج والعميل والقناة.',
            'متابعة مؤشرات الأداء والتوقعات التجارية.',
          ],
        },
      },
      {
        id: '06',
        indexLabel: '06 / 14',
        slug: 'sawn-business-health-check',
        practiceSlug: 'optimize',
        title: {
          en: 'SAWN Business Health Check',
          ar: 'الفحص الشامل للشركات',
        },
        summary: {
          en: 'A practical diagnostic for existing businesses',
          ar: 'الفحص الشامل لصحة الأعمال',
        },
        deliverables: {
          en: [
            'Review finance, sales, operations and human resources.',
            'Assess technology, brand, customer experience and governance.',
            'Identify risks, gaps and high-impact improvement opportunities.',
            'Deliver a diagnostic report and prioritized 90-day action plan.',
          ],
          ar: [
            'فحص المالية والمبيعات والتشغيل والموارد البشرية.',
            'تقييم التقنية والهوية وتجربة العملاء والحوكمة.',
            'تحديد المخاطر والفجوات وفرص التحسين.',
            'تسليم تقرير تشخيص وخارطة أولويات لمدة تسعين يوماً.',
          ],
        },
      },
    ],
  },
  {
    id: '03',
    slug: 'brand',
    figureId: 'signature',
    figureCaption: {
      en: 'Signature',
      ar: 'التوقيع',
    },
    shortName: {
      en: 'Brand',
      ar: 'العلامة',
    },
    title: {
      en: 'Brand presence',
      ar: 'العلامة الحضور',
    },
    subtitle: {
      en: 'Market presence',
      ar: 'الحضور في السوق',
    },
    description: {
      en: 'Crafting unmistakable visual identities and architectural digital presences that command lasting authority.',
      ar: 'نصوغ هويات بصرية لا تُخطئها العين، وحضوراً رقمياً معمارياً يفرض مكانة راسخة تدوم.',
    },
    disciplines: [
      {
        id: '07',
        indexLabel: '07 / 14',
        slug: 'branding-and-rebranding',
        practiceSlug: 'brand',
        title: {
          en: 'Branding & Rebranding',
          ar: 'الهوية وإعادة بناء العلامة',
        },
        summary: {
          en: 'More than a logo — a complete brand strategy',
          ar: 'براندنغ وري براندنغ شامل',
        },
        deliverables: {
          en: [
            'Assess brand perception and competitive positioning.',
            'Develop naming, messaging, identity and brand architecture.',
            'Improve content, digital presence and customer touchpoints.',
            'Plan and execute new brand launches or full rebrands.',
          ],
          ar: [
            'تقييم الصورة الذهنية ومكانة العلامة في السوق.',
            'بناء الاستراتيجية والاسم والرسالة والهوية البصرية.',
            'تطوير المحتوى والحضور الرقمي ونقاط التواصل.',
            'تنفيذ خطة إطلاق أو إعادة إطلاق العلامة.',
          ],
        },
      },
      {
        id: '08',
        indexLabel: '08 / 14',
        slug: 'customer-experience',
        practiceSlug: 'brand',
        title: {
          en: 'Customer Experience',
          ar: 'تجربة العميل',
        },
        summary: {
          en: 'Better journeys. Stronger loyalty.',
          ar: 'رحلة عميل أفضل وولاء أعلى',
        },
        deliverables: {
          en: [
            'Map the customer journey and identify friction points.',
            'Improve service quality, response standards and complaint handling.',
            'Define customer-experience metrics and satisfaction measures.',
            'Strengthen retention through consistent service improvement.',
          ],
          ar: [
            'رسم رحلة العميل وتحديد نقاط الضعف.',
            'تحسين جودة الخدمة وآليات الشكاوى والاستجابة.',
            'تصميم معايير تجربة العملاء وقياس الرضا.',
            'رفع الاحتفاظ بالعملاء عبر تحسين التجربة.',
          ],
        },
      },
      {
        id: '09',
        indexLabel: '09 / 14',
        slug: 'digital-and-cloud-solutions',
        practiceSlug: 'brand',
        title: {
          en: 'Digital & Cloud Solutions',
          ar: 'التحول الرقمي والحلول السحابية',
        },
        summary: {
          en: 'Technology aligned with business objectives',
          ar: 'تقنية تخدم أهداف الأعمال',
        },
        deliverables: {
          en: [
            'Design cloud architecture, migration and security approaches.',
            'Implement ERP and CRM systems aligned with workflows.',
            'Automate processes and integrate suitable AI applications.',
            'Deliver analytics and management reporting dashboards.',
          ],
          ar: [
            'تصميم البنية السحابية وخطط الانتقال والحماية.',
            'أنظمة تخطيط الموارد وإدارة علاقات العملاء.',
            'أتمتة الإجراءات ودمج تطبيقات الذكاء الاصطناعي.',
            'تحليل البيانات ولوحات المعلومات الإدارية.',
          ],
        },
      },
    ],
  },
  {
    id: '04',
    slug: 'structure',
    figureId: 'framework',
    figureCaption: {
      en: 'Framework',
      ar: 'الإطار',
    },
    shortName: {
      en: 'Structure',
      ar: 'الهيكلة',
    },
    title: {
      en: 'Structure governance',
      ar: 'الهيكلة الحوكمة',
    },
    subtitle: {
      en: 'Organization & finance',
      ar: 'التنظيم والمالية',
    },
    description: {
      en: 'Building scalable business foundations, operational frameworks and strategic roadmaps engineered for long-term growth.',
      ar: 'نبني أسس أعمال قابلة للتوسّع، وأطراً تشغيلية، وخرائط طريق استراتيجية مُصمَّمة لنموّ طويل الأمد.',
    },
    disciplines: [
      {
        id: '10',
        indexLabel: '10 / 14',
        slug: 'strategy-and-restructuring',
        practiceSlug: 'structure',
        title: {
          en: 'Strategy & Restructuring',
          ar: 'الاستراتيجية وإعادة الهيكلة',
        },
        summary: {
          en: 'Create a clearer, stronger organization',
          ar: 'مؤسسة أوضح وأقوى',
        },
        deliverables: {
          en: [
            'Develop strategic plans and target operating models.',
            'Clarify roles, responsibilities and decision rights.',
            'Restructure departments and workflows where required.',
            'Manage organizational change and implementation progress.',
          ],
          ar: [
            'إعداد الخطة الاستراتيجية ونموذج التشغيل.',
            'تحديد الأدوار والصلاحيات والمسؤوليات.',
            'إعادة هيكلة الإدارات والعمليات عند الحاجة.',
            'إدارة التغيير ومتابعة تطبيق التحسينات.',
          ],
        },
      },
      {
        id: '11',
        indexLabel: '11 / 14',
        slug: 'governance-and-policies',
        practiceSlug: 'structure',
        title: {
          en: 'Governance & Policies',
          ar: 'الحوكمة والسياسات',
        },
        summary: {
          en: 'Better decisions and greater transparency',
          ar: 'ضبط القرار ورفع الشفافية',
        },
        deliverables: {
          en: [
            'Create policies, procedures and organizational manuals.',
            'Define authorities, approval workflows and internal controls.',
            'Develop management reporting and accountability matrices.',
            'Coordinate with specialist legal and compliance advisers as needed.',
          ],
          ar: [
            'إعداد السياسات والإجراءات والأدلة التنظيمية.',
            'تصميم الصلاحيات وآليات الموافقة والرقابة.',
            'تطوير التقارير الإدارية ومصفوفة المسؤوليات.',
            'التنسيق مع المختصين للأعمال القانونية والرقابية.',
          ],
        },
      },
      {
        id: '12',
        indexLabel: '12 / 14',
        slug: 'financial-advisory-and-planning',
        practiceSlug: 'structure',
        title: {
          en: 'Financial Advisory & Planning',
          ar: 'الاستشارات والتخطيط المالي',
        },
        summary: {
          en: 'Financial visibility for better decisions',
          ar: 'رؤية مالية تدعم القرار',
        },
        deliverables: {
          en: [
            'Prepare budgets, forecasts and cash-flow plans.',
            'Analyze cost structures, margins and profitability.',
            'Develop financial reports and performance dashboards.',
            'Plan working capital and future funding requirements.',
          ],
          ar: [
            'إعداد الموازنات والتوقعات والتدفقات النقدية.',
            'تحليل التكاليف والهوامش والربحية.',
            'تطوير التقارير ولوحات الأداء المالي.',
            'تخطيط رأس المال العامل واحتياجات التمويل.',
          ],
        },
      },
      {
        id: '13',
        indexLabel: '13 / 14',
        slug: 'fractional-finance-and-operations',
        practiceSlug: 'structure',
        title: {
          en: 'Fractional Finance & Operations',
          ar: 'مدير مالي أو تشغيلي جزئي',
        },
        summary: {
          en: 'Senior expertise without a full-time appointment',
          ar: 'خبرات قيادية دون توظيف دائم',
        },
        deliverables: {
          en: [
            'Provide a fractional CFO under an agreed scope of work.',
            'Arrange fractional COO or technology leadership where needed.',
            'Oversee reporting, budgets, priorities and relevant teams.',
            'Offer defined-term assignments or monthly retainers.',
          ],
          ar: [
            'توفير مدير مالي جزئي وفق نطاق عمل متفق عليه.',
            'إتاحة مدير عمليات أو مدير تقنية جزئي عند الحاجة.',
            'الإشراف على التقارير والميزانيات وفرق العمل.',
            'التكليف لمدة محددة أو بعقد متابعة شهري.',
          ],
        },
      },
      {
        id: '14',
        indexLabel: '14 / 14',
        slug: 'human-resources-and-talent',
        practiceSlug: 'structure',
        title: {
          en: 'Human Resources & Talent',
          ar: 'الموارد البشرية وتطوير المواهب',
        },
        summary: {
          en: 'Build the right team for growth',
          ar: 'الفريق المناسب للنمو',
        },
        deliverables: {
          en: [
            'Plan workforce requirements and organizational structures.',
            'Support recruitment, selection and job descriptions.',
            'Develop performance reviews, incentives and training.',
            'Improve workplace culture, capability and productivity.',
          ],
          ar: [
            'تخطيط القوى العاملة والهيكل الوظيفي.',
            'دعم التوظيف والاختيار والتوصيف الوظيفي.',
            'تطوير تقييم الأداء والحوافز والتدريب.',
            'تحسين ثقافة العمل والإنتاجية.',
          ],
        },
      },
    ],
  },
];

export const ALL_DISCIPLINES: DisciplineItem[] = PRACTICES.flatMap((p) => p.disciplines);

export const getPracticeBySlug = (slug?: string | null): PracticeCluster | undefined =>
  PRACTICES.find((p) => p.slug === slug);

export const CLIENT_PATHWAYS: ClientPathway[] = [
  {
    id: 'P-01',
    slug: 'launch',
    glyph: 'pyramid',
    numberLabel: 'P—01',
    title: {
      en: 'Launch',
      ar: 'إطلاق',
    },
    description: {
      en: 'Create and establish a new business from scratch.',
      ar: 'صَوْن للإطلاق: بناء المشروع من الصفر.',
    },
    recommendedPractices: ['create', 'brand', 'structure'],
  },
  {
    id: 'P-02',
    slug: 'transform',
    glyph: 'rings',
    numberLabel: 'P—02',
    title: {
      en: 'Transform',
      ar: 'تحوّل',
    },
    description: {
      en: 'Repair performance, structure and brand positioning.',
      ar: 'صَوْن للتحوّل: إصلاح الأداء وإعادة الهيكلة والهوية.',
    },
    recommendedPractices: ['optimize', 'structure', 'brand'],
  },
  {
    id: 'P-03',
    slug: 'accelerate',
    glyph: 'chevron',
    numberLabel: 'P—03',
    title: {
      en: 'Accelerate',
      ar: 'تسريع',
    },
    description: {
      en: 'Scale revenue, sales and market presence.',
      ar: 'صَوْن للتسريع: النمو والتوسع وتطوير المبيعات.',
    },
    recommendedPractices: ['optimize', 'brand'],
  },
];

export const METHODOLOGY_STEPS: MethodologyStep[] = [
  {
    number: '01',
    word: {
      en: 'Diagnose.',
      ar: 'التشخيص.',
    },
    description: {
      en: 'Understand the current situation, challenges and objectives.',
      ar: 'فهم الوضع الحالي والاحتياجات والأهداف.',
    },
    scrubRange: [0.0, 0.25],
  },
  {
    number: '02',
    word: {
      en: 'Design.',
      ar: 'التصميم.',
    },
    description: {
      en: 'Define the roadmap, responsibilities and performance measures.',
      ar: 'إعداد خارطة طريق ومسؤوليات ومؤشرات واضحة.',
    },
    scrubRange: [0.25, 0.5],
  },
  {
    number: '03',
    word: {
      en: 'Execute.',
      ar: 'التنفيذ.',
    },
    description: {
      en: 'Execute solutions or supervise delivery as agreed.',
      ar: 'تنفيذ الحلول أو الإشراف عليها حسب الاتفاق.',
    },
    scrubRange: [0.5, 0.75],
  },
  {
    number: '04',
    word: {
      en: 'Measure.',
      ar: 'القياس.',
    },
    description: {
      en: 'Measure outcomes and continuously improve.',
      ar: 'قياس النتائج وإجراء التحسين المستمر.',
    },
    scrubRange: [0.75, 1.0],
  },
];

export const ENGAGEMENT_MODELS: EngagementModel[] = [
  {
    code: 'A',
    slug: 'advisory',
    title: {
      en: 'Advisory',
      ar: 'الاستشارات',
    },
    description: {
      en: 'Diagnosis, analysis, recommendations and action plans.',
      ar: 'تشخيص وتحليل وتوصيات وخطة عمل.',
    },
  },
  {
    code: 'B',
    slug: 'supervision',
    title: {
      en: 'Advisory + Supervision',
      ar: 'الاستشارات + الإشراف',
    },
    description: {
      en: 'Guide and monitor the client’s team.',
      ar: 'متابعة تنفيذ فريق العميل.',
    },
  },
  {
    code: 'C',
    slug: 'execution',
    title: {
      en: 'End-to-End Execution',
      ar: 'التنفيذ المتكامل',
    },
    description: {
      en: 'Lead, implement and manage the project.',
      ar: 'قيادة المشروع وتنفيذه وإدارته.',
    },
  },
  {
    code: '—',
    slug: 'commercial',
    title: {
      en: 'Commercial models',
      ar: 'النماذج التجارية',
    },
    description: {
      en: 'Project fees, retainers or agreed incentives.',
      ar: 'أتعاب مشروع، أو عقد شهري، أو حوافز أداء متفق عليها.',
    },
  },
];

export const MANIFESTO_SEGMENTS: Record<Language, Array<{ text: string; highlight?: boolean }>> = {
  en: [
    { text: 'We connect strategy, operations, brand, technology and ' },
    { text: 'measurable results.', highlight: true },
    {
      text: ' Every engagement is tailored to the client’s stage and specific needs — advisory, supervision or direct implementation. We combine business, management, branding and technology expertise into one partner, and we hold ourselves to practical, measurable and ',
    },
    { text: 'sustainable outcomes.', highlight: true },
    { text: ' From vision to ' },
    { text: 'execution.', highlight: true },
    { text: ' From challenges to ' },
    { text: 'growth.', highlight: true },
  ],
  ar: [
    { text: 'نربط الاستراتيجية بالعمليات والهوية والتقنية ' },
    { text: 'والنتائج.', highlight: true },
    {
      text: ' نحدّد لكل مشروع نطاق عمل واضحاً وفق مرحلة الشركة واحتياجاتها — استشارةً، أو إشرافاً، أو تنفيذاً فعلياً. نجمع بين الأعمال والإدارة والعلامة والتقنية في شريك واحد، ونلتزم بنتائج عملية ',
    },
    { text: 'قابلة للقياس ومستدامة.', highlight: true },
    { text: ' من الرؤية إلى ' },
    { text: 'التنفيذ،', highlight: true },
    { text: ' ومن التحديات إلى ' },
    { text: 'النمو.', highlight: true },
  ],
};

export interface BespokeSvgStudySpec {
  id: BespokeStudyId;
  viewBox: string;
  circles?: Array<{ cx: number; cy: number; r: number; delay: number; fill?: boolean }>;
  lines?: Array<{ x1: number; y1: number; x2: number; y2: number; delay: number; faint?: boolean }>;
  paths?: Array<{ d: string; delay: number }>;
  rects?: Array<{ x: number; y: number; width: number; height: number; rotate?: number; delay: number; faint?: boolean }>;
}

export const BESPOKE_SVG_STUDIES: Record<BespokeStudyId, BespokeSvgStudySpec> = {
  genesis: {
    id: 'genesis',
    viewBox: '0 0 300 300',
    circles: [
      ...Array.from({ length: 13 }, (_, i) => ({
        cx: 150,
        cy: 232,
        r: 10 + i * 17,
        delay: i,
      })),
      { cx: 150, cy: 232, r: 3, delay: 13, fill: true },
    ],
    lines: [
      { x1: 20, y1: 232, x2: 280, y2: 232, delay: 2, faint: true },
      { x1: 150, y1: 30, x2: 150, y2: 270, delay: 4 },
    ],
  },
  convergence: {
    id: 'convergence',
    viewBox: '0 0 300 300',
    paths: Array.from({ length: 21 }, (_, i) => {
      const y = 40 + i * 11;
      return {
        d: `M24 ${y} C 120 ${y}, 150 150, 214 150`,
        delay: i,
      };
    }),
    lines: [{ x1: 214, y1: 150, x2: 282, y2: 150, delay: 22 }],
    circles: [
      { cx: 214, cy: 150, r: 9, delay: 20 },
      { cx: 214, cy: 150, r: 2.6, delay: 21, fill: true },
    ],
    rects: [{ x: 18, y: 24, width: 264, height: 252, delay: 1, faint: true }],
  },
  signature: {
    id: 'signature',
    viewBox: '0 0 300 300',
    paths: Array.from({ length: 16 }, (_, i) => {
      const o = i * 3.2;
      return {
        d: `M ${228 - o} ${46 + o * 0.4} C ${110 - o} ${30 + o}, ${48 + o} ${112 + o * 0.3}, 150 ${150 + o * 0.2} S ${250 - o} ${236 - o * 0.3}, ${72 + o} ${258 - o * 0.4}`,
        delay: i,
      };
    }),
    lines: [{ x1: 150, y1: 20, x2: 150, y2: 280, delay: 3, faint: true }],
  },
  framework: {
    id: 'framework',
    viewBox: '0 0 300 300',
    rects: Array.from({ length: 15 }, (_, i) => {
      const h = 118 * Math.pow(0.86, i);
      return {
        x: 150 - h,
        y: 150 - h,
        width: h * 2,
        height: h * 2,
        rotate: i * 6.5,
        delay: i,
      };
    }),
    lines: [
      { x1: 18, y1: 150, x2: 282, y2: 150, delay: 2, faint: true },
      { x1: 150, y1: 18, x2: 150, y2: 282, delay: 2, faint: true },
    ],
  },
};

export const PATHWAY_GLYPH_PATHS: Record<ClientPathway['glyph'], { paths: string[]; circles?: Array<{ cx: number; cy: number; r: number; fill?: boolean }> }> = {
  pyramid: {
    paths: ['M10 70 L40 10 L70 70', 'M22 46 H58'],
    circles: [{ cx: 40, cy: 10, r: 2.2, fill: true }],
  },
  rings: {
    paths: ['M40 22 V58'],
    circles: [
      { cx: 30, cy: 40, r: 22 },
      { cx: 50, cy: 40, r: 22 },
    ],
  },
  chevron: {
    paths: [
      'M10 64 L40 40 L70 64',
      'M10 46 L40 22 L70 46',
      'M10 28 L40 4 L70 28',
    ],
  },
};

export const ROUTE_CHAPTERS: Array<{
  path: '/' | '/work' | '/craft' | '/lab' | '/contact';
  num: string;
  labelKey: string;
  descKey: string;
}> = [
  { path: '/', num: '01', labelKey: 'ch.1', descKey: 'menu.d1' },
  { path: '/work', num: '02', labelKey: 'ch.2', descKey: 'menu.d2' },
  { path: '/craft', num: '03', labelKey: 'ch.3', descKey: 'menu.d3' },
  { path: '/lab', num: '04', labelKey: 'ch.4', descKey: 'menu.d4' },
  { path: '/contact', num: '05', labelKey: 'ch.5', descKey: 'menu.d5' },
];

export type { PracticeSlug };
