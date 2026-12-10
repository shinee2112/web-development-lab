// Lab 10 / 4. Album class — private photos field.
class Album {
  #photos;
  constructor(photos = []) { this.#photos = structuredClone(photos); }
  get size() { return this.#photos.length; }
  get photos() { return structuredClone(this.#photos); }
  find(id) { const photo = this.#photos.find(item => item.id === Number(id)); return photo ? structuredClone(photo) : undefined; }
  add(photo) {
    const source = structuredClone(photo);
    const nextId = this.#photos.length ? Math.max(...this.#photos.map(item => Number(item.id) || 0)) + 1 : 1;
    const normalized = { ...source, id: source.id ?? nextId, likes: 0, tags: Array.isArray(source.tags) ? [...source.tags] : [] };
    if (this.#photos.some(item => item.id === normalized.id)) throw new Error("Ижил ID-тай зураг байна.");
    this.#photos = [...this.#photos, normalized];
    return structuredClone(normalized);
  }
  remove(id) { const before = this.#photos.length; this.#photos = this.#photos.filter(item => item.id !== Number(id)); return this.#photos.length !== before; }
  like(id) { const target = this.#photos.find(item => item.id === Number(id)); if (!target) return false; this.#photos = this.#photos.map(item => item.id === target.id ? { ...item, likes: item.likes + 1 } : item); return true; }
  toJSON() { return JSON.stringify(this.#photos); }
  static from(json) { const data = typeof json === "string" ? JSON.parse(json) : json; if (!Array.isArray(data)) throw new TypeError("Album JSON нь массив байх ёстой."); return new Album(data); }
}
class FeaturedAlbum extends Album {
  get featured() { return [...this.photos].sort((a,b) => b.likes - a.likes).slice(0, 3); }
  like(id) { const result = super.like(id); return result; }
}
window.Album = Album;
window.FeaturedAlbum = FeaturedAlbum;
