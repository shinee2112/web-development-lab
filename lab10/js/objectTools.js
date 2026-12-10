// Lab 10 / 3. Object methods — spread, destructuring, rest; immutable.
const pickPhoto = ({ id, title, place, date, likes }) => ({ id, title, place, date, likes });
const omitPhoto = (photo, ...keys) => Object.fromEntries(Object.entries(photo).filter(([key]) => !keys.includes(key)));
const updatePhoto = (photo, changes) => ({ ...photo, ...changes });
const mergePreferences = (defaults, overrides) => ({ ...defaults, ...overrides });
const renamePhoto = ({ title, ...rest }, newTitle) => ({ ...rest, title: newTitle });
const splitPhoto = ({ id, title, ...details }) => ({ summary: { id, title }, details: { ...details } });
const addTags = (photo, ...newTags) => ({ ...photo, tags: [...new Set([...(photo.tags ?? []), ...newTags])] });
const removeTag = ({ tags = [], ...photo }, tagToRemove) => ({ ...photo, tags: tags.filter(tag => tag !== tagToRemove) });
window.ObjectTools = { pickPhoto, omitPhoto, updatePhoto, mergePreferences, renamePhoto, splitPhoto, addTags, removeTag };
