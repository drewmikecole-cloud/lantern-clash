// Canvas, screen size and small maths helpers.
const $ = (i) => document.getElementById(i), cv = $("c"), G = cv.getContext("2d"), Q = 2, VH = 360, SW = 1120, FL = 318;
// PX: world picture pixels per game unit; drops on slow devices
let PX = 4 / 3;
// VW: view width in game units. HM, TM, BM: notch and home-bar margins. TL: touch controls in landscape.
let VW = 640, HM = 0, TM = 0, BM = 0, TL = false;
const wb = document.createElement("canvas"), W = wb.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, OUT = "#1a0d14";
