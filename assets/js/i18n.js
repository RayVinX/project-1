/* ==========================================================================
   SAWN — content & translations (EN / AR)
   Arabic copy follows the official SAWN Arabic profile (24 slides).
   ========================================================================== */
window.SAWN_I18N = (() => {
  /* ---- Contact details -------------------------------------------------
     While `email` is empty the email row is hidden. Setting it shows a
     mailto row.                                                            */
  const CONTACT = {
    email: '',
    phones: ['009647722222222', '009647822222222'],
  };

  /* One masked line of a display heading (the reveal lifts the inner span). */
  const line = (i, html) => `<span class="line" style="--i:${i}"><span>${html}</span></span>`;
  const lines = (...parts) => parts.map((html, i) => line(i, html)).join(' ');
  /* One engagement-model row: key letter, title, description. */
  const eng = (k, t, d) => `<div class="eng__row"><dt><span class="eng__k">${k}</span>${t}</dt><dd>${d}</dd></div>`;
  const steps = (...items) => items.map((t) => `<li>${t}</li>`).join('');

  const STR = {
    en: {
      'doc.title': 'SAWN — Business Advisory & Development',
      skip: 'Skip to content',
      'lang.label': 'Language',
      'nav.about': 'About', 'ch.2': 'Practice', 'ch.3': 'Method', 'nav.contact': 'Contact',

      'hero.m1': 'Business Advisory &amp; Development',
      'hero.m2': '<b class="ar-word" lang="ar">صَوْن</b>&nbsp; <i>Ṣawn</i> — to safeguard, to preserve',
      'hero.title': lines('One partner.', '<em>Complete</em> business solutions.'),
      'hero.lede': 'From business creation to transformation, growth and execution — advisory, supervision or hands-on management, shaped around what each client needs.',
      'hero.cta': 'Talk to SAWN',

      'about.label': 'Who we are',
      'about.note': 'Each engagement is tailored to the client’s goals and priorities.',
      'about.statement': 'Your strategic partner in business. We help entrepreneurs and organizations <em>build, improve and grow</em> — connecting strategy, operations, brand, technology and measurable results.',
      'about.vH': 'Vision', 'about.vP': 'To be a trusted partner in building efficient, sustainable businesses.',
      'about.mH': 'Mission', 'about.mP': 'Practical solutions combining diagnosis, planning and delivery.',
      'about.wH': 'Why SAWN', 'about.wP': 'One integrated partner — business, management, branding and technology expertise, focused on execution.',
      'about.values': 'Values: Trust · Clarity · Accountability · Innovation',

      'prac.label': 'Service ecosystem',
      'prac.title': lines('Fourteen connected', 'areas of <em>expertise.</em>'),
      'prac.aside': 'Integrated solutions across the business lifecycle — building new businesses from concept to operation, resolving waste and underperformance in existing companies, and strengthening brands, systems and leadership.',
      'prac.count': '04 Practices · 14 Disciplines',
      'prac.disciplines': 'Disciplines',

      'meth.label': 'How we work',
      'meth.w1': 'Diagnose.', 'meth.d1': 'Understand the current situation, challenges and objectives.',
      'meth.w2': 'Design.', 'meth.d2': 'Define the roadmap, responsibilities and performance measures.',
      'meth.w3': 'Execute.', 'meth.d3': 'Execute solutions or supervise delivery as agreed.',
      'meth.w4': 'Measure.', 'meth.d4': 'Measure outcomes and continuously improve.',

      'path.label': 'Three client pathways',
      'path.title': lines('Launch. Transform.', '<em>Accelerate.</em>'),
      'path.t1': 'Launch', 'path.d1': 'Create and establish a new business from scratch.',
      'path.t2': 'Transform', 'path.d2': 'Repair performance, structure and brand positioning.',
      'path.t3': 'Accelerate', 'path.d3': 'Scale revenue, sales and market presence.',

      'eng.label': 'Engagement models',
      'eng.sub': 'Flexible support for every business — choose advisory, supervision or direct implementation.',
      'eng.rows':
        eng('A', 'Advisory', 'Diagnosis, analysis, recommendations and action plans.') +
        eng('B', 'Advisory + Supervision', 'Guide and monitor the client’s team.') +
        eng('C', 'End-to-End Execution', 'Lead, implement and manage the project.') +
        eng('—', 'Commercial models', 'Project fees, retainers or agreed incentives.'),

      'con.label': 'Contact us',
      'con.giant': lines('Let’s build', 'what’s next.'),
      'con.next': steps(
        'Tell us about your business idea or operational challenges.',
        'Together we define the scope, timeline and engagement model.',
        'From vision to execution. From challenges to growth.'),
      'con.reach': 'Direct lines',
      'con.email': 'Email', 'con.phone': 'Phone',
      'con.write': 'Write', 'con.call': 'Call', 'con.copy': 'Copy', 'con.copied': 'Copied',
      'con.copiedSr': 'Copied to clipboard',

      'foot.1': '© 2026 SAWN — <span class="ar-word" lang="ar">صَوْن</span>',
      'foot.2': 'Business Advisory &amp; Development',
      'foot.top': 'Back to top ↑',
    },

    ar: {
      'doc.title': 'صَوْن — استشارات وتطوير الأعمال',
      skip: 'انتقل إلى المحتوى',
      'lang.label': 'اللغة',
      'nav.about': 'من نحن', 'ch.2': 'الخدمات', 'ch.3': 'المنهجية', 'nav.contact': 'تواصل',

      'hero.m1': 'استشارات وتطوير الأعمال',
      'hero.m2': '<b>صَوْن</b>&nbsp; — <i>الحفظ والرعاية والإتقان</i>',
      'hero.title': lines('شريكٌ واحد', 'لحلول أعمال <em>متكاملة.</em>'),
      'hero.lede': 'من تأسيس الأعمال إلى تطويرها وتحويلها وتنفيذ حلولها — استشارات، أو إشراف، أو إدارة وتنفيذ مباشر حسب الاتفاق.',
      'hero.cta': 'تواصل مع صَوْن',

      'about.label': 'من نحن',
      'about.note': 'نحدّد نطاق عمل واضحاً لكل مشروع وفق احتياجات العميل.',
      'about.statement': 'شريك استراتيجي في رحلة الأعمال. نساعد روّاد الأعمال والمؤسسات على <em>البناء والتطوير والنمو</em> — ونربط الاستراتيجية بالعمليات والهوية والتقنية والنتائج.',
      'about.vH': 'الرؤية', 'about.vP': 'أن نكون شريكاً موثوقاً لبناء مؤسسات أكثر كفاءة واستدامة.',
      'about.mH': 'الرسالة', 'about.mP': 'حلول عملية تجمع التشخيص والتخطيط والتنفيذ والقياس.',
      'about.wH': 'لماذا صَوْن؟', 'about.wP': 'شريك واحد برؤية متكاملة — يجمع بين الأعمال والإدارة والعلامة والتقنية، ويركّز على النتائج العملية.',
      'about.values': 'قيمنا: الثقة · الوضوح · المسؤولية · الابتكار',

      'prac.label': 'منظومة خدمات صَوْن',
      'prac.title': lines('أربعة عشر مجالاً', '<em>مترابطاً.</em>'),
      'prac.aside': 'خدمات متكاملة عبر دورة حياة المشروع — نؤسّس الأعمال الجديدة من الفكرة إلى التشغيل، ونعالج الهدر والتحديات في الشركات القائمة، ونطوّر العلامة التجارية والأنظمة والإدارة ونقود النمو.',
      'prac.count': '04 ممارسات · 14 مجالاً',
      'prac.disciplines': 'المجالات',

      'meth.label': 'منهجية التنفيذ',
      'meth.w1': 'التشخيص.', 'meth.d1': 'فهم الوضع الحالي والاحتياجات والأهداف.',
      'meth.w2': 'التصميم.', 'meth.d2': 'إعداد خارطة طريق ومسؤوليات ومؤشرات واضحة.',
      'meth.w3': 'التنفيذ.', 'meth.d3': 'تنفيذ الحلول أو الإشراف عليها حسب الاتفاق.',
      'meth.w4': 'القياس.', 'meth.d4': 'قياس النتائج وإجراء التحسين المستمر.',

      'path.label': 'مسارات العملاء',
      'path.title': lines('إطلاق. تحوّل.', '<em>تسريع.</em>'),
      'path.t1': 'إطلاق', 'path.d1': 'صَوْن للإطلاق: بناء المشروع من الصفر.',
      'path.t2': 'تحوّل', 'path.d2': 'صَوْن للتحوّل: إصلاح الأداء وإعادة الهيكلة والهوية.',
      'path.t3': 'تسريع', 'path.d3': 'صَوْن للتسريع: النمو والتوسع وتطوير المبيعات.',

      'eng.label': 'نماذج التعاون',
      'eng.sub': 'مرونة وفق احتياج كل عميل — استشارة، أو إشراف، أو تنفيذ فعلي.',
      'eng.rows':
        eng('أ', 'الاستشارات', 'تشخيص وتحليل وتوصيات وخطة عمل.') +
        eng('ب', 'الاستشارات + الإشراف', 'متابعة تنفيذ فريق العميل.') +
        eng('ج', 'التنفيذ المتكامل', 'قيادة المشروع وتنفيذه وإدارته.') +
        eng('—', 'النماذج التجارية', 'أتعاب مشروع، أو عقد شهري، أو حوافز أداء متفق عليها.'),

      'con.label': 'تواصل معنا',
      'con.giant': lines('لنبدأ', 'معاً.'),
      'con.next': steps(
        'ناقشنا بفكرة مشروعك أو التحديات التي تواجه شركتك.',
        'نحدّد معاً نطاق العمل والجدول الزمني ونموذج التعاون.',
        'من الرؤية إلى التنفيذ، ومن التحديات إلى النمو.'),
      'con.reach': 'قنوات التواصل المباشر',
      'con.email': 'البريد الإلكتروني', 'con.phone': 'الهاتف',
      'con.write': 'راسلنا', 'con.call': 'اتصل', 'con.copy': 'نسخ', 'con.copied': 'تم النسخ',
      'con.copiedSr': 'تم النسخ إلى الحافظة',

      'foot.1': '© 2026 صَوْن — <span class="ltr">SAWN</span>',
      'foot.2': 'استشارات وتطوير الأعمال',
      'foot.top': 'العودة إلى الأعلى ↑',
    },
  };

  /* ---- Practices: 4 practices · 14 disciplines (profile slides 06–19) --- */
  const PRACTICES = [
    {
      id: '01',
      en: { title: 'Create', em: 'from idea', tag: 'Taking a new business from idea to full operation — opportunity assessment, market research, feasibility and launch.', focus: 'New ventures',
        d: [
          ['Business Creation — A to Z', 'From idea to fully operating business', ['Assess the opportunity, concept and business model.', 'Develop feasibility, financial projections and operating plans.', 'Design the brand, organization, processes and core systems.', 'Support setup, hiring, procurement, launch and early operations.']],
          ['Market Research & Feasibility', 'Make investment decisions with evidence', ['Analyze market size, demand and target customer segments.', 'Review competitors, pricing and distribution channels.', 'Model costs, revenues, cash flow and investment requirements.', 'Evaluate risks, scenarios and break-even points.']],
        ] },
      ar: { title: 'التأسيس', em: 'من الفكرة', tag: 'ننقل المشروع الجديد من الفكرة إلى التشغيل الكامل — تقييم الفرصة، ودراسات السوق والجدوى، ثم الإطلاق.', focus: 'مشاريع جديدة',
        d: [
          ['تأسيس المشاريع من الصفر', 'من الفكرة إلى التشغيل الكامل', ['تقييم الفكرة والفرصة الاستثمارية ونموذج العمل.', 'دراسة الجدوى والتخطيط المالي والتشغيلي.', 'تطوير الهوية والهيكل التنظيمي والإجراءات والأنظمة.', 'دعم التأسيس والتوظيف والتجهيز والإطلاق والمتابعة.']],
          ['دراسات السوق والجدوى', 'قرارات استثمارية مبنية على معلومات', ['تحليل حجم السوق والطلب والعملاء المستهدفين.', 'دراسة المنافسين والأسعار وقنوات التوزيع.', 'تقدير التكاليف والإيرادات والتدفقات النقدية.', 'تحليل المخاطر والسيناريوهات ونقطة التعادل.']],
        ] },
    },
    {
      id: '02',
      en: { title: 'Optimize', em: 'performance', tag: 'Reducing waste, strengthening sales and planning expansion in existing businesses — starting with a full business health check.', focus: 'Existing businesses',
        d: [
          ['Waste Reduction & Optimization', 'Lower costs. Improve performance.', ['Identify financial, operational and administrative inefficiencies.', 'Review procurement, inventory and supply-chain performance.', 'Redesign workflows to reduce delays, errors and rework.', 'Track savings and operational improvements through KPIs.']],
          ['Growth & Expansion Strategy', 'Turn current performance into new potential', ['Refine revenue models, positioning and pricing strategies.', 'Improve sales channels, conversion and customer acquisition.', 'Assess new branches, geographic markets and expansion options.', 'Set realistic growth targets and review progress regularly.']],
          ['Sales Performance Management', 'Convert opportunities into results', ['Build a structured sales pipeline and customer follow-up process.', 'Develop sales teams, incentives, coaching and training.', 'Analyze profitability by product, customer and channel.', 'Monitor sales KPIs, forecasts and commercial performance.']],
          ['SAWN Business Health Check', 'A practical diagnostic for existing businesses', ['Review finance, sales, operations and human resources.', 'Assess technology, brand, customer experience and governance.', 'Identify risks, gaps and high-impact improvement opportunities.', 'Deliver a diagnostic report and prioritized 90-day action plan.']],
        ] },
      ar: { title: 'التحسين', em: 'الأداء', tag: 'نعالج الهدر ونرفع أداء المبيعات ونخطط للتوسع في الشركات القائمة — بدءاً بفحص شامل لصحة الأعمال.', focus: 'شركات قائمة',
        d: [
          ['معالجة الهدر وتحسين الأداء', 'رفع الكفاءة وتقليل التكاليف', ['تشخيص الهدر المالي والتشغيلي والإداري.', 'مراجعة المشتريات والمخزون وسلسلة الإمداد.', 'إعادة تصميم الإجراءات وتقليل التأخير والأخطاء.', 'بناء مؤشرات أداء لقياس الوفورات والتحسين.']],
          ['استراتيجية النمو والتوسع', 'من المبيعات الحالية إلى طموحات أكبر', ['تطوير نموذج الإيرادات واستراتيجية التسعير.', 'تحسين قنوات البيع ورفع معدلات التحويل.', 'دراسة التوسع الجغرافي والفروع والأسواق الجديدة.', 'وضع أهداف نمو واقعية وخطط متابعة دورية.']],
          ['إدارة أداء المبيعات', 'تحويل الفرص إلى نتائج', ['تصميم مسار المبيعات وآليات متابعة العملاء.', 'تطوير فرق البيع والحوافز والتدريب.', 'تحليل الربحية بحسب المنتج والعميل والقناة.', 'متابعة مؤشرات الأداء والتوقعات التجارية.']],
          ['الفحص الشامل للشركات', 'الفحص الشامل لصحة الأعمال', ['فحص المالية والمبيعات والتشغيل والموارد البشرية.', 'تقييم التقنية والهوية وتجربة العملاء والحوكمة.', 'تحديد المخاطر والفجوات وفرص التحسين.', 'تسليم تقرير تشخيص وخارطة أولويات لمدة تسعين يوماً.']],
        ] },
    },
    {
      id: '03',
      en: { title: 'Brand', em: 'presence', tag: 'Brand strategy and rebranding, customer experience, and digital and cloud systems aligned with business objectives.', focus: 'Market presence',
        d: [
          ['Branding & Rebranding', 'More than a logo — a complete brand strategy', ['Assess brand perception and competitive positioning.', 'Develop naming, messaging, identity and brand architecture.', 'Improve content, digital presence and customer touchpoints.', 'Plan and execute new brand launches or full rebrands.']],
          ['Customer Experience', 'Better journeys. Stronger loyalty.', ['Map the customer journey and identify friction points.', 'Improve service quality, response standards and complaint handling.', 'Define customer-experience metrics and satisfaction measures.', 'Strengthen retention through consistent service improvement.']],
          ['Digital & Cloud Solutions', 'Technology aligned with business objectives', ['Design cloud architecture, migration and security approaches.', 'Implement ERP and CRM systems aligned with workflows.', 'Automate processes and integrate suitable AI applications.', 'Deliver analytics and management reporting dashboards.']],
        ] },
      ar: { title: 'العلامة', em: 'الحضور', tag: 'استراتيجية العلامة وإعادة بنائها، وتجربة العميل، وحلول رقمية وسحابية تخدم أهداف الأعمال.', focus: 'الحضور في السوق',
        d: [
          ['الهوية وإعادة بناء العلامة', 'براندنغ وري براندنغ شامل', ['تقييم الصورة الذهنية ومكانة العلامة في السوق.', 'بناء الاستراتيجية والاسم والرسالة والهوية البصرية.', 'تطوير المحتوى والحضور الرقمي ونقاط التواصل.', 'تنفيذ خطة إطلاق أو إعادة إطلاق العلامة.']],
          ['تجربة العميل', 'رحلة عميل أفضل وولاء أعلى', ['رسم رحلة العميل وتحديد نقاط الضعف.', 'تحسين جودة الخدمة وآليات الشكاوى والاستجابة.', 'تصميم معايير تجربة العملاء وقياس الرضا.', 'رفع الاحتفاظ بالعملاء عبر تحسين التجربة.']],
          ['التحول الرقمي والحلول السحابية', 'تقنية تخدم أهداف الأعمال', ['تصميم البنية السحابية وخطط الانتقال والحماية.', 'أنظمة تخطيط الموارد وإدارة علاقات العملاء.', 'أتمتة الإجراءات ودمج تطبيقات الذكاء الاصطناعي.', 'تحليل البيانات ولوحات المعلومات الإدارية.']],
        ] },
    },
    {
      id: '04',
      en: { title: 'Structure', em: 'governance', tag: 'Strategy and restructuring, governance and policies, financial planning, fractional finance and operations leadership, and human resources.', focus: 'Organization & finance',
        d: [
          ['Strategy & Restructuring', 'Create a clearer, stronger organization', ['Develop strategic plans and target operating models.', 'Clarify roles, responsibilities and decision rights.', 'Restructure departments and workflows where required.', 'Manage organizational change and implementation progress.']],
          ['Governance & Policies', 'Better decisions and greater transparency', ['Create policies, procedures and organizational manuals.', 'Define authorities, approval workflows and internal controls.', 'Develop management reporting and accountability matrices.', 'Coordinate with specialist legal and compliance advisers as needed.']],
          ['Financial Advisory & Planning', 'Financial visibility for better decisions', ['Prepare budgets, forecasts and cash-flow plans.', 'Analyze cost structures, margins and profitability.', 'Develop financial reports and performance dashboards.', 'Plan working capital and future funding requirements.']],
          ['Fractional Finance & Operations', 'Senior expertise without a full-time appointment', ['Provide a fractional CFO under an agreed scope of work.', 'Arrange fractional COO or technology leadership where needed.', 'Oversee reporting, budgets, priorities and relevant teams.', 'Offer defined-term assignments or monthly retainers.']],
          ['Human Resources & Talent', 'Build the right team for growth', ['Plan workforce requirements and organizational structures.', 'Support recruitment, selection and job descriptions.', 'Develop performance reviews, incentives and training.', 'Improve workplace culture, capability and productivity.']],
        ] },
      ar: { title: 'الهيكلة', em: 'الحوكمة', tag: 'الاستراتيجية وإعادة الهيكلة، والحوكمة والسياسات، والتخطيط المالي، والإدارة المالية والتشغيلية الجزئية، والموارد البشرية.', focus: 'التنظيم والمالية',
        d: [
          ['الاستراتيجية وإعادة الهيكلة', 'مؤسسة أوضح وأقوى', ['إعداد الخطة الاستراتيجية ونموذج التشغيل.', 'تحديد الأدوار والصلاحيات والمسؤوليات.', 'إعادة هيكلة الإدارات والعمليات عند الحاجة.', 'إدارة التغيير ومتابعة تطبيق التحسينات.']],
          ['الحوكمة والسياسات', 'ضبط القرار ورفع الشفافية', ['إعداد السياسات والإجراءات والأدلة التنظيمية.', 'تصميم الصلاحيات وآليات الموافقة والرقابة.', 'تطوير التقارير الإدارية ومصفوفة المسؤوليات.', 'التنسيق مع المختصين للأعمال القانونية والرقابية.']],
          ['الاستشارات والتخطيط المالي', 'رؤية مالية تدعم القرار', ['إعداد الموازنات والتوقعات والتدفقات النقدية.', 'تحليل التكاليف والهوامش والربحية.', 'تطوير التقارير ولوحات الأداء المالي.', 'تخطيط رأس المال العامل واحتياجات التمويل.']],
          ['مدير مالي أو تشغيلي جزئي', 'خبرات قيادية دون توظيف دائم', ['توفير مدير مالي جزئي وفق نطاق عمل متفق عليه.', 'إتاحة مدير عمليات أو مدير تقنية جزئي عند الحاجة.', 'الإشراف على التقارير والميزانيات وفرق العمل.', 'التكليف لمدة محددة أو بعقد متابعة شهري.']],
          ['الموارد البشرية وتطوير المواهب', 'الفريق المناسب للنمو', ['تخطيط القوى العاملة والهيكل الوظيفي.', 'دعم التوظيف والاختيار والتوصيف الوظيفي.', 'تطوير تقييم الأداء والحوافز والتدريب.', 'تحسين ثقافة العمل والإنتاجية.']],
        ] },
    },
  ];

  return { CONTACT, STR, PRACTICES };
})();
