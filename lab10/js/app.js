// Lab 10 / 4. Album UI, form listeners, filters and tests.
const seedPhotos = [
  { id: 1, title: "Өглөөний туяа", place: "Улаанбаатар", date: "2026-10-12", likes: 8, tags: ["morning","city"] },
  { id: 2, title: "Цэнхэр хязгаар", place: "Хөвсгөл", date: "2026-08-04", likes: 15, tags: ["lake","nature"] },
  { id: 3, title: "Ногоон ертөнц", place: "Тэрэлж", date: "2026-07-21", likes: 11, tags: ["nature"] },
  { id: 4, title: "Шөнийн хот", place: "Улаанбаатар", date: "2026-11-02", likes: 4, tags: ["night","city"] },
  { id: 5, title: "Өндөр оргил", place: "Алтай", date: "2026-06-15", likes: 19, tags: ["mountain"] },
  { id: 6, title: "Намрын өнгө", place: "Дархан", date: "2026-09-19", likes: 6, tags: ["autumn"] }
];
const album = new FeaturedAlbum(seedPhotos);
const $ = selector => document.querySelector(selector);
const photoGrid = $("#photoGrid");
const searchInput = $("#searchInput");
const placeFilter = $("#placeFilter");
const sortSelect = $("#sortSelect");
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const currentList = () => {
  let result = PhotoTools.searchPhotos(album.photos, searchInput.value);
  if (placeFilter.value !== "all") result = PhotoTools.filterByPlace(result, placeFilter.value);
  if (sortSelect.value === "likes") result = PhotoTools.sortByLikes(result);
  else if (sortSelect.value === "oldest") result = PhotoTools.sortByDate(result, "asc");
  else if (sortSelect.value === "newest") result = PhotoTools.sortByDate(result, "desc");
  else result = [...result].sort((a,b) => a.title.localeCompare(b.title, "mn"));
  return result;
};
const makeCard = photo => {
  const featured = album.featured.some(item => item.id === photo.id);
  return `<article class="photo-card"><div class="photo-art"><span>${escapeHTML(photo.title.slice(0,2).toUpperCase())}</span></div><div class="photo-info"><div class="photo-meta"><span>${escapeHTML(photo.place)}</span><span>${escapeHTML(photo.date)}</span></div><h3>${escapeHTML(photo.title)}</h3><p>${(photo.tags ?? []).map(escapeHTML).join(" · ")}</p><div class="photo-actions"><button class="like-btn" type="button" data-like="${photo.id}" aria-label="Like нэмэх">♡ ${photo.likes}</button>${featured ? '<span class="featured">✦ FEATURED</span>' : '<button class="remove-btn" type="button" data-remove="' + photo.id + '">Устгах</button>'}</div></div></article>`;
};
const renderCards = () => {
  const photos = currentList();
  photoGrid.innerHTML = photos.map(makeCard).join("");
  $("#albumCount").textContent = `${photos.length} / ${album.size} зураг`;
  $("#emptyState").hidden = photos.length > 0;
  const places = PhotoTools.uniquePlaces(album.photos);
  const selected = placeFilter.value;
  placeFilter.innerHTML = '<option value="all">Бүх газар</option>' + places.map(place => `<option value="${escapeHTML(place)}">${escapeHTML(place)}</option>`).join("");
  placeFilter.value = places.includes(selected) ? selected : "all";
  const groups = Object.groupBy ? Object.groupBy(album.photos, photo => photo.place) : album.photos.reduce((acc, photo) => ({ ...acc, [photo.place]: [...(acc[photo.place] ?? []), photo] }), {});
  $("#groupSummary").innerHTML = Object.entries(groups).map(([place, items]) => `<span>${escapeHTML(place)} · ${items.length}</span>`).join("");
};
photoGrid.addEventListener("click", event => {
  const likeButton = event.target.closest("[data-like]");
  const removeButton = event.target.closest("[data-remove]");
  if (likeButton) { album.like(likeButton.dataset.like); renderCards(); }
  if (removeButton) { album.remove(removeButton.dataset.remove); renderCards(); }
});
[searchInput, placeFilter, sortSelect].forEach(control => control.addEventListener("input", renderCards));
$("#photoForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = $("#photoTitle").value.trim();
  const place = $("#photoPlace").value.trim();
  const date = $("#photoDate").value;
  $("#titleError").textContent = title.length >= 2 ? "" : "Нэр хамгийн багадаа 2 тэмдэгт байна.";
  $("#placeError").textContent = place.length >= 2 ? "" : "Газрын нэр хамгийн багадаа 2 тэмдэгт байна.";
  $("#dateError").textContent = date && !Number.isNaN(Date.parse(date)) ? "" : "Огноо сонгоно уу.";
  if (title.length < 2 || place.length < 2 || !date || Number.isNaN(Date.parse(date))) return;
  album.add({ title, place, date });
  $("#formStatus").textContent = "Зураг цомогт амжилттай нэмэгдлээ.";
  event.target.reset(); renderCards();
});
$("#runBugTests").addEventListener("click", () => {
  const results = Bugs.run();
  $("#bugResults").textContent = results.map(item => `${item.passed ? "PASS" : "BUG FOUND"} · ${item.name}\nХүлээгдсэн: ${item.expected} | Бодит: ${item.actual}\nЗасах санаа: ${item.fix}`).join("\n\n");
});
const extraTests = [
  ["empty array average", Utils.average() === 0],
  ["empty search returns copy", PhotoTools.searchPhotos([], "x").length === 0],
  ["like twice increments twice", (() => { const a = new Album([{id:1,likes:0,tags:[]}]); a.like(1); a.like(1); return a.find(1).likes === 2; })()],
  ["whitespace query returns all", PhotoTools.searchPhotos(seedPhotos, "   ").length === seedPhotos.length],
  ["photos getter is deep copy", (() => { const a = new Album([{id:1,tags:["a"]}]); const copy = a.photos; copy[0].tags.push("b"); return a.find(1).tags.length === 1; })()]
];
console.table(extraTests.map(([test, passed]) => ({ test, passed })));
console.log("Extra tests:", extraTests.filter(([, passed]) => passed).length, "/", extraTests.length);
console.log("clamp(12, 0, 10):", Utils.clamp(12,0,10), "| average(2,4,6):", Utils.average(2,4,6));
console.log("compose(x => x * 2, x => x + 3)(4):", Utils.compose(x => x * 2, x => x + 3)(4));
renderCards();
