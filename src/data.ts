export interface Project {
  slug: string;
  name: string;
  sub: string;
  url?: string;
  repo?: string;
  stack: string[];
  cover: string;
  lead: string;
  role: string;
  challenge?: string;
  why?: string[];
  shots: [string, string, string, string | null][];
}
export const projects: Project[] = [
  {
    slug: "etqan",
    name: "Etqan",
    sub: "Course enrollment & student dashboards|اشتراكات الكورسات ولوحات الطلاب",
    url: "https://et-qan.vercel.app/",
    repo: "Etqan",
    stack: [
      "Angular 22 · TypeScript",
      "Firebase Authentication",
      "Cloud Firestore",
      "Cloudinary",
    ],
    cover: "Etqan-Home",
    lead: "I built an enrollment platform where students compare class times and teachers review requests without losing track of group capacity.|طوّرت منصة تتيح للطالب مقارنة مواعيد المجموعات، وتساعد المدرّس على مراجعة طلبات الاشتراك ومتابعة الأماكن المتاحة.",
    role: "I built both sides of the enrollment process, from course search and receipt upload to the teacher’s approval screen. I configured authentication, structured the Firestore data and deployed the application on Vercel.|نفّذت رحلة الاشتراك بالكامل، من البحث عن الكورس ورفع إيصال التحويل إلى مراجعة الطلب في لوحة المدرّس. جهّزت تسجيل الدخول وبنية البيانات في Firestore ونشرت التطبيق على Vercel.",
    challenge:
      "Two students can see the same last seat. I check capacity in a Firestore transaction so the decision uses current enrollment data, and check duplicate requests separately.|قد يرى طالبان نفس المكان الأخير متاحًا. لذلك أتحقق من السعة داخل معاملة في Firestore اعتمادًا على أحدث بيانات الاشتراك، وأفحص تكرار الطلبات بشكل منفصل.",
    why: [
      "Lazy-loaded pages separate the catalogue and the student and teacher workflows.|تحميل الصفحات عند الحاجة وفصل مسارات الطالب والمدرّس عن الكتالوج.",
      "Sign-in works alongside route guards for each user role.|تسجيل الدخول مع التحقق من دور المستخدم قبل فتح الصفحات.",
      "Live request updates and transactional checks on group capacity.|تحديث حالة الطلبات لحظيًا والتحقق من سعة المجموعات.",
      "Stores transfer receipts for teacher review.|تخزين صور إيصالات التحويل لمراجعتها.",
    ],
    shots: [
      [
        "Etqan-Home",
        "Explore the centre|التعرّف على السنتر",
        "A direct path from the homepage to the course catalogue.|وصول مباشر من الصفحة الرئيسية إلى الكورسات.",
        "",
      ],
      [
        "Etqan-Courses",
        "Find a course|البحث عن كورس",
        "Search by teacher or course and filter by grade and subject.|البحث باسم المدرّس أو الكورس والتصفية حسب الصف والمادة.",
        "all-courses",
      ],
      [
        "Etqan-Details",
        "Review details|تفاصيل الكورس",
        "Check the teacher, price and course content together.|مراجعة اسم المدرّس والسعر والمحتوى في صفحة واحدة.",
        "course-details/tzkc9jVuyGV8VkSIbsxq",
      ],
      [
        "Etqan-Schedule",
        "Compare groups|مقارنة المجموعات",
        "Compare available days, rooms and times before applying.|مقارنة الأيام والقاعات والمواعيد قبل التقديم.",
        "course-details/tzkc9jVuyGV8VkSIbsxq",
      ],
      [
        "dashboard",
        "Student dashboard|لوحة الطالب",
        "Active courses, schedules and request statuses in one view.|الدورات النشطة ومواعيدها وحالة كل طلب في مكان واحد.",
        null,
      ],
    ],
  },
  {
    slug: "dawrak",
    name: "Dawrak",
    sub: "Bilingual queue booking|حجز الأدوار بالعربية والإنجليزية",
    url: "https://daw-rak.vercel.app/",
    repo: "dawrak",
    stack: ["Angular · TypeScript", "Angular Signals", "HttpClient · JWT"],
    cover: "daw-en",
    lead: "Dawrak helps visitors check a queue before leaving home. The booking demo uses sample data and does not reserve a real appointment.|يساعد دورك الزائر على معرفة وضع الطابور قبل مغادرة المنزل. النسخة التجريبية تستخدم بيانات توضيحية ولا تحجز موعدًا فعليًا.",
    role: "I developed the four-step flow for choosing a branch, selecting a service, reviewing details and confirming a booking. I also built the sign-in and ticket interfaces in Arabic and English.|نفّذت خطوات اختيار الفرع والخدمة ومراجعة البيانات وتأكيد الحجز، وبنيت شاشات الدخول والتذاكر بالعربية والإنجليزية.",
    challenge:
      "A language change affects more than labels. I separated booking selections from the translated interface and switched layout direction alongside the text.|تغيير اللغة يؤثر على ترتيب الشاشة بالكامل. فصلت اختيارات الحجز عن نصوص الواجهة وغيّرت اتجاه العرض مع اللغة.",
    why: [
      "Reusable screens and lazy-loaded routes.|شاشات قابلة لإعادة الاستخدام ومسارات تُحمّل عند الحاجة.",
      "Tracks selections across booking steps.|متابعة اختيارات الزائر بين خطوات الحجز.",
      "Request interceptors and session refresh for authenticated API calls.|إدارة طلبات الواجهة البرمجية وتجديد الجلسة.",
    ],
    shots: [
      [
        "daw-en",
        "English layout|الواجهة الإنجليزية",
        "Explore the booking and ticket entry points.|الوصول إلى الحجز والتذاكر.",
        "",
      ],
      [
        "daw-ar",
        "Arabic layout|الواجهة العربية",
        "Compare the navigation and reading direction.|مقارنة اتجاه القراءة ومواقع عناصر التنقل.",
        null,
      ],
      [
        "daw-steps",
        "Queue preview|استعراض الطوابير",
        "See service availability before you choose.|معرفة الخدمات المتاحة قبل الاختيار.",
        null,
      ],
      [
        "daw-book",
        "Account access|دخول الحساب",
        "Sign in to track tickets and notifications.|الدخول لمتابعة التذاكر والإشعارات.",
        "login",
      ],
    ],
  },
  {
    slug: "time-lens",
    name: "Time Lens",
    sub: "Historical VR experience & booking|تجربة تاريخية وحجز الواقع الافتراضي",
    url: "https://time-lens-dfxq.vercel.app/home",
    stack: ["Angular · TypeScript", "Angular Material", "Firebase"],
    cover: "lens-home",
    lead: "A web experience that introduces historical VR journeys and guides visitors from discovery to a protected booking form.|موقع يعرّف الزائر برحلات تاريخية في الواقع الافتراضي وينقله من استكشاف التجربة إلى نموذج الحجز بعد تسجيل الدخول.",
    role: "I built the website, including the experience overview, sign-in and registration screens, protected booking route and price calculation.|طوّرت الموقع بالكامل، بما فيه عرض التجربة وصفحات الدخول والتسجيل ومسار الحجز وحساب السعر.",
    challenge:
      "Visitors need to know the cost before committing. I connected the total directly to their form selections so the price changes as they edit the booking.|يحتاج الزائر إلى معرفة التكلفة قبل التأكيد. ربطت السعر باختيارات النموذج بحيث يتغير الإجمالي عند تعديل تفاصيل الحجز.",
    why: [
      "Loads pages on demand and checks access to the booking form.|تحميل الصفحات عند الطلب والتحقق من صلاحية فتح نموذج الحجز.",
      "Form controls for entering booking details.|عناصر إدخال بيانات الحجز.",
      "Account access for the booking journey.|إدارة الدخول إلى مسار الحجز.",
    ],
    shots: [
      [
        "lens-home",
        "Discover Time Lens|اكتشف التجربة",
        "The visitor’s first look at the virtual journey.|نظرة أولى على الرحلة الافتراضية.",
        "",
      ],
      [
        "lens-story",
        "Explore the features|المميزات",
        "How visitors explore history and interact with characters.|كيفية استكشاف التاريخ والتفاعل مع الشخصيات.",
        null,
      ],
      [
        "lens-more",
        "Visitor challenges|تحديات الزوار",
        "The education and tourism problems behind the concept.|المشكلات التعليمية والسياحية التي تعالجها الفكرة.",
        null,
      ],
    ],
  },
  {
    slug: "herfa",
    name: "Herfa",
    sub: "Handmade marketplace · Team project|سوق الحرف اليدوية · عمل جماعي",
    stack: [],
    cover: "herfa",
    lead: "A collaborative marketplace project bringing handcrafted products together in one catalogue.|مشروع جماعي يجمع منتجات الحرفيين اليدوية في كتالوج واحد.",
    role: "I worked alongside the project team on Herfa. The marketplace represents our shared work.|شاركت ضمن فريق تطوير حرفة، والمنصة المعروضة ثمرة عمل الفريق معًا.",
    shots: [
      [
        "herfaHome",
        "Storefront|الصفحة الرئيسية",
        "The landing page introduces the makers’ work.|الواجهة الرئيسية للتعريف بأعمال الحرفيين.",
        null,
      ],
      [
        "herfa",
        "Product catalogue|كتالوج المنتجات",
        "Search, filter and compare items before adding them to the cart.|البحث والتصفية ومقارنة المنتجات قبل إضافتها إلى السلة.",
        null,
      ],
    ],
  },
];
export const services = [
  [
    "M3 4h18v13H3z M8 21h8 M12 17v4 M3 8h18",
    "Responsive websites|مواقع متجاوبة",
    "I turn designs into pages that adapt to phone, tablet and desktop layouts. Resize the sample below.|أحوّل التصميم إلى صفحات تتكيف مع الهاتف والتابلت والكمبيوتر. جرّب تغيير عرض النموذج.",
  ],
  [
    "M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M8 15l3 3 5-5",
    "Booking systems|أنظمة الحجز",
    "I build step-by-step forms for choosing a branch, service and appointment, with a review before confirmation.|أطوّر مسارًا لاختيار الفرع والخدمة والموعد ومراجعة البيانات قبل التأكيد.",
  ],
  [
    "M3 21h18 M5 17v-5 M12 17V4 M19 17V8",
    "Reporting dashboards|لوحات التقارير",
    "I build reporting views with date filters and charts for comparing activity over time.|أبني لوحات تقارير فيها فلاتر زمنية ورسوم لمقارنة النشاط خلال الفترات المختلفة.",
  ],
  [
    "M2 12h5l3-8 4 16 3-8h5",
    "Real-time tracking|المتابعة اللحظية",
    "I connect dashboards to live data so customers can track their place in a queue or the status of an application.|أربط الواجهات بالبيانات اللحظية لمتابعة الدور أو حالة الطلب من دون إعادة تحميل الصفحة.",
  ],
  [
    "M3 5h12 M9 3v2 M5 9l7 7 M13 5q-2 9-10 12 M13 21l4-11 4 11 M15 17h5",
    "Arabic & English interfaces|واجهات عربية وإنجليزية",
    "I adapt page direction, navigation, labels and form controls for both languages. Try the same action in each layout.|أضبط اتجاه الصفحة والتنقل والنماذج للغتين. جرّب نفس الإجراء بالاتجاهين.",
  ],
  [
    "M7 8l-5 4 5 4 M17 8l5 4-5 4 M14 4l-4 16",
    "API integration|ربط الواجهات بالبيانات",
    "I connect components to REST APIs and design loading, empty and retry states. Try a simulated request.|أربط مكونات التطبيق بخدمات REST وأصمم حالات التحميل والنتائج الفارغة وإعادة المحاولة. جرّب محاكاة الطلب.",
  ],
  [
    "M4 10h16v11H4z M7 10V7a5 5 0 0110 0v3 M12 14v3",
    "Role-based dashboards|لوحات حسب الصلاحيات",
    "I build distinct screens for customers and staff, from sign-in to role-specific actions. Switch roles in this sample.|أطوّر واجهات مخصصة للعملاء والموظفين من تسجيل الدخول إلى الإجراءات الخاصة بكل دور. بدّل الدور في النموذج.",
  ],
  [
    "M3 4h18v16H3z M3 10h18 M3 15h18 M9 10v10",
    "Searchable catalogues|كتالوجات قابلة للبحث",
    "I build product and course catalogues with search, filters and clear empty states. Try a search below.|أطوّر كتالوجات للمنتجات والدورات مع بحث وفلاتر ورسالة واضحة عند غياب النتائج.",
  ],
];
export const jobs = [
  [
    "2026",
    "Independent frontend developer|مطوّر واجهات مستقل",
    "Etqan · Dawrak · Time Lens",
    "I built three Angular applications from the first screen through deployment. For Etqan I connected student enrollment to teacher review. For Dawrak I managed booking state across four steps in two languages. For Time Lens I built the sign-in and pricing flow for VR bookings.|طوّرت ثلاثة تطبيقات Angular من الواجهة الأولى حتى النشر. في إتقان ربطت تسجيل الطلاب بمراجعة المدرّس. في دورك أدرت حالة الحجز خلال أربع خطوات بلغتين. وفي Time Lens نفّذت تسجيل الدخول وتحديث أسعار حجز تجارب الواقع الافتراضي.",
  ],
  [
    "2025",
    "Freelance web developer|مطوّر ويب حر",
    "Document & video summarization|تلخيص المستندات والفيديو",
    "I developed the frontend for a Flask application that summarizes PDFs, books and videos. I connected the interface to the summarization model so users could submit content and read the result in the same workflow.|طوّرت واجهة تطبيق مبني على Flask لتلخيص ملفات PDF والكتب ومقاطع الفيديو. ربطت الواجهة بنموذج التلخيص ليتمكن المستخدم من تقديم المحتوى وقراءة النتيجة في نفس المسار.",
  ],
  [
    "APR — OCT 2024|أبريل — أكتوبر ٢٠٢٤",
    "Frontend training|تدريب تطوير الواجهات",
    "Digital Egypt Pioneers Initiative|مبادرة رواد مصر الرقمية",
    "I completed the Frontend Developer track offered by Egypt’s Ministry of Communications and Information Technology.|أتممت مسار تطوير واجهات الويب ضمن مبادرة وزارة الاتصالات وتكنولوجيا المعلومات المصرية.",
  ],
  [
    "2026",
    "BSc in Computer Science|بكالوريوس علوم الحاسب",
    "Suez Canal University|جامعة قناة السويس",
    "Faculty of Computers and Information · Grade: Very Good|كلية الحاسبات والمعلومات · التقدير العام جيد جدًا",
  ],
];
