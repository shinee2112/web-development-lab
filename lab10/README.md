# Lab 10 — Функц, массив, объект, class: цомгийн өгөгдөл боловсруулах

## Төслийн бүтэц
- `index.html` — зургийн цомог, хайлт/шүүлтүүр, зураг нэмэх form, туршилтын хэсэг.
- `style.css` — responsive дизайн.
- `js/utils.js` — шаардсан 6 arrow function.
- `js/photoTools.js` — массив боловсруулах 8 immutable функц; for/while ашиглаагүй.
- `js/objectTools.js` — объект боловсруулах 8 функц; spread, destructuring, rest ашигласан.
- `js/album.js` — private `#photos` талбартай Album болон FeaturedAlbum class.
- `js/app.js` — currentList(), renderCards(), makeCard(), like болон filter listener, нэмэх form, нэмэлт тестүүд.
- `js/bugs.js` — тус бүр нэг санаатай алдаатай 3 функц; товчоор ажиллуулж илрүүлнэ.

## 1. Функц
`clamp(n,min,max)`, `average(...nums)`, `greet(name='Зочин')`, `makeCounter(start=0)`, `applyN(fn,n,x)`, `compose(f,g)`.

## 2. Массивын аргууд
`filterByPlace`, `searchPhotos`, `sortByLikes`, `sortByDate`, `uniquePlaces`, `topPhotos`, `photoTitles`, `paginate`. Эх массивыг өөрчлөхгүй; map/filter/reduce/sort/slice/Set ашиглана.

## 3. Объект
`pickPhoto`, `omitPhoto`, `updatePhoto`, `mergePreferences`, `renamePhoto`, `splitPhoto`, `addTags`, `removeTag`. Бүгд шинэ объект буцаана.

## 4. Album class
`#photos` private field; `size`, `photos` getter; `find`, `add`, `remove`, `like`, `toJSON`, `static from`. `photos` getter нь structuredClone ашиглан гүн хуулбар буцаана. add() нь ID байхгүй бол max ID + 1 өгч, likes=0, tags=[] анхны утга тавина. FeaturedAlbum нь extends/super ашиглаж, like ихтэй 3 зургийг онцолно.

## 5. Алдаа олох
`bugs.js` дотор:
1. buggyAverage — массивын уртаас нэгээр бага тоонд хуваасан.
2. buggyFindById — string ID болон number ID-г шууд харьцуулсан.
3. buggyAddTag — давхардсан tag оруулах боломжтой.
`Алдаа илрүүлэх туршилт` товч эсвэл Console дээр `Bugs.run()` ажиллуулна.

## 6. Нэмэлт
- `groupByPlace`-ийн UI хэсэг нь боломжтой үед `Object.groupBy()` ашиглан газраар бүлэглэнэ.
- Нэмэх form нь нэр, газар, огноо авч Album.add()-тай холбогдоно.
- 5 нэмэлт шалгалт: хоосон массив, хоосон хайлт, давхар like, зөвхөн зайтай хайлт, photos getter-ийн гүн хуулбар.
- Лаб 9-ийн validator-ууд нь нэр/имэйл/нууц үг/санал хүсэлтийн form-д зориулагдсан байсан тул энэ лабораторийн зураг нэмэх form-д нэр, газар, огнооны өөрийн validation ашиглав.

## Browser API ба нийцтэй байдал
- `structuredClone()` нь орчин үеийн браузеруудад гүн хуулбар хийх native API. Хуучин браузерт дэмжлэг байхгүй байж болно.
- `Array.prototype.toSorted()` нь эх массивыг өөрчлөхгүйгээр эрэмбэлсэн шинэ массив буцаадаг; хуучин браузерт дэмжлэггүй байж болно. Кодонд `[...array].sort()` fallback хэрэглэсэн.
- `Object.groupBy()` нь орчин үеийн браузеруудад нэмэгдсэн; хуучин хувилбарт fallback reduce хэрэглэсэн.
- Багшид танилцуулахдаа тухайн өдөр ашиглаж буй браузерын хувилбараар Can I use дээр дахин шалгана: https://caniuse.com/?search=structuredClone , https://caniuse.com/?search=toSorted , https://caniuse.com/?search=Object.groupBy

## Ажиллуулах
1. Live Server-ээр `index.html` нээнэ.
2. Цомгийн хайлт, газар шүүлтүүр, эрэмбэлэлт, like, устгах үйлдлийг туршина.
3. Form-оор шинэ зураг нэмнэ.
4. DevTools → Console дээр 5 нэмэлт тест болон функцийн үр дүн гарсныг харна.
5. Алдаа илрүүлэх товчийг дарж 3 BUG FOUND үр дүнг харна.

Live demo: https://shinee2112.github.io/web-development-lab/lab10/
