import { cookies } from 'next/headers';
import { heX, enX, arX } from './i18n-extra';
export type Locale = 'he' | 'en' | 'ar';
export const LOCALES: Locale[] = ['he', 'en', 'ar'];
export const dirOf = (l: Locale) => (l === 'en' ? 'ltr' : 'rtl');

type D = Record<string, string>;
const he: D = {
  skip: 'דלגו לתוכן', demo: 'נתוני הדגמה: מק״טים, מחירים, מלאי ותאימות בקטלוג הם דוגמאות בלבד.',
  'ann.default': 'משלוחים לכל הארץ · חלקים מקוריים בלבד · התאמה לאופנוע שלכם',
  'nav.shop': 'כל החלקים', 'nav.bikes': 'לפי אופנוע', 'nav.track': 'מעקב הזמנה', 'nav.garage': 'המוסך שלי', 'nav.cart': 'עגלה', 'nav.menu': 'תפריט', 'nav.close': 'סגירה', 'nav.cats': 'קטגוריות',
  'search.ph': 'חיפוש לפי מק״ט, דגם או שם חלק', 'search.go': 'חיפוש', 'search.none': 'לא נמצאו תוצאות. נסו מק״ט, דגם או שם אחר.', 'search.parts': 'חלקים', 'search.bikes': 'אופנועים', 'search.results': 'תוצאות עבור',
  'hero.kicker': 'OEM · יבוא ישיר', 'hero.t1': 'חלקי חילוף מקוריים', 'hero.t2': 'לאופנועים', 'hero.sub': 'יאמהה, הונדה, קוואסאקי וסוזוקי. בוחרים אופנוע, ורואים רק חלקים שמתאימים לו.', 'hero.cta': 'לכל החלקים',
  'hero.art': 'תרשים פיצוץ של מערכת בלימה',
  'finder.title': 'בחרו את האופנוע שלכם', 'finder.brand': 'יצרן', 'finder.model': 'דגם', 'finder.year': 'שנתון', 'finder.pickBrand': 'בחרו יצרן', 'finder.pickModel': 'בחרו דגם', 'finder.pickYear': 'בחרו שנה', 'finder.go': 'הצג חלקים מתאימים',
  'oemq.title': 'חיפוש לפי מק״ט', 'oemq.ph': 'לדוגמה: 12345-ABC-000', 'oemq.hint': 'אפשר עם או בלי מקפים ורווחים.',
  'brands.title': 'בחרו יצרן', 'brands.models': 'דגמים', 'cats.title': 'קטגוריות', 'best.title': 'הנמכרים ביותר', 'offers.title': 'מבצעים חמים', 'kits.title': 'ערכות טיפול', 'all': 'לכל המוצרים',
  'oem.title': 'חלקים מקוריים', 'oem.body': 'כל חלק בקטלוג מסומן כמקורי (OEM) או כתחליפי. כך אתם יודעים בדיוק מה אתם מקבלים, והמק״ט תמיד מוצג בבירור.', 'oem.p1': 'מק״ט יצרן על כל מוצר', 'oem.p2': 'בדיקת התאמה לאופנוע השמור שלכם', 'oem.p3': 'הפרדה ברורה בין מקורי לתחליפי',
  'wa.title': 'לא בטוחים איזה חלק מתאים?', 'wa.body': 'שלחו לנו דגם, שנתון ותמונה של החלק, ונאתר אותו.', 'wa.btn': 'שלחו הודעה בוואטסאפ', 'wa.ask': 'שאלה על החלק בוואטסאפ',
  'ship.title': 'משלוחים לכל הארץ', 'ship.body': 'משלוח חינם בהזמנה מעל {n}. איסוף עצמי ללא עלות.',
  'p.oem': 'מק״ט יצרן', 'p.sku': 'מק״ט פנימי', 'p.brand': 'יצרן', 'p.cat': 'קטגוריה', 'p.vat': 'כולל מע״מ', 'p.in': 'במלאי', 'p.low': 'מלאי מוגבל ({n})', 'p.out': 'אזל מהמלאי', 'p.delivery': 'אספקה משוערת: {a}–{b} ימי עסקים', 'p.qty': 'כמות', 'p.add': 'הוספה לעגלה', 'p.added': 'נוסף לעגלה',
  'p.oemBadge': 'מקורי (OEM)', 'p.afterBadge': 'תחליפי', 'p.demoBadge': 'דוגמה', 'p.compat': 'מתאים לדגמים', 'p.allYears': 'כל השנים', 'p.related': 'חלקים נוספים', 'p.sale': 'מבצע', 'p.none': 'לא נמצאו מוצרים.',
  'fit.ok': 'החלק מתאים ל-{m}.', 'fit.no': 'שימו לב: החלק לא מתאים ל-{m}.', 'fit.unknown': 'תאימות לא מאומתת לחלק זה. בדקו מול המק״ט לפני ההזמנה.', 'fit.pick': 'בחרו אופנוע כדי לבדוק התאמה', 'fit.badge': 'מתאים ל-{m}',
  'g.title': 'המוסך שלי', 'g.lead': 'שמרו את האופנוע שלכם ונציג התאמה בכל דף.', 'g.current': 'האופנוע השמור', 'g.clear': 'הסרה', 'g.none': 'עדיין לא נבחר אופנוע.',
  'f.sort': 'מיון', 'f.sortPop': 'מומלצים', 'f.low': 'מחיר: נמוך לגבוה', 'f.high': 'מחיר: גבוה לנמוך', 'f.stock': 'במלאי בלבד', 'f.cat': 'קטגוריה', 'f.allCats': 'כל הקטגוריות', 'f.items': 'פריטים', 'f.apply': 'סינון',
  'c.title': 'עגלת קניות', 'c.empty': 'העגלה ריקה', 'c.continue': 'המשיכו בקניות', 'c.sub': 'סכום ביניים', 'c.ship': 'משלוח', 'c.free': 'חינם', 'c.disc': 'הנחה', 'c.total': 'סה״כ', 'c.coupon': 'קוד קופון', 'c.apply': 'החלה', 'c.rm': 'הסרה', 'c.checkout': 'מעבר לתשלום', 'c.couponBad': 'קוד לא תקף', 'c.couponOk': 'הקופון הוחל', 'c.shipLeft': 'עוד {n} למשלוח חינם', 'c.shipOk': 'המשלוח בהזמנה זו חינם', 'c.unavail': 'לא זמין במלאי',
  'o.title': 'פרטי הזמנה', 'o.name': 'שם מלא', 'o.phone': 'טלפון', 'o.email': 'אימייל (לא חובה)', 'o.delivery': 'אופן קבלה', 'o.courier': 'משלוח לכתובת', 'o.pickup': 'איסוף עצמי', 'o.city': 'עיר', 'o.street': 'רחוב ומספר', 'o.notes': 'הערות', 'o.payment': 'תשלום', 'o.cod': 'מזומן בקבלה או באיסוף', 'o.card': 'כרטיס אשראי (בקרוב)', 'o.place': 'שליחת הזמנה', 'o.required': 'שדה חובה', 'o.badPhone': 'מספר טלפון לא תקין', 'o.summary': 'סיכום הזמנה', 'o.guest': 'אפשר להזמין כאורחים, בלי הרשמה.',
  'd.title': 'ההזמנה התקבלה', 'd.no': 'מספר הזמנה', 'd.body': 'שמרו את המספר. נחזור אליכם בטלפון לתיאום.', 'd.track': 'מעקב הזמנה',
  't.title': 'מעקב הזמנה', 't.no': 'מספר הזמנה', 't.phone': 'טלפון שהוזן בהזמנה', 't.go': 'חיפוש הזמנה', 't.none': 'לא נמצאה הזמנה עם הפרטים האלה.',
  'st.new': 'התקבלה', 'st.processing': 'בטיפול', 'st.shipped': 'נשלחה', 'st.ready': 'מוכנה לאיסוף', 'st.delivered': 'נמסרה', 'st.cancelled': 'בוטלה',
  'ft.about': 'חלקי חילוף מקוריים לאופנועים ולקטנועים בישראל.', 'ft.shop': 'חנות', 'ft.service': 'שירות', 'ft.contact': 'יצירת קשר', 'ft.legal': 'MotoSupply הוא קמעונאי עצמאי. Yamaha, Honda, Kawasaki ו-Suzuki הם סימנים של בעליהם ומופיעים לצורך זיהוי התאמה בלבד.',
  'pol.shipping': 'מדיניות משלוחים', 'pol.returns': 'מדיניות החזרות', 'pol.privacy': 'מדיניות פרטיות', 'pol.terms': 'תנאי שימוש', 'pol.accessibility': 'הצהרת נגישות'
};
const en: D = {
  skip: 'Skip to content', demo: 'Demo data: part numbers, prices, stock and fitment in this catalog are placeholders only.',
  'ann.default': 'Nationwide shipping · Genuine OEM parts only · Fitment check for your bike',
  'nav.shop': 'All parts', 'nav.bikes': 'Shop by bike', 'nav.track': 'Track order', 'nav.garage': 'My garage', 'nav.cart': 'Cart', 'nav.menu': 'Menu', 'nav.close': 'Close', 'nav.cats': 'Categories',
  'search.ph': 'Search by part number, model or part name', 'search.go': 'Search', 'search.none': 'No results. Try another part number, model or name.', 'search.parts': 'Parts', 'search.bikes': 'Bikes', 'search.results': 'Results for',
  'hero.kicker': 'OEM · DIRECT IMPORT', 'hero.t1': 'Genuine spare parts', 'hero.t2': 'for motorcycles', 'hero.sub': 'Yamaha, Honda, Kawasaki and Suzuki. Pick your bike and see only the parts that fit it.', 'hero.cta': 'Browse all parts',
  'hero.art': 'Exploded view of a brake assembly',
  'finder.title': 'Choose your bike', 'finder.brand': 'Make', 'finder.model': 'Model', 'finder.year': 'Year', 'finder.pickBrand': 'Choose make', 'finder.pickModel': 'Choose model', 'finder.pickYear': 'Choose year', 'finder.go': 'Show matching parts',
  'oemq.title': 'Search by part number', 'oemq.ph': 'Example: 12345-ABC-000', 'oemq.hint': 'Dashes and spaces are optional.',
  'brands.title': 'Choose a make', 'brands.models': 'models', 'cats.title': 'Categories', 'best.title': 'Best sellers', 'offers.title': 'Hot offers', 'kits.title': 'Maintenance kits', 'all': 'View all',
  'oem.title': 'Genuine parts', 'oem.body': 'Every part is marked as genuine (OEM) or aftermarket, so you know exactly what you get, and the part number is always shown.', 'oem.p1': 'Manufacturer part number on every product', 'oem.p2': 'Fitment check against your saved bike', 'oem.p3': 'Clear split between genuine and aftermarket',
  'wa.title': 'Not sure which part fits?', 'wa.body': 'Send us the model, year and a photo of the part and we will find it.', 'wa.btn': 'Message us on WhatsApp', 'wa.ask': 'Ask about this part on WhatsApp',
  'ship.title': 'Shipping across Israel', 'ship.body': 'Free shipping over {n}. Store pickup is free.',
  'p.oem': 'OEM part no.', 'p.sku': 'Internal SKU', 'p.brand': 'Make', 'p.cat': 'Category', 'p.vat': 'VAT included', 'p.in': 'In stock', 'p.low': 'Limited stock ({n})', 'p.out': 'Out of stock', 'p.delivery': 'Estimated delivery: {a}–{b} business days', 'p.qty': 'Quantity', 'p.add': 'Add to cart', 'p.added': 'Added to cart',
  'p.oemBadge': 'Genuine (OEM)', 'p.afterBadge': 'Aftermarket', 'p.demoBadge': 'Demo', 'p.compat': 'Fits models', 'p.allYears': 'All years', 'p.related': 'More parts', 'p.sale': 'Sale', 'p.none': 'No products found.',
  'fit.ok': 'This part fits your {m}.', 'fit.no': 'Warning: this part does not fit your {m}.', 'fit.unknown': 'Fitment is not verified for this part. Check the part number before ordering.', 'fit.pick': 'Choose your bike to check fitment', 'fit.badge': 'Fits {m}',
  'g.title': 'My garage', 'g.lead': 'Save your bike and we show fitment on every page.', 'g.current': 'Saved bike', 'g.clear': 'Remove', 'g.none': 'No bike selected yet.',
  'f.sort': 'Sort', 'f.sortPop': 'Featured', 'f.low': 'Price: low to high', 'f.high': 'Price: high to low', 'f.stock': 'In stock only', 'f.cat': 'Category', 'f.allCats': 'All categories', 'f.items': 'items', 'f.apply': 'Filter',
  'c.title': 'Shopping cart', 'c.empty': 'Your cart is empty', 'c.continue': 'Continue shopping', 'c.sub': 'Subtotal', 'c.ship': 'Shipping', 'c.free': 'Free', 'c.disc': 'Discount', 'c.total': 'Total', 'c.coupon': 'Coupon code', 'c.apply': 'Apply', 'c.rm': 'Remove', 'c.checkout': 'Go to checkout', 'c.couponBad': 'Invalid code', 'c.couponOk': 'Coupon applied', 'c.shipLeft': '{n} more for free shipping', 'c.shipOk': 'This order ships free', 'c.unavail': 'Not available in stock',
  'o.title': 'Order details', 'o.name': 'Full name', 'o.phone': 'Phone', 'o.email': 'Email (optional)', 'o.delivery': 'Delivery', 'o.courier': 'Ship to address', 'o.pickup': 'Store pickup', 'o.city': 'City', 'o.street': 'Street and number', 'o.notes': 'Notes', 'o.payment': 'Payment', 'o.cod': 'Cash on delivery or pickup', 'o.card': 'Credit card (coming soon)', 'o.place': 'Place order', 'o.required': 'Required', 'o.badPhone': 'Invalid phone number', 'o.summary': 'Order summary', 'o.guest': 'Guest checkout, no account needed.',
  'd.title': 'Order received', 'd.no': 'Order number', 'd.body': 'Keep this number. We will call you to arrange it.', 'd.track': 'Track order',
  't.title': 'Track order', 't.no': 'Order number', 't.phone': 'Phone used on the order', 't.go': 'Find order', 't.none': 'No order found with these details.',
  'st.new': 'Received', 'st.processing': 'Processing', 'st.shipped': 'Shipped', 'st.ready': 'Ready for pickup', 'st.delivered': 'Delivered', 'st.cancelled': 'Cancelled',
  'ft.about': 'Genuine spare parts for motorcycles and scooters in Israel.', 'ft.shop': 'Shop', 'ft.service': 'Service', 'ft.contact': 'Contact', 'ft.legal': 'MotoSupply is an independent retailer. Yamaha, Honda, Kawasaki and Suzuki are trademarks of their owners and appear only to identify fitment.',
  'pol.shipping': 'Shipping policy', 'pol.returns': 'Returns policy', 'pol.privacy': 'Privacy policy', 'pol.terms': 'Terms of service', 'pol.accessibility': 'Accessibility statement'
};
const ar: D = {
  skip: 'انتقل إلى المحتوى', demo: 'بيانات تجريبية: أرقام القطع والأسعار والمخزون والتوافق في الكتالوج أمثلة فقط.',
  'ann.default': 'شحن إلى جميع أنحاء البلاد · قطع أصلية فقط · فحص التوافق مع دراجتك',
  'nav.shop': 'كل القطع', 'nav.bikes': 'حسب الدراجة', 'nav.track': 'تتبع الطلب', 'nav.garage': 'مرآبي', 'nav.cart': 'السلة', 'nav.menu': 'القائمة', 'nav.close': 'إغلاق', 'nav.cats': 'الفئات',
  'search.ph': 'ابحث برقم القطعة أو الموديل أو اسم القطعة', 'search.go': 'بحث', 'search.none': 'لا توجد نتائج. جرّب رقم قطعة أو موديلاً أو اسماً آخر.', 'search.parts': 'قطع', 'search.bikes': 'دراجات', 'search.results': 'نتائج البحث عن',
  'hero.kicker': 'OEM · استيراد مباشر', 'hero.t1': 'قطع غيار أصلية', 'hero.t2': 'للدراجات النارية', 'hero.sub': 'ياماها وهوندا وكاواساكي وسوزوكي. اختر دراجتك وشاهد القطع المناسبة لها فقط.', 'hero.cta': 'تصفح كل القطع',
  'hero.art': 'رسم تفصيلي لنظام الفرامل',
  'finder.title': 'اختر دراجتك', 'finder.brand': 'الشركة', 'finder.model': 'الموديل', 'finder.year': 'سنة الصنع', 'finder.pickBrand': 'اختر الشركة', 'finder.pickModel': 'اختر الموديل', 'finder.pickYear': 'اختر السنة', 'finder.go': 'اعرض القطع المناسبة',
  'oemq.title': 'بحث برقم القطعة', 'oemq.ph': 'مثال: 12345-ABC-000', 'oemq.hint': 'يمكنك الكتابة مع الشرطات والمسافات أو بدونها.',
  'brands.title': 'اختر الشركة', 'brands.models': 'موديلات', 'cats.title': 'الفئات', 'best.title': 'الأكثر مبيعاً', 'offers.title': 'عروض ساخنة', 'kits.title': 'أطقم الصيانة', 'all': 'عرض الكل',
  'oem.title': 'قطع أصلية', 'oem.body': 'كل قطعة في الكتالوج موسومة كأصلية (OEM) أو بديلة، لتعرف بالضبط ما تحصل عليه، ورقم القطعة ظاهر دائماً.', 'oem.p1': 'رقم القطعة من الشركة على كل منتج', 'oem.p2': 'فحص التوافق مع دراجتك المحفوظة', 'oem.p3': 'فصل واضح بين الأصلي والبديل',
  'wa.title': 'لست متأكداً أي قطعة تناسبك؟', 'wa.body': 'أرسل لنا الموديل وسنة الصنع وصورة القطعة وسنجدها لك.', 'wa.btn': 'راسلنا على واتساب', 'wa.ask': 'اسأل عن القطعة عبر واتساب',
  'ship.title': 'شحن إلى كل البلاد', 'ship.body': 'شحن مجاني للطلبات فوق {n}. الاستلام من المتجر مجاني.',
  'p.oem': 'رقم القطعة (OEM)', 'p.sku': 'الرمز الداخلي', 'p.brand': 'الشركة', 'p.cat': 'الفئة', 'p.vat': 'شامل ضريبة القيمة المضافة', 'p.in': 'متوفر', 'p.low': 'كمية محدودة ({n})', 'p.out': 'غير متوفر', 'p.delivery': 'التوصيل المتوقع: {a}–{b} أيام عمل', 'p.qty': 'الكمية', 'p.add': 'أضف إلى السلة', 'p.added': 'تمت الإضافة إلى السلة',
  'p.oemBadge': 'أصلي (OEM)', 'p.afterBadge': 'بديل', 'p.demoBadge': 'تجريبي', 'p.compat': 'يناسب الموديلات', 'p.allYears': 'كل السنوات', 'p.related': 'قطع أخرى', 'p.sale': 'عرض', 'p.none': 'لا توجد منتجات.',
  'fit.ok': 'هذه القطعة تناسب {m}.', 'fit.no': 'تنبيه: هذه القطعة لا تناسب {m}.', 'fit.unknown': 'التوافق غير مؤكد لهذه القطعة. تحقق من رقم القطعة قبل الطلب.', 'fit.pick': 'اختر دراجتك لفحص التوافق', 'fit.badge': 'تناسب {m}',
  'g.title': 'مرآبي', 'g.lead': 'احفظ دراجتك وسنعرض التوافق في كل صفحة.', 'g.current': 'الدراجة المحفوظة', 'g.clear': 'إزالة', 'g.none': 'لم يتم اختيار دراجة بعد.',
  'f.sort': 'الترتيب', 'f.sortPop': 'مميّز', 'f.low': 'السعر: من الأقل', 'f.high': 'السعر: من الأعلى', 'f.stock': 'المتوفر فقط', 'f.cat': 'الفئة', 'f.allCats': 'كل الفئات', 'f.items': 'منتج', 'f.apply': 'تصفية',
  'c.title': 'سلة التسوق', 'c.empty': 'السلة فارغة', 'c.continue': 'تابع التسوق', 'c.sub': 'المجموع الفرعي', 'c.ship': 'الشحن', 'c.free': 'مجاني', 'c.disc': 'الخصم', 'c.total': 'الإجمالي', 'c.coupon': 'رمز القسيمة', 'c.apply': 'تطبيق', 'c.rm': 'إزالة', 'c.checkout': 'إتمام الشراء', 'c.couponBad': 'الرمز غير صالح', 'c.couponOk': 'تم تطبيق القسيمة', 'c.shipLeft': 'تبقّى {n} للشحن المجاني', 'c.shipOk': 'هذا الطلب بشحن مجاني', 'c.unavail': 'غير متوفر في المخزون',
  'o.title': 'تفاصيل الطلب', 'o.name': 'الاسم الكامل', 'o.phone': 'الهاتف', 'o.email': 'البريد الإلكتروني (اختياري)', 'o.delivery': 'طريقة الاستلام', 'o.courier': 'شحن إلى العنوان', 'o.pickup': 'استلام من المتجر', 'o.city': 'المدينة', 'o.street': 'الشارع والرقم', 'o.notes': 'ملاحظات', 'o.payment': 'الدفع', 'o.cod': 'نقداً عند الاستلام', 'o.card': 'بطاقة ائتمان (قريباً)', 'o.place': 'إرسال الطلب', 'o.required': 'حقل مطلوب', 'o.badPhone': 'رقم هاتف غير صالح', 'o.summary': 'ملخص الطلب', 'o.guest': 'يمكنك الطلب كضيف دون تسجيل.',
  'd.title': 'تم استلام الطلب', 'd.no': 'رقم الطلب', 'd.body': 'احتفظ بالرقم. سنتصل بك للترتيب.', 'd.track': 'تتبع الطلب',
  't.title': 'تتبع الطلب', 't.no': 'رقم الطلب', 't.phone': 'الهاتف المستخدم في الطلب', 't.go': 'ابحث عن الطلب', 't.none': 'لم يتم العثور على طلب بهذه البيانات.',
  'st.new': 'تم الاستلام', 'st.processing': 'قيد المعالجة', 'st.shipped': 'تم الشحن', 'st.ready': 'جاهز للاستلام', 'st.delivered': 'تم التسليم', 'st.cancelled': 'ملغي',
  'ft.about': 'قطع غيار أصلية للدراجات النارية والسكوترات في إسرائيل.', 'ft.shop': 'المتجر', 'ft.service': 'الخدمة', 'ft.contact': 'تواصل معنا', 'ft.legal': 'MotoSupply تاجر تجزئة مستقل. Yamaha وHonda وKawasaki وSuzuki علامات تجارية لأصحابها وتظهر لتحديد التوافق فقط.',
  'pol.shipping': 'سياسة الشحن', 'pol.returns': 'سياسة الإرجاع', 'pol.privacy': 'سياسة الخصوصية', 'pol.terms': 'شروط الاستخدام', 'pol.accessibility': 'بيان إمكانية الوصول'
};
export const DICTS: Record<Locale, D> = { he: { ...he, ...heX }, en: { ...en, ...enX }, ar: { ...ar, ...arX } };
export const tr = (l: Locale, key: string, v?: Record<string, string | number>) => {
  let s = DICTS[l][key] ?? DICTS.he[key] ?? key;
  if (v) for (const k in v) s = s.split(`{${k}}`).join(String(v[k]));
  return s;
};
export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get('lang')?.value;
  return v === 'en' || v === 'ar' || v === 'he' ? v : 'he';
}
export async function getT() {
  const locale = await getLocale();
  return { locale, dir: dirOf(locale), t: (k: string, v?: Record<string, string | number>) => tr(locale, k, v) };
}
