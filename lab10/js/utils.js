// Lab 10 / 1. Functions — бүх функц arrow function хэлбэртэй.
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const average = (...nums) => nums.length ? nums.reduce((sum, n) => sum + n, 0) / nums.length : 0;
const greet = (name = "Зочин") => `Сайн байна уу, ${name}!`;
const makeCounter = (start = 0) => { let count = start; return () => ++count; };
const applyN = (fn, n, x) => Array.from({ length: Math.max(0, n) }).reduce(value => fn(value), x);
const compose = (f, g) => x => f(g(x));
window.Utils = { clamp, average, greet, makeCounter, applyN, compose };
