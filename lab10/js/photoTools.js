// Lab 10 / 2. Array methods — for/while ашиглахгүй, эх массивыг өөрчлөхгүй.
const filterByPlace = (photos, place) => photos.filter(photo => photo.place.toLowerCase().includes(String(place).trim().toLowerCase()));
const searchPhotos = (photos, query) => { const q = String(query).trim().toLowerCase(); return q ? photos.filter(({ title, place, tags = [] }) => [title, place, ...tags].some(value => String(value).toLowerCase().includes(q))) : [...photos]; };
const sortByLikes = photos => [...photos].toSorted ? [...photos].toSorted((a,b) => b.likes - a.likes) : [...photos].sort((a,b) => b.likes - a.likes);
const sortByDate = (photos, direction = "desc") => [...photos].sort((a,b) => direction === "asc" ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date));
const uniquePlaces = photos => [...new Set(photos.map(photo => photo.place))].toSorted ? [...new Set(photos.map(photo => photo.place))].toSorted() : [...new Set(photos.map(photo => photo.place))].sort();
const topPhotos = (photos, count = 3) => [...photos].sort((a,b) => b.likes - a.likes).slice(0, Math.max(0, count));
const photoTitles = photos => photos.map(({ id, title }) => ({ id, title }));
const paginate = (items, page = 1, pageSize = 6) => { const size = Math.max(1, pageSize); const current = Math.max(1, page); return { items: items.slice((current - 1) * size, current * size), page: current, pageSize: size, total: items.length, pages: Math.ceil(items.length / size) }; };
const groupByPlace = photos => Object.groupBy ? Object.groupBy(photos, photo => photo.place) : photos.reduce((groups, photo) => ({ ...groups, [photo.place]: [...(groups[photo.place] ?? []), photo] }), {});\nwindow.PhotoTools = { filterByPlace, searchPhotos, sortByLikes, sortByDate, uniquePlaces, topPhotos, photoTitles, paginate, groupByPlace };
