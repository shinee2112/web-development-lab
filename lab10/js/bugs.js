// Lab 10 / 5. Алдаа олох — доорх 3 функц тус бүр нэг санаатай алдаатай.
// DevTools Console дээр Bugs.run() ажиллуулж бодит ба хүлээгдсэн үр дүнг харьцуулна.
const buggyAverage = nums => nums.reduce((sum, value) => sum + value, 0) / (nums.length - 1); // Bug: хуваагч буруу
const buggyFindById = (photos, id) => photos.find(photo => photo.id === id); // Bug: string/number ID харьцуулалт
const buggyAddTag = (photo, tag) => ({ ...photo, tags: [...(photo.tags ?? []), tag] }); // Bug: давхардсан tag шалгахгүй
const run = () => {
  const cases = [
    { name: "average([2, 4, 6])", expected: 4, actual: buggyAverage([2, 4, 6]), fix: "nums.length-д хуваана." },
    { name: "findById([{id: 7}], '7')", expected: true, actual: Boolean(buggyFindById([{ id: 7 }], "7")), fix: "Number(id)-ээр ижил төрлийн утга болгоно." },
    { name: "addTag(['travel'], 'travel')", expected: 1, actual: buggyAddTag({ tags: ["travel"] }, "travel").tags.length, fix: "Set ашиглан давхардлыг арилгана." }
  ];
  console.table(cases);
  return cases.map(test => ({ ...test, passed: test.actual === test.expected }));
};
window.Bugs = { buggyAverage, buggyFindById, buggyAddTag, run };
