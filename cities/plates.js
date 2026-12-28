// Street names in Arabic, for the plates that carry both languages (Khepri and Zahir). A name missing here shows in English only
const L = (kind, s) => Object.fromEntries(s.trim().split(/\s*[|\n]\s*/).map(p => { const [e, a, k] = p.split('='); return [e.trim(), (k ? k.trim() + ' ' : kind + ' ') + a.trim()] }));
export default {
  cai: {
    ...L('شارع', `Tahrir Street=التحرير | Nahda Street=النهضة | Pyramids Road=الهرم | Arab League Street=جامعة الدول العربية | Syria Street=سوريا | Lebanon Street=لبنان
      Mossadak Street=مصدق | Shehab Street=شهاب | 26 July Street West=٢٦ يوليو | 26 July Street=٢٦ يوليو | Agriculture Street=الزراعة | Sudan Street=السودان | Dokki Street=الدقي
      Zoo Street=حديقة الحيوان | University Avenue=الجامعة | Messaha Street=المساحة | Lagoon Street=البركة | Zenein Street=زنين | Nahia Street=ناهيا | Ard Street=الأرض | Tereat Street=الترعة
      Kafr Street=الكفر | Faisal Street=فيصل | Bashtil Street=بشتيل | Railway Market=سوق السكة الحديد | Mounira Street=المنيرة | Matar Street=المطار | Kawmiya Street=القومية
      Zamalek Street=الزمالك | Roda Street=الروضة | Rabie Street=ربيع | Omraneya Street=العمرانية | Talbia Street=الطالبية | Mounib Street=المنيب
      Galaa Street=الجلاء | Talaat Street=طلعت حرب | Champollion Street=شامبليون | Tahrir Street East=التحرير | Nile Palace Street=قصر النيل | Sabri Street=صبري | Sherif Street=شريف
      Farid Street=محمد فريد | Tharwat Street=ثروت | Emad Street=عماد الدين | Clot Street=كلوت بك | Ramses Street=رمسيس | Port Said Street=بورسعيد | Azhar Street=الأزهر | Kasr Street=القصر العيني
      Mansour Street=المنصور | Ittihad Crescent=الاتحاد | Lotus Crescent=اللوتس | Bulaq Street=بولاق | Sabtiya Street=السبتية | Weavers Street=النساجين | Rod Street=روض الفرج | Shubra Street=شبرا
      Fajala Street=الفجالة | Zaher Street=الظاهر | Spine Street=المعز | North Wall Street=السور الشمالي | Salah Street=صلاح سالم | Citadel Road=القلعة | Khayrat Street=خيرت | Saliba Street=الصليبة
      Deir Street=الدير | Basatin Street=البساتين | Dar Street=دار السلام | Khalifa Street=الخليفة
      Obelisk Street=المسلة | Obelisk Street East=المسلة | Station Street=المحطة | Island Street=الجزيرة | Meadow Street=الروضة | Mill Street=الطاحونة | Press Street=المطبعة | Orchard Street=البستان
      Lamp Street=المصباح | Builders Street=البنائين | Students Street=الطلبة | Ferry Street=المعدية | Embassy Street=السفارات | Flower Street=الزهور`),
    ...L('حارة', `Gameat Lane=الجامعات | Orman Lane=الأورمان | Sidi Lane=سيدي | Stables Lane=الإسطبلات | Diwan Lane=الديوان | Iron Lane=الحديد | Gamaliya Lane=الجمالية | Suhaymi Lane=السحيمي
      Coppersmiths Lane=النحاسين | Khan Lane=الخان | Darb Lane=الدرب | Tentmakers Lane=الخيامية | Souk Lane=السوق`),
    'Corniche West': 'الكورنيش الغربي', 'Corniche al-Nil': 'كورنيش النيل', 'Tahrir Square': 'ميدان التحرير', 'Ring Road West': 'الطريق الدائري', 'Corniche East': 'الكورنيش الشرقي', 'Obelisk Square': 'ميدان المسلة', 'Lion Bridge Road': 'طريق كوبري الأسود',
  },
  dub: {
    ...L('شارع', `Sheikh Road=الشيخ | Seaward Service Road=الخدمة البحري | Inland Service Road=الخدمة الداخلي | Trade Cross=التجارة | Emirates Cross=الإمارات | Al Khail Road=الخيل | Jumeira Road=الجميرا
      Port Road=الميناء | Al Wasl Road=الوصل | Sufouh Street=الصفوح | Orchid Street=الأوركيد | Manara Street=المنارة | Thanya Street=الثنية | Safa Street=الصفا | Athar Street=الآثار | Hadiqa Street=الحديقة
      Rajwan Street=الرجوان | Satwa Street=السطوة | Plant Street=المشتل | Dhiyafa Street=الضيافة | Wind Street=الريح | Trade Street=التجارة | Marina Road=المارينا | Marina Gate=بوابة المارينا
      Dock Street=الرصيف | Harbour Street=المرفأ | Beach Walk=ممشى الشاطئ | The Boulevard=البوليفارد | Needle Gate=بوابة الإبرة | Financial Road=المركز المالي | Mall Road=المول | Mall South Road=المول الجنوبي
      Zabeel Road=زعبيل | Exchange Street=البورصة | Museum Street=المتحف | Park Street=الحديقة العامة | Bay Avenue=الخليج التجاري | Basin Street=الحوض | Marasi Drive=المراسي | Quoz Road=القوز
      Bay South Street=الخليج الجنوبي | Bay Cross=الخليج | Workshop Street=الورش | Warehouse Street=المستودعات | Foundry Street=المسبك | Paint Street=الأصباغ | Barsha Street=البرشاء | Flats Street=المساكن
      Barsha Road=البرشاء | Lake Circle South=دائرة البحيرة الجنوبي | Lake West=البحيرة الغربي | Lake Cross=البحيرة | Khaleej Street=الخليج | Karama Street=الكرامة | Mankhool Street=المنخول | Souk Street=السوق
      Rolla Street=الرولة | Bank Street=البنوك | Kuwait Street=الكويت | Umm Street=أم هرير | Mina Street=الميناء | Baniyas Road=بني ياس | Naif Street=نايف | Rigga Street=الرقة | Muraqqabat Street=المرقبات
      Abu Hail Street=أبو هيل | Clock Road=الساعة | Airport Road=المطار
      Horse Road=الخيل | Coral Road=المرجان | Link Road=الوصل | Tailor Street=الخياطين | Welcome Street=الضيافة | Palace Road=القصر | Moorings Drive=المراسي | Gulf Street=الخليج | Fort Street=القلعة
      Dhow Road=المراكب | Beacon Street=المنارة | Arbour Street=التعريشة | Factory Road=المصانع | School Road=المدرسة | School Street=المدرسة | Dignity Street=الكرامة | Library Street=المكتبة
      Post Street=البريد | Date Street=التمر | Moon Street=القمر | Dune Street=الكثبان | Palm Street=النخيل | Spring Street=الربيع`),
    ...L('زقاق', `Hibiscus Lane=الكركديه | Neem Lane=النيم | Neem Lane East=النيم الشرقي | Quay Lane=الرصيف | Tower Lane=البرج | Trade Lane=التجارة | Fish Lane=السمك | Spice Lane=التوابل | Gold Lane=الذهب
      Clock Lane=الساعة | Union Lane=الاتحاد | Dhow Lane=المراكب | Garden Lane=البستان | Port Lane=الميناء | Bridge Lane=الجسر | Flight Lane=الطيران`),
  },
};
