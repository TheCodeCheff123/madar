## عن المشروع

مدار هو موقع إلكتروني يركز على اللغة العربية أولاً، مصمم لدار ساعات فاخرة خيالية. يركز المشروع على دعم ثنائي اللغة، حيث يتوفر المحتوى العربي في الجذر (`/`) والمحتوى الإنجليزي في المسار `/en`. يقدم الموقع تجربة سلسة وغامرة لاستكشاف الساعات الفاخرة، مع نماذج ثلاثية الأبعاد ومواصفات مفصلة.

## التفاصيل التقنية

### التثبيت والتطوير
لإعداد المشروع محليًا، استخدم الأوامر التالية:
```bash
npm install
npm run dev -- -p 3013
```

### الملفات الرئيسية والميزات
- **إدارة المحتوى**: يتم إدارة جميع النصوص وتفاصيل الساعات والمواصفات في الملف `lib/content.ts`.
- **الرسوم المتحركة للصفحة الرئيسية**: يتم التعامل مع المشاهد والانتقالات في `components/Scenes.tsx` و `components/Transition.tsx`.
- **نماذج ثلاثية الأبعاد للساعات**: يتم ترميز الساعات في `studio/watch.js`، مما يدعم كل من العارض ثلاثي الأبعاد الحي والصور المرسومة.
- **أدوات التصيير**: يتم تكوين الكاميرا والإضاءة في `studio/shots.js`. استخدم الأوامر التالية للتصيير:
    - `npm run art -- scene-name` (أضف `--film` للحصول على حلقة مدتها ثماني ثوانٍ أو `--preview` لمسودة سريعة).
    - يقوم `studio/all.sh` بتصيير جميع المشاهد. تأكد من بقاء الكمبيوتر مستيقظًا أثناء هذه العملية. يتطلب التصيير استخدام Google Chrome.

### قائمة التحقق قبل الإطلاق
- قم بتعيين متغير البيئة `CONTACT_EMAIL`.
- استبدل المواصفات المؤقتة وأحجام الإصدارات وأسماء المدن.
- تحقق من أن اسم المشروع متاح للاستخدام.

---

## About the Project

Madar is an Arabic-first website designed for a fictional luxury watch house. The project emphasizes bilingual support, with Arabic content available at the root (`/`) and English content accessible at `/en`. The website showcases a seamless and immersive experience for exploring high-end watches, complete with 3D models and detailed specifications.

## Technical Details

### Installation and Development
To set up the project locally, use the following commands:
```bash
npm install
npm run dev -- -p 3013
```

### Key Files and Features
- **Content Management**: All text, watch details, and specifications are managed in `lib/content.ts`.
- **Home Page Animations**: Scenes and transitions are handled in `components/Scenes.tsx` and `components/Transition.tsx`.
- **3D Watch Models**: The watches are coded in `studio/watch.js`, powering both the live 3D viewer and rendered images.
- **Rendering Tools**: Camera and lighting configurations are in `studio/shots.js`. Use the following commands for rendering:
    - `npm run art -- scene-name` (add `--film` for an eight-second loop or `--preview` for a quick draft).
    - `studio/all.sh` renders all scenes. Ensure your computer remains awake during this process. Rendering requires Google Chrome.

### Pre-Launch Checklist
- Set the `CONTACT_EMAIL` environment variable.
- Replace placeholder specifications, edition sizes, and city names.
- Verify that the project name is available for use.