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
  userRoles?: { name: string; image: string; permissions: string; example: string }[];
  challenge?: string;
  why?: string[];
  shots: [string, string, string][];
}
export const projects: Project[] = [
  {
    slug: "etqan",
    name: "Etqan",
    sub: "Learning centre management|إدارة المجموعات والاشتراكات والحضور",
    url: "https://et-qan.vercel.app/",
    repo: "Etqan",
    stack: [
      "Angular 22 · TypeScript",
      "Firebase Authentication",
      "Cloud Firestore",
      "Cloudinary",
    ],
    cover: "Etqan-Cover.png",
    userRoles: [
      {
        name: "Student|الطالب",
        image: "Etqan-Student.png",
        permissions: "Compares class schedules, uploads a payment receipt and follows the enrollment decision. Once enrolled, the student can check attendance, lesson dates and course materials.|يقارن مواعيد المجموعات ويرفع إيصال التحويل ويتابع قرار الاشتراك. وبعد القبول يراجع حضوره وجدول حصصه وملفات الدورة.",
        example: "A chemistry student checks the calendar before leaving home, spots a cancelled lesson and opens the revision sheet for the next class.|يفتح طالب الكيمياء الجدول قبل الذهاب إلى السنتر، فيلاحظ إلغاء حصة ويفتح مذكرة المراجعة استعدادًا للحصة التالية.",
      },
      {
        name: "Teacher|المدرّس",
        image: "Etqan-Teacher.png",
        permissions: "Creates courses and groups, sets schedules and capacity, reviews receipts, assigns assistants and shares materials with a course or a specific group.|ينشئ الدورات والمجموعات، ويحدّد المواعيد والسعة، ويراجع إيصالات الدفع، ويوزّع المجموعات على المساعدين، وينشر الملفات لدورة كاملة أو لمجموعة محددة.",
        example: "A teacher reviews a renewal for an existing student. Approving it records the new paid month without counting the student twice.|يراجع المدرّس طلب تجديد لطالب مسجّل بالفعل. عند الموافقة يُضاف الشهر المدفوع إلى اشتراك الطالب دون احتساب مقعد ثانٍ.",
      },
      {
        name: "Assistant|المساعد",
        image: "Etqan-Assistant.png",
        permissions: "Sees today’s lessons for assigned groups, marks attendance while registration is open, finalizes the roster and reviews past sessions.|يراجع حصص اليوم للمجموعات المسندة إليه، ويسجّل الحضور خلال الوقت المتاح، ثم يعتمد الكشف ويراجع سجلات الحصص السابقة.",
        example: "For the 10 am class, the assistant filters the five-student roster to find the two students who have not yet checked in. The names shown are fictional.|في حصة العاشرة، يختار المساعد «لم يُسجّل» ليراجع الطالبين المتبقيين من أصل خمسة قبل اعتماد الكشف. الأسماء في المثال افتراضية.",
      },
      {
        name: "Administrator|مسؤول النظام",
        image: "Etqan-Admin.png",
        permissions: "Manages courses and groups across the centre, reviews teacher applications, monitors subscriptions and payments, and checks the activity log.|يدير الدورات والمجموعات على مستوى السنتر، ويراجع طلبات انضمام المدرّسين واشتراكات الطلاب والمدفوعات، ويتابع سجل العمليات.",
        example: "To find a place for a new student, the administrator filters groups by course and teacher, then compares class times and remaining seats.|للبحث عن مكان لطالب جديد، يحدّد المسؤول الدورة والمدرّس ثم يقارن مواعيد المجموعات وعدد المقاعد المتبقية في كل مجموعة.",
      },
    ],
    lead: "Etqan brings course discovery, payment verification and enrollment into one workflow. Students compare schedules, upload a payment receipt and follow their request in real time. Teachers review each request against the group’s current capacity.|تجمع إتقان بين اختيار الدورة والتحقق من الدفع وإدارة الاشتراكات. يقارن الطالب مواعيد المجموعات، ويرفع إيصال التحويل، ويتابع حالة طلبه لحظيًا. ويراجع المدرّس كل طلب وفق عدد المقاعد المتاحة وقت الموافقة.",
    role: "I was the sole developer of Etqan. I built the public website and all four dashboards in Angular, developed the backend with NestJS, and designed the Firestore data model. I also implemented authentication, role-based access, monthly enrollment and attendance tracking, and deployed the application.|طوّرت منصة إتقان بالكامل بمفردي. بنيت الموقع العام ولوحات الطالب والمدرّس والمساعد والإدارة باستخدام Angular، وطوّرت خدمات الخادم باستخدام NestJS، وصمّمت بنية البيانات في Firestore. وتولّيت أيضًا تنفيذ تسجيل الدخول وإدارة الصلاحيات والاشتراكات الشهرية ومتابعة الحضور، ثم نشرت التطبيق.",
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
        "Etqan-Landing.png",
        "Explore the centre|التعرّف على السنتر",
        "A direct path from the homepage to the course catalogue.|وصول مباشر من الصفحة الرئيسية إلى الكورسات.",
      ],
      [
        "Etqan-Groups.png",
        "Compare groups|مقارنة المجموعات",
        "Compare available days, rooms and times before applying.|مقارنة الأيام والقاعات والمواعيد قبل التقديم.",
      ],
      [
        "Etqan-requests.png",
        "Tracking a request|متابعة طلب الاشتراك",
        "A student compares a pending chemistry request with an approved maths enrollment and checks the payment month for each.|يقارن الطالب بين طلب الكيمياء قيد المراجعة واشتراك الرياضيات المقبول، ويراجع شهر الدفع لكل طلب.",
      ],
      [
        "Etqan-review.png",
        "The last seat|المقعد الأخير",
        "The teacher checks the payment details and sees one seat left before approving or declining the request.|يراجع المدرّس بيانات التحويل ويظهر له أن هناك مقعدًا واحدًا متبقيًا قبل قبول الطلب أو رفضه.",
      ],
      [
        "Etqan-renewal.png",
        "Monthly renewal|تجديد الاشتراك الشهري",
        "The student sees the last paid month for each course and can renew an expired subscription from the same page.|يعرف الطالب آخر شهر مدفوع لكل دورة، ويستطيع تجديد الاشتراك المنتهي من الصفحة نفسها.",
      ],
      [
        "Etqan-Student.png",
        "Student calendar|جدول الطالب",
        "Students can check upcoming lessons, cancellations and course files in one place.|يراجع الطالب مواعيد الحصص والإلغاءات ويفتح ملفات الدورة من الجدول نفسه.",
      ],
      [
        "Etqan-Materials.png",
        "Course materials|ملفات الدورة",
        "Students can open the revision sheet or download it from their course.|يفتح الطالب مذكرة المراجعة أو يحمّلها مباشرة من صفحة دوراته.",
      ],
      [
        "Etqan-Teacher.png",
        "Teacher groups|مجموعات المدرّس",
        "Teachers compare schedules, capacity and enrollment across their groups.|يتابع المدرّس مواعيد مجموعاته وسعة كل مجموعة وعدد الطلاب المسجّلين فيها.",
      ],
      [
        "Etqan-Assignments.png",
        "Assigning assistants|توزيع المجموعات",
        "The teacher selects which groups each assistant can manage.|يحدّد المدرّس المجموعات التي يتولّى كل مساعد متابعة حضورها.",
      ],
      [
        "Etqan-Assistant.png",
        "Taking attendance|تسجيل الحضور",
        "The assistant’s roster, rendered locally with fictional student data.|واجهة المساعد لتسجيل الحضور، معروضة محليًا ببيانات طلاب افتراضية.",
      ],
      [
        "Etqan-attendance.png",
        "Attendance record|سجل الحضور والغياب",
        "The monthly view distinguishes attendance, absence and excused absence and lists the date of each lesson.|يميّز ملخص الشهر بين الحضور والغياب والغياب بعذر، ويعرض حالة كل حصة وتاريخها.",
      ],
      [
        "Etqan-Admin.png",
        "Group management|إدارة المجموعات",
        "Administrators filter groups by course or teacher and compare enrollment against available seats.|تُصفّي الإدارة المجموعات حسب الدورة أو المدرّس وتراجع عدد المسجّلين مقارنة بسعة كل مجموعة.",
      ],
    ],
  },
  {
    slug: "dawrak",
    name: "Dawrak",
    sub: "Real-time queue management|حجز الأدوار وإدارة الطوابير لحظيًا",
    url: "https://daw-rak.vercel.app/",
    repo: "dawrak",
    stack: ["Angular 22 · TypeScript", "Angular Signals", "NestJS · JWT", "PostgreSQL · Prisma", "Socket.IO"],
    cover: "daw-cover-en.png",
    userRoles: [
      {
        name: "Customer|العميل",
        image: "daw-called.png",
        permissions: "Books a turn, tracks each ticket, and can cancel while waiting. When called, the customer sees which counter to visit.|يحجز دوره ويتابع كل تذكرة، ويمكنه إلغاؤها أثناء الانتظار. وعند النداء يظهر له رقم الشباك الذي يتوجّه إليه.",
        example: "The customer is called to counter 2 for G-014 while D-013 stays in the dental queue.|يتوجّه العميل إلى الشباك ٢ للكشف العام بتذكرة G-014، وتظل تذكرة الأسنان D-013 في الانتظار.",
      },
      {
        name: "Counter staff|موظف الشباك",
        image: "daw-counter.png",
        permissions: "Opens or pauses a counter, calls the next ticket, and records the start and end of service. Staff can repeat a call or mark a no-show.|يفتح الشباك أو يوقفه مؤقتًا، ويستدعي التذكرة التالية ويسجّل بداية الخدمة ونهايتها. ويمكنه إعادة النداء أو تسجيل عدم الحضور.",
        example: "Five customers are waiting for dental exams. The employee at counter 1 calls the next ticket and starts service when the customer arrives.|ينتظر خمسة عملاء كشف الأسنان. يستدعي موظف الشباك ١ التذكرة التالية، ويبدأ الخدمة عند وصول العميل.",
      },
      {
        name: "Branch manager|مدير الفرع",
        image: "daw-manager-services.png",
        permissions: "Manages services, counters and staff accounts within the assigned branch. Monitors queues and compares wait times across its services.|يدير الخدمات والشبابيك وحسابات الموظفين داخل فرعه، ويتابع الطوابير ويقارن أوقات الانتظار بين خدمات الفرع.",
        example: "At Nasr City, the manager sets the average duration to 10 minutes for a general exam and 15 for a dental exam. These values inform the customer’s wait estimate.|يضبط مدير فرع مدينة نصر متوسط الكشف العام على ١٠ دقائق وكشف الأسنان على ١٥ دقيقة. يستخدم النظام القيمتين لحساب الانتظار المتوقع للعميل.",
      },
      {
        name: "Administrator|مسؤول النظام",
        image: "daw-branches.png",
        permissions: "Creates and updates branches, assigns managers, and reviews operations and performance reports across all branches.|يضيف الفروع ويحدّث بياناتها، وينشئ حسابات المديرين ويربطها بفروعهم، ويراجع التشغيل وتقارير الأداء على مستوى النظام كله.",
        example: "When opening the Heliopolis branch, the administrator adds its location, assigns a manager and checks that the lab service has a counter.|عند افتتاح فرع مصر الجديدة، يضيف المسؤول موقعه ويعيّن مديرًا للفرع ويتأكد من تخصيص شباك لخدمة التحاليل الطبية.",
      },
    ],
    lead: "Dawrak lets customers book a place in a queue, see how many people are ahead of them and know which counter to visit when called. The same ticket connects the customer’s screen to the staff workspace and the branch’s performance reports.|يتيح «دورك» للعميل حجز دوره ومعرفة عدد الأشخاص قبله والوقت المتوقع، ثم يوجّهه إلى الشباك المحدد عند النداء. وتربط التذكرة نفسها بين ما يراه العميل وما يديره الموظف وما يتابعه مدير الفرع في تقارير الأداء.",
    role: "I designed and built Dawrak from scratch as the sole developer. I developed the Arabic and English interfaces in Angular, built the API in NestJS, and designed the PostgreSQL database with Prisma. I implemented the four user roles, live notifications and reporting, then deployed the application on Vercel with the database hosted on Supabase.|صمّمت «دورك» وطوّرته بالكامل بمفردي من الصفر. بنيت الواجهات العربية والإنجليزية باستخدام Angular، وطوّرت خدمات الخادم باستخدام NestJS، وصمّمت قاعدة بيانات PostgreSQL باستخدام Prisma. نفّذت صلاحيات العميل والموظف والمدير ومسؤول النظام، وربطت الإشعارات اللحظية والتقارير بحركة التذاكر، ثم نشرت التطبيق على Vercel واستضفت قاعدة البيانات على Supabase.",
    challenge:
      "The estimate is specific to each ticket. Dawrak multiplies the number of people ahead by the average service time and divides by the number of open counters. In this demo, both tickets have three people ahead. With one counter each, a general exam takes 10 minutes on average and a dental exam takes 15. That gives the customer two estimates, 30 and 45 minutes.|يحسب «دورك» الانتظار لكل تذكرة بضرب عدد الأشخاص قبل العميل في متوسط مدة الخدمة، ثم قسمة الناتج على عدد الشبابيك المفتوحة. في هذه اللقطة التجريبية، أمام العميل ثلاثة أشخاص في كل طابور، ولكل خدمة شباك واحد. متوسط الكشف العام ١٠ دقائق وكشف الأسنان ١٥ دقيقة، لذلك يظهر تقديران مختلفان رغم تساوي عدد المنتظرين.",
    why: [
      "Separate routes give customers, staff, managers and administrators the tools they need for each task.|لكل من العميل والموظف والمدير ومسؤول النظام مسارات تعرض الأدوات المناسبة لدوره.",
      "Signals keep the selected branch and service available to the booking summary as the customer moves between steps.|تحتفظ الواجهة باختيارات العميل بين خطوات الحجز وتعرضها في ملخص المراجعة.",
      "The API checks the user’s role before allowing counter operations or access to branch reports.|يتحقق الخادم من صلاحيات المستخدم قبل السماح بإدارة الشبابيك أو الاطلاع على تقارير الفرع.",
      "A unique sequence per service and day keeps ticket numbers distinct. Transactions coordinate calls when several counters request the next ticket.|لكل خدمة تسلسل يومي يمنع تكرار أرقام التذاكر. وتنظّم معاملات قاعدة البيانات استدعاء الدور التالي عند تزامن الطلبات من عدة شبابيك.",
      "Ticket notifications and counter updates reach connected screens without a manual refresh.|تصل إشعارات التذاكر وتغييرات حالة الشبابيك إلى الشاشات المتصلة دون تحديث الصفحة يدويًا.",
    ],
    shots: [
      [
        "daw-en.png",
        "Book or track a turn|احجز دورك أو تابعه",
        "Customers can switch between Arabic and English without losing their booking selections.|يستطيع العميل التبديل بين العربية والإنجليزية دون فقدان اختيارات الحجز.",
      ],
      [
        "daw-customer-booking.png",
        "Choose a branch|اختيار الفرع",
        "The customer selects a branch, then chooses from its available services.|يختار العميل الفرع أولًا، ثم يحدّد الخدمة من بين خدمات هذا الفرع.",
      ],
      [
        "daw-review.png",
        "Review the booking|مراجعة الحجز",
        "The customer checks the branch address and service before confirming. Here they chose a general exam in Nasr City.|يراجع العميل عنوان الفرع والخدمة قبل التأكيد. في هذا المثال اختار الكشف العام بفرع مدينة نصر.",
      ],
      [
        "daw-waiting.png",
        "Estimated wait by ticket|الانتظار لكل تذكرة",
        "Three people are ahead in each queue. Ticket G-014 shows 30 minutes, while D-013 shows 45.|أمام العميل ٣ أشخاص في كل طابور. الانتظار المتوقع ٣٠ دقيقة للتذكرة G-014 و٤٥ دقيقة للتذكرة D-013.",
      ],
      [
        "daw-called.png",
        "Called to counter 2|النداء إلى الشباك ٢",
        "G-014 now shows where to go. The dental ticket stays in the waiting queue.|تظهر للتذكرة G-014 رسالة توجّه العميل إلى الشباك ٢، وتظل تذكرة الأسنان في الانتظار.",
      ],
      [
        "daw-serving.png",
        "Service in progress|تقديم الخدمة",
        "When staff start the appointment, the customer sees that service is underway at counter 2.|عندما يبدأ الموظف الخدمة، تتغيّر حالة التذكرة على شاشة العميل ويظل رقم الشباك ظاهرًا.",
      ],
      [
        "daw-history.png",
        "Ticket history|سجل التذاكر",
        "G-014 moves to the completed list with its service duration. D-013 remains active and can still be cancelled.|تنتقل G-014 إلى السجل مع مدة الخدمة، وتظل تذكرة الأسنان نشطة ويمكن إلغاؤها.",
      ],
      [
        "daw-staff.png",
        "Staff workspace|شاشة الموظف",
        "Staff choose a counter to start their shift and manage its queue.|يختار الموظف شباك الخدمة لبدء ورديته وإدارة الطابور.",
      ],
      [
        "daw-counter.png",
        "Running a counter|تشغيل الشباك",
        "The employee sees five waiting tickets and can call the next customer.|يرى الموظف خمس تذاكر منتظرة ويمكنه استدعاء العميل التالي.",
      ],
      [
        "daw-manager-services.png",
        "Branch services|خدمات الفرع",
        "Managers review service availability and average duration.|يراجع مدير الفرع الخدمات المتاحة ومتوسط مدة كل خدمة.",
      ],
      [
        "daw-branches.png",
        "Branch network|إدارة الفروع",
        "Administrators review locations and the services and counters at each branch.|يتابع مسؤول النظام مواقع الفروع والخدمات والشبابيك في كل فرع.",
      ],
      [
        "daw-admin-reports.png",
        "Performance reports|تقارير الأداء",
        "Compare waiting and service times across a selected period using demo data.|مقارنة وقت الانتظار بمدة تقديم الخدمة خلال فترة محددة ببيانات تجريبية.",
      ],
    ],
  },
  {
    slug: "time-lens",
    name: "Time Lens",
    sub: "VR landing page & booking|صفحة هبوط وحجز لتجربة واقع افتراضي",
    url: "https://time-lens-dfxq.vercel.app/home",
    stack: ["Angular · TypeScript", "Angular Material", "Firebase"],
    cover: "lens-home.png",
    lead: "Time Lens is a responsive landing page for a virtual journey through ancient Egypt. Visitors can explore the experience, compare software and headset packages, and review the total cost before booking.|تايم لينس صفحة هبوط متجاوبة تقدّم رحلة افتراضية إلى مصر القديمة. يستكشف الزائر التجربة، ويقارن بين البرنامج وحده والباقة التي تشمل نظارة الواقع الافتراضي، ويراجع التكلفة قبل الحجز.",
    role: "I built the landing page and booking flow from scratch in Angular. I connected Firebase Authentication to visitor profiles in Firestore so returning visitors can book without retyping their contact details.|طوّرت صفحة الهبوط ومسار الحجز من الصفر باستخدام Angular. وربطت تسجيل الدخول عبر Firebase بملفات الزوار في Firestore لتعبئة بيانات التواصل تلقائيًا عند الحجز.",
    challenge: "The price depends on the package, headset and group size. I show the headset selector only when it applies and recalculate the order summary whenever a selection changes.|يتغيّر السعر حسب الباقة ونوع النظارة وعدد المشاركين. لذلك أظهرت اختيار النظارة فقط عند الحاجة، وربطت ملخص الحجز بكل تغيير ليرى الزائر السعر فورًا.",
    why: [
      "Angular loads the account and booking pages on demand.|يحمّل Angular صفحات الحساب والحجز عند الحاجة.",
      "Material form controls keep package and headset choices consistent.|استخدمت عناصر Angular Material لاختيار الباقة والنظارة في نموذج الحجز.",
      "Firebase Authentication handles sign-in and Firestore stores profiles and bookings.|يدير Firebase Authentication تسجيل الدخول ويحفظ Firestore ملفات الزوار والحجوزات.",
    ],
    shots: [
      ["lens-home.png","A journey through ancient Egypt|رحلة إلى مصر القديمة","Visitors can explore the VR experience or go straight to booking from the opening screen.|من أول شاشة، يختار الزائر بين استكشاف التجربة والانتقال مباشرة إلى الحجز."],
      ["lens-features.png","Inside the experience|داخل التجربة","Four cards introduce historical exploration, immersive technology, AI guides and cultural preservation.|أربع بطاقات تشرح استكشاف التاريخ وتقنيات الواقع الافتراضي والمرشدين بالذكاء الاصطناعي والحفاظ على التراث."],
      ["lens-challenges.png","Why bring history into VR?|لماذا نعرض التاريخ بالواقع الافتراضي؟","The page connects the product to familiar barriers such as distance, language and limited access to historic sites.|يوضّح القسم كيف تخدم التجربة من تعوقهم المسافة أو اللغة عن زيارة المواقع التاريخية."],
      ["lens-signup.png","Create a visitor account|إنشاء حساب زائر","Visitors enter contact details once. The booking form reuses their profile to save time.|يدخل الزائر بيانات التواصل مرة واحدة، ثم تظهر تلقائيًا في نموذج الحجز."],
      ["lens-login.png","Sign in to book|تسجيل الدخول للحجز","Returning visitors sign in with their email and password before opening the booking form.|يسجّل الزائر العائد دخوله بالبريد وكلمة المرور للوصول إلى نموذج الحجز."],
      ["lens-booking.png","Booking summary|ملخص الحجز","The order summary shows the Meta Quest 3 package at $700 for one visitor before confirmation.|يعرض ملخص الحجز تكلفة باقة Meta Quest 3 لزائر واحد، وهي ٧٠٠ دولار قبل التأكيد."],
    ],
  },
  {
    slug: "herfa",
    name: "Herfa",
    sub: "Handmade marketplace · Team project|سوق الحرف اليدوية · عمل جماعي",
    stack: ["Angular 18 · TypeScript", "Bootstrap · SCSS", "RxJS · Firebase Realtime Database"],
    cover: "herfa-home.png",
    lead: "Herfa is a marketplace for Egyptian handmade goods. Shoppers can search by name, narrow the collection by category and price, and adjust quantities in their cart. Makers can list a piece with its materials, dimensions and a photograph.|حِرفة سوق إلكتروني للمشغولات اليدوية المصرية. يبحث المتسوّق بالاسم، ويحدّد الفئة والميزانية، ثم يراجع الكميات والتكلفة في السلة. ويستطيع الحرفي عرض قطعته بصورة توضّح شكلها وبيانات تشرح خامتها وأبعادها.",
    role: "I was part of the team that developed Herfa in Angular. Together we built the storefront, the shopping cart and the tools for listing and managing handmade products.|شاركتُ ضمن فريق تطوير حِرفة باستخدام Angular. عملنا معًا على واجهة المتجر وسلة التسوّق وأدوات إضافة المشغولات اليدوية وإدارة المعروضات.",
    challenge: "A search for macramé can return both wall decor and plant holders. We kept the photo, name and price in the same position on every card so shoppers can compare designs and add a piece without leaving the results.|قد يعرض البحث عن المكرمية تعليقات حائط وحوامل نباتات معًا. ثبّتنا موضع الصورة والاسم والسعر في كل بطاقة ليقارن المتسوّق بين التصاميم ويضيف القطعة إلى السلة من نفس النتائج.",
    why: [
      "Angular components separate the catalogue, product forms and shopping cart.|قسّمنا المتجر إلى مكوّنات للكتالوج ونماذج المنتجات وسلة التسوّق.",
      "The product grid adapts to the screen width, with SCSS for the storefront’s visual identity.|يتكيّف عدد أعمدة المنتجات مع عرض الشاشة، واستخدمنا SCSS لتنسيق واجهة المتجر.",
      "Angular services load product records from Firebase and expose the collection through RxJS.|تجلب خدمات Angular بيانات المنتجات من Firebase وتتيحها لمكوّنات العرض عبر RxJS.",
    ],
    shots: [
      ["herfa-home.png","Herfa storefront|واجهة حِرفة","The opening screen introduces Egyptian crafts and leads visitors to the collection.|تقدّم الواجهة الحرف المصرية وتوجّه الزائر إلى مجموعة المنتجات."],
      ["herfa-catalogue.png","Browse the collection|تصفّح المعروضات","Each card pairs a photograph and price with shortcuts to the details and cart.|تجمع البطاقة بين الصورة والسعر وزرّين للتفاصيل والإضافة إلى السلة."],
      ["herfa-search.png","Search for macramé|البحث عن المكرمية","Typing “Macrame” brings wall hangings and plant holders into one view for comparison.|تعرض كتابة «Macrame» تعليقات الحائط وحوامل النباتات معًا لمقارنة الأشكال والأسعار."],
      ["herfa-filter.png","Set a budget|تحديد الميزانية","Shoppers can enter a category and a maximum price, then apply or clear both filters.|يستطيع المتسوّق تحديد الفئة والحد الأقصى للسعر ثم تطبيق الفلاتر أو مسحها."],
      ["herfa-cart.png","Review the cart|مراجعة السلة","Two wall hangings at $80 each and one $50 decoration bring the subtotal to $210.|قطعتان من المكرمية بسعر ٨٠ دولارًا للقطعة وزينة بـ٥٠ دولارًا ترفع الإجمالي إلى ٢١٠ دولارات."],
      ["herfa-login.png","Sign in|تسجيل الدخول","Members sign in with their email before opening the product submission form.|يسجّل العضو الدخول ببريده الإلكتروني قبل فتح نموذج إضافة منتج."],
      ["herfa-add.png","List a handmade piece|إضافة قطعة يدوية","The listing form collects the material, dimensions, quantity, price, description and photo.|يجمع النموذج بيانات الخامة والأبعاد والكمية والسعر والوصف وصورة القطعة."],
      ["herfa-inventory.png","Manage listings|إدارة المعروضات","The product table places photos, names, quantities and prices next to the edit and delete controls.|يعرض جدول المنتجات الصورة والاسم والكمية والسعر بجوار خيارات التعديل والحذف."],
    ],
  },
  {
    slug: "summariiq",
    name: "SummariIQ",
    sub: "Document & video summarizer · Frontend and API integration|تلخيص المستندات والفيديو · تطوير الواجهات وربط الخدمات",
    cover: "summari-home.png",
    stack: ["HTML · CSS · JavaScript", "Flask · Fetch API", "Browser storage"],
    lead: "SummariIQ helps students turn reading material and recorded lectures into shorter study notes. They can choose the length, read the result alongside the upload form and reopen previous summaries in the same browser.|يساعد SummariIQ الطلاب على اختصار مواد القراءة والمحاضرات المسجّلة إلى ملاحظات للمراجعة. يحدّد الطالب طول الملخص، ويقرأ النتيجة بجوار نموذج الرفع، ثم يعود إلى ملخصاته السابقة من المتصفح نفسه.",
    role: "I built the responsive frontend and connected it to the Flask endpoints for document summaries, video summaries and chat. My teammate developed the model. I handled file selection, request states, error messages and the way results are displayed and saved in the browser.|عملنا على المشروع كفريق من شخصين. طوّرتُ الواجهات المتجاوبة وربطتها بخدمات Flask لتلخيص الملفات والفيديو والمحادثة، وتولّى زميلي تطوير النموذج. نفّذت اختيار الملفات وحالات الانتظار ورسائل الخطأ وعرض النتائج وحفظها في المتصفح.",
    challenge: "A PDF summary takes a sentence count, while a video summary takes a word limit. I kept the layout consistent and changed the controls and instructions for each format. For books and slides, the interface asks for a PDF export.|يعتمد تلخيص ملفات PDF على عدد الجمل، بينما يحتاج الفيديو إلى حد أقصى للكلمات. حافظت على ترتيب الواجهة وغيّرت الحقول والتعليمات حسب نوع المحتوى. وللكتب والعروض، توضّح الواجهة ضرورة رفع نسخة بصيغة PDF.",
    why: [
      "The upload form and result sit side by side on larger screens and stack on phones.|يظهر نموذج الرفع والملخص جنبًا إلى جنب على الشاشات الكبيرة، ويأتي الملخص أسفل النموذج على الهاتف.",
      "I used FormData to send each file and its length settings, then displayed the response without reloading the page.|استخدمت FormData لإرسال الملف وإعدادات الطول، وعرضت الاستجابة دون إعادة تحميل الصفحة.",
      "Local storage keeps the latest 20 summaries with filenames and timestamps for quick access.|يحفظ المتصفح آخر ٢٠ ملخصًا مع اسم الملف ووقت التلخيص لتسهيل الرجوع إليها.",
    ],
    shots: [
      ["summari-home.png","Choose a study tool|اختيار أداة المذاكرة","The home page separates papers, lectures, slides and books so students can start with the material they have.|تبدأ الرحلة باختيار نوع المادة الدراسية، من الأوراق البحثية والمحاضرات إلى العروض والكتب."],
      ["summari-index.png","Set the summary length|تحديد طول الملخص","Students select a PDF or drop it into the upload area, then choose how many sentences to extract.|يختار الطالب ملف PDF أو يسحبه إلى منطقة الرفع، ثم يحدّد عدد الجمل المطلوبة."],
      ["summari-result.png","Read and copy the result|قراءة النتيجة ونسخها","This example shows how the summary appears beside the controls. Students can copy it or adjust the length and try again.|يوضّح المثال شكل الملخص بجوار إعدادات الملف. يمكن نسخ النص أو تغيير عدد الجمل وإعادة التلخيص."],
      ["summari-video.png","Summarize a lecture|تلخيص محاضرة","Switching to video changes the upload format and replaces the sentence count with a word limit.|عند اختيار الفيديو تتغيّر صيغة الملف المطلوبة، ويحدّد الطالب الحد الأقصى للكلمات بدل عدد الجمل."],
      ["summari-history.png","Revisit earlier notes|مراجعة الملخصات السابقة","This sample history shows how students can reopen a summary by filename or remove it from the browser.|يوضّح سجل تجريبي كيف يسترجع الطالب ملخصًا باسم الملف أو يحذفه من سجل المتصفح."],
      ["summari-chatbot.png","Start a conversation|بدء محادثة","Suggested prompts and a text field offer two ways to start chatting without uploading a file.|يمكن بدء المحادثة برسالة مقترحة أو كتابة سؤال مباشرة دون رفع ملف."],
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
    "Etqan · Dawrak · Time Lens — VR landing page with booking|إتقان · دورك · Time Lens — صفحة هبوط لحجز تجربة واقع افتراضي",
    "I built three Angular applications from the first screen through deployment. For Etqan I connected student enrollment to teacher review. I built Dawrak from scratch, from the bilingual booking flow to the queue API and reporting. I built the responsive Time Lens landing page for a VR tour of ancient Egypt, with Firebase sign-in and live booking prices.|طوّرت ثلاثة تطبيقات Angular من الواجهة الأولى حتى النشر. في إتقان ربطت تسجيل الطلاب بمراجعة المدرّس. وبنيت دورك من الصفر، من واجهة الحجز باللغتين إلى خدمات إدارة الطوابير والتقارير. وطوّرت لـ Time Lens صفحة هبوط متجاوبة لرحلة افتراضية إلى مصر القديمة، مع تسجيل الدخول عبر Firebase وحساب تكلفة الحجز لحظيًا.",
  ],
  [
    "2025",
    "Freelance web developer|مطوّر ويب حر",
    "SummariIQ · Frontend & Flask API integration (two-person team)|SummariIQ · تطوير الواجهات وربطها بخدمات Flask ضمن فريق من شخصين",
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

export const experience = [
  {
    job: jobs[0],
    summary: "Built and deployed three Angular applications for enrollment, queue booking and VR experiences.|طوّرت ونشرت ثلاثة تطبيقات Angular للاشتراك في الدورات وحجز الأدوار وتجارب الواقع الافتراضي.",
    highlights: [
      "Connected student enrollment, receipt uploads and teacher review in Etqan.|ربطت تسجيل الطلاب ورفع الإيصالات بمراجعة المدرّس في إتقان.",
      "Built Dawrak independently, including booking, ticket tracking and branch reports. Built the Time Lens VR landing page with sign-in and live booking prices.|طوّرت دورك بالكامل بمفردي، بما يشمل الحجز ومتابعة التذاكر وتقارير الفروع. وطوّرت صفحة هبوط لتجربة Time Lens مع تسجيل الدخول وحساب تكلفة الحجز لحظيًا.",
    ],
    tools: ["Angular", "TypeScript", "Signals", "Firebase", "Cloudinary"],
    projects: [projects[0], projects[1], projects[2]],
  },
  {
    job: jobs[1],
    summary: "I built the SummariIQ frontend and integrated Flask APIs in a two-person team. My teammate developed the model.|طوّرت واجهات SummariIQ وربطتها بخدمات Flask ضمن فريق من شخصين، وتولّى زميلي تطوير النموذج.",
    highlights: [
      "Built the interface for submitting PDFs, books and video content.|نفّذت واجهة تقديم ملفات PDF والكتب ومحتوى الفيديو.",
      "Connected the interface to the summarization model and displayed results in the same workflow.|ربطت الواجهة بنموذج التلخيص وعرضت النتائج ضمن نفس مسار الاستخدام.",
    ],
    tools: ["HTML", "CSS", "JavaScript", "Flask API"],
    projects: [projects[4]],
  },
];
export const education = [jobs[3], jobs[2]];
