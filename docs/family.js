import { prophets } from './prophets.js';
import { women, ay, h, genealogical, shaybaSource } from './content.js';
import { record } from './ui.js';

const N = (id, ru, en, detail, refs = [], aliases = []) => ({id,name:[ru,en],detail,refs,aliases});
const mat = (id,ru,en) => N(id,ru,en,['Мать указана у Ибн Хишама','Mother named by Ibn Hisham'],[genealogical]);
const tabari = (ru,en) => ({label:[ru,en],url:'https://www.adviceforparadise.com/media/books/Tabari_Volume_39.pdf'});
const zubayrKin = tabari('Ат-Табари · т. 39, с. 105','Al-Tabari · vol. 39, p. 105');
const abbasKin = tabari('Ат-Табари · т. 39, род аль-Аббаса','Al-Tabari · vol. 39, the family of Al-Abbas');
const aminahSource = {label:['Ибн Хишам · Амина и её сын','Ibn Hisham · Aminah and her son'],url:'https://al-islam.com/en/seerah/birth-and-upbringing/967203'};
const khadijahChildren = {label:['Ибн Хишам · дети Хадиджи','Ibn Hisham · Khadijah’s children'],url:'https://al-islam.com/en/seerah/before-prophethood/967238'};
export const parentsOfMuttalib = [
  N('hashim','Хашим','Hashim',['Отец Шейбы','Shayba’s father'],[shaybaSource]),
  N('salma','Сальма бинт Амр','Salma bint Amr',['Мать Шейбы','Shayba’s mother'],[shaybaSource]),
  N('muttalib-uncle','Аль-Мутталиб','Al-Muttalib',['Брат Хашима, дядя Шейбы','Hashim’s brother and Shayba’s uncle'],[shaybaSource]),
  N('muttalib','Абдуль-Мутталиб','Abd al-Muttalib',['Шейба ибн Хашим · дед Мухаммада ﷺ','Shayba ibn Hashim · Muhammad’s grandfather'],[shaybaSource,genealogical],['Шейба','Шайба','Абдулмутталиб','Абдул Мутталиб','Abdul Muttalib','Shayba'])
];
export const muttalibMothers = [
  mat('fatima-amr','Фатима бинт Амр','Fatimah bint Amr'),
  mat('hala','Халя бинт Вухайб','Hala bint Wuhayb'),
  mat('nutayla','Нутайля бинт Джанаб','Nutayla bint Janab'),
  mat('samra','Самра бинт Джундуб','Samra bint Jundub'),
  mat('lubna','Любна бинт Хаджар','Lubna bint Hajar')
];
const child = (id,ru,en,mother,gender,aliases=[]) => ({
  ...N(id,ru,en,gender === 'son' ? ['Сын Абдуль-Мутталиба','Son of Abd al-Muttalib'] : ['Дочь Абдуль-Мутталиба','Daughter of Abd al-Muttalib'],[genealogical],aliases), mother, gender
});
export const muttalibChildren = [
  child('harith','Аль-Харис','Al-Harith','samra','son'),
  child('zubayr-muttalib','Аз-Зубайр','Al-Zubayr','fatima-amr','son'),
  child('abu-talib','Абу Талиб','Abu Talib','fatima-amr','son',['Абд Манаф','Abd Manaf']),
  child('abdullah','Абдуллах','Abdullah','fatima-amr','son'),
  child('hamza','Хамза','Hamza','hala','son'),
  child('hajl','Хаджль','Hajl','hala','son',['Аль-Гайдак','Гайдак','Al-Ghaydaq']),
  child('muqawwim','Аль-Мукаввим','Al-Muqawwim','hala','son'),
  child('abbas','Аль-Аббас','Al-Abbas','nutayla','son'),
  child('dirar','Дирар','Dirar','nutayla','son'),
  child('abu-lahab','Абу Лахаб','Abu Lahab','lubna','son',['Абд аль-Узза','Abd al-Uzza']),
  child('safiyya','Сафийя','Safiyya','hala','daughter'),
  child('umm-hakim','Умм Хаким','Umm Hakim','fatima-amr','daughter',['Аль-Байда','Al-Bayda']),
  child('atika','Атика','Atika','fatima-amr','daughter'),
  child('umayma','Умайма','Umayma','fatima-amr','daughter'),
  child('arwa','Арва','Arwa','fatima-amr','daughter'),
  child('barra','Барра','Barra','fatima-amr','daughter')
];
const relativePeople = [
  N('amina','Амина бинт Вахб','Aminah bint Wahb',['Мать Мухаммада ﷺ','Mother of Muhammad ﷺ'],[aminahSource]),
  N('ali','Али ибн Абу Талиб','Ali ibn Abi Talib',['Двоюродный брат и зять Мухаммада ﷺ','A cousin and son-in-law of Muhammad ﷺ'],[h('3701')]),
  N('jaafar','Джафар ибн Абу Талиб','Ja‘far ibn Abi Talib',['Двоюродный брат Пророка ﷺ','Cousin of the Prophet ﷺ'],[h('4262')]),
  N('zubayr-awwam','Аз-Зубайр ибн аль-Аввам','Al-Zubayr ibn Al-Awwam',['Сын Сафийи, двоюродный брат Мухаммада ﷺ','Son of Safiyya and cousin of Muhammad ﷺ'],[zubayrKin]),
  N('ibn-abbas','Абдуллах ибн Аббас','Abdullah ibn Abbas',['Сын аль-Аббаса','Son of Al-Abbas'],[abbasKin]),
  N('hasan','Хасан','Hasan',['Сын Али и Фатимы','Son of Ali and Fatimah'],[h('3749')]),
  N('husayn','Хусейн','Husayn',['Сын Али и Фатимы','Son of Ali and Fatimah'],[h('3753')]),
  N('qasim','Аль-Касим','Al-Qasim',['Сын Мухаммада ﷺ и Хадиджи','Son of Muhammad ﷺ and Khadijah'],[khadijahChildren]),
  N('abdullah-son','Абдуллах ибн Мухаммад','Abdullah ibn Muhammad',['Айваллы называет его Абдуллахом и приводит имена Тайиб и Тахир (с. 37). У Ибн Хишама эти имена перечислены отдельно.','Ayvallı names him Abdullah and gives the names Tayyib and Tahir (p. 37). Ibn Hisham lists those names separately.'],[khadijahChildren]),
  N('zaynab','Зейнаб','Zaynab',['Дочь Мухаммада ﷺ и Хадиджи','Daughter of Muhammad ﷺ and Khadijah'],[khadijahChildren]),
  N('ruqayya','Рукайя','Ruqayya',['Дочь Мухаммада ﷺ и Хадиджи','Daughter of Muhammad ﷺ and Khadijah'],[khadijahChildren]),
  N('umm-kulthum','Умм Кульсум','Umm Kulthum',['Дочь Мухаммада ﷺ и Хадиджи','Daughter of Muhammad ﷺ and Khadijah'],[khadijahChildren]),
  N('ibrahim-son','Ибрагим ибн Мухаммад','Ibrahim ibn Muhammad',['Сын Мухаммада ﷺ и Марии','Son of Muhammad ﷺ and Mariya'],[h('1303')]),
  N('mariya','Мария аль-Кибтия','Mariya al-Qibtiyya',['Мать Ибрагима ибн Мухаммада','Mother of Ibrahim ibn Muhammad'],[genealogical]),
  N('abu-bakr','Абу Бакр','Abu Bakr',['Отец Аиши и Асмы · спутник в пещере Саур','Father of Aisha and Asma · companion in the cave of Thawr'],[h('3905')]),
  N('hajar','Хаджар','Hajar',['Мать Исмаила','Mother of Ismail'],[h('3364')]),
  N('sara','Сара','Sarah',['Жена Ибрахима · мать Исхака','Wife of Ibrahim · mother of Ishaq'],[ay('11:71'),h('3357')]),
  N('azar','Азар','Azar',['Отец Ибрахима в аяте 6:74','Ibrahim’s father in verse 6:74'],[ay('6:74')]),
  N('hawwa','Хавва','Hawwa',['Жена Адама','Wife of Adam'],[ay('7:19–23'),h('3330')]),
  N('iblis','Иблис','Iblis',['Джинн, отказавшийся исполнить веление Аллаха','A jinn who refused Allah’s command'],[ay('18:50')]),
  N('nuh-son','Сын Нуха','Nuh’s son',['Отказался войти в ковчег','Refused to enter the ark'],[ay('11:42–46')]),
  N('nuh-wife','Жена Нуха','Nuh’s wife',['Упомянута в суре «Ат-Тахрим»','Mentioned in Surah At-Tahrim'],[ay('66:10')]),
  N('lut-wife','Жена Лута','Lut’s wife',['Упомянута в рассказе об уходе из города','Mentioned in the account of leaving the town'],[ay('11:81'),ay('66:10')]),
  N('lut-daughters','Дочери Лута','Lut’s daughters',['Лут упоминает дочерей в разговоре с народом','Lut mentions daughters while addressing his people'],[ay('11:78')]),
  N('yusuf-brother','Брат Юсуфа','Yusuf’s brother',['Брат, которого Юсуф оставил у себя в Египте','The brother Yusuf kept with him in Egypt'],[ay('12:69–76')]),
  N('yusuf-brothers','Другие братья Юсуфа','Yusuf’s other brothers',['Общий узел для братьев, имена которых в суре не названы','Group node for brothers unnamed in the surah'],[ay('12:4–9'),ay('12:58–62')]),
  N('egypt-king','Царь Египта','The king of Egypt',['Ему Юсуф разъяснил сон о коровах и колосьях','Yusuf explained his dream of cows and ears of grain'],[ay('12:43–49')]),
  N('aziz-wife','Жена вельможи','The official’s wife',['Женщина из рассказа о Юсуфе','A woman in the story of Yusuf'],[ay('12:23–32')]),
  N('pharaoh','Фараон','Pharaoh',['Правитель, которому Муса и Харун передали призыв','The ruler addressed by Musa and Harun'],[ay('20:43–47')]),
  N('musa-mother','Мать Мусы','Musa’s mother',['Аллах обещал вернуть ей младенца','Allah promised to return her infant'],[ay('28:7–13')]),
  N('musa-sister','Сестра Мусы','Musa’s sister',['Проследила за младенцем и нашла ему кормилицу','Followed the infant and found him a nurse'],[ay('28:11–12')]),
  N('musa-wife','Жена Мусы','Musa’s wife',['Одна из дочерей человека из Мадьяна','One of the daughters of a man from Madyan'],[ay('28:23–29')]),
  N('madyan-father','Её отец в Мадьяне','Her father in Madyan',['Предложил Мусе брак и работу. Имя в аятах не указано.','Offered Musa marriage and work. He is unnamed in the verses.'],[ay('28:25–28')]),
  N('pharaoh-believer','Верующий из семьи Фараона','The believer from Pharaoh’s household',['Возразил против убийства Мусы','Objected to killing Musa'],[ay('40:28')]),
  N('samiri','Самири','The Samiri',['Сделал тельца в отсутствие Мусы','Made the calf while Musa was away'],[ay('20:85–97')]),
  N('qarun','Карун','Qarun',['Богач из народа Мусы','A wealthy man from Musa’s people'],[ay('28:76–82')]),
  N('khidr','Аль-Хидр','Al-Khidr',['Сопровождал Мусу в рассказе о лодке, мальчике и стене','Accompanied Musa in the story of the boat, boy and wall'],[ay('18:60–82'),h('4725')]),
  N('talut','Талут','Talut',['Предводитель войска, в котором был Дауд','Led the army in which Dawud fought'],[ay('2:247–251')]),
  N('jalut','Джалут','Jalut',['Побеждён Даудом','Defeated by Dawud'],[ay('2:251')]),
  N('saba-queen','Царица Саба','Queen of Saba',['Получила письмо Сулеймана','Received Sulayman’s letter'],[ay('27:22–44')]),
  N('imran','Имран','Imran',['Отец Марьям','Father of Maryam'],[ay('66:12')]),
  N('imran-wife','Жена Имрана','Imran’s wife',['Мать Марьям','Mother of Maryam'],[ay('3:35–36')]),
  N('zakariya-wife','Жена Закарии','Zakariya’s wife',['Мать Яхьи','Mother of Yahya'],[ay('19:5–9')])
];

export const personById = record([...prophets,...women,...parentsOfMuttalib,...muttalibMothers,...muttalibChildren,...relativePeople].map(p => [p.id,p]));
const parent = (from,to,ref) => ({from,to,kind:'parent',ref});
const side = (from,to,ref) => ({from,to,kind:'side',ref});
const g = genealogical;
export const familyEdges = [
  parent('hashim','muttalib',shaybaSource),parent('salma','muttalib',shaybaSource),side('hashim','muttalib-uncle',shaybaSource),
  ...muttalibChildren.flatMap(child => [parent('muttalib',child.id,g),parent(child.mother,child.id,g)]),
  parent('abdullah','muhammad',g),parent('amina','muhammad',aminahSource),side('muhammad','khadija',h('3')),
  side('muhammad','aisha',h('3894')),parent('abu-bakr','aisha',h('3905')),parent('abu-bakr','asma',h('3905')),
  parent('abu-talib','ali',g),parent('abu-talib','jaafar',g),parent('safiyya','zubayr-awwam',zubayrKin),parent('abbas','ibn-abbas',abbasKin),
  ...['qasim','abdullah-son','zaynab','ruqayya','umm-kulthum','fatima'].flatMap(id => [parent('muhammad',id,khadijahChildren),parent('khadija',id,khadijahChildren)]),
  parent('muhammad','ibrahim-son',h('1303')),parent('mariya','ibrahim-son',g),
  side('ali','fatima',h('3701')),parent('ali','hasan',h('3749')),parent('ali','husayn',h('3753')),parent('fatima','hasan',h('3749')),parent('fatima','husayn',h('3753')),
  side('adam','hawwa',ay('7:19–23')),parent('nuh','nuh-son',ay('11:42–46')),side('nuh','nuh-wife',ay('66:10')),
  parent('azar','ibrahim',ay('6:74')),parent('ibrahim','ismail',ay('14:39')),parent('hajar','ismail',h('3364')),
  parent('ibrahim','ishaq',ay('14:39')),parent('sara','ishaq',ay('11:71')),parent('ishaq','yaqub',h('3390')),parent('yaqub','yusuf',h('3390')),
  parent('yaqub','yusuf-brother',ay('12:69–76')),parent('yaqub','yusuf-brothers',ay('12:4–9')),
  side('ibrahim','sara',ay('11:69–71')),side('ibrahim','hajar',h('3364')),
  side('lut','lut-wife',ay('11:81')),parent('lut','lut-daughters',ay('11:78')),
  parent('musa-mother','musa',ay('28:7')),parent('musa-mother','musa-sister',ay('28:11')),parent('musa-mother','harun',ay('20:94')),side('musa','harun',ay('20:29–32')),
  parent('madyan-father','musa-wife',ay('28:25–28')),side('musa','musa-wife',ay('28:27–29')),side('pharaoh','asiya',ay('66:11')),
  parent('dawud','sulayman',ay('27:16')),parent('zakariya','yahya',ay('19:7')),parent('zakariya-wife','yahya',ay('19:5–9')),
  parent('imran','maryam',ay('66:12')),parent('imran-wife','maryam',ay('3:35–36')),parent('maryam','isa',ay('19:27–34')),
  side('zakariya','maryam',ay('3:37'))
];

