// Canvas, screen size and small maths helpers.
const $ = (i) => document.getElementById(i), cv = $("c"), G2 = cv.getContext("2d"), CELL = 4, VH = 360, SW = 1120, FL = 318;
// PX: art pixels per game unit, on every device. CELL: screen dots per art pixel.
const PX = .75;
let G = G2;
// VW: view width in game units. HM, TM, BM: notch and home-bar margins. TL: touch controls in landscape.
let VW = 640, HM = 0, TM = 0, BM = 0, TL = false;
const wb = document.createElement("canvas"), wbg = wb.getContext("2d");
let W = wbg;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const R = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, OUT = "#1a0d14";
