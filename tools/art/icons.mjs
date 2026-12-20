#!/usr/bin/env node
/**
 * App icon family: Edyta (the Pastelki sheep, tools/art/edyta-sheep.svg = Pastelki "sheep") looking through a magnifying
 * glass, on cream. Rasterised with resvg into assets/images/*.png.
 * Run: NODE_PATH=<dir with node_modules/@resvg/resvg-js> node tools/art/icons.mjs
 * TODO: order "Edyta with a spyglass" in Pastelki and use that picture instead of this composition.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(path.join(process.env.NODE_PATH ?? '.', 'x.js'));
const { Resvg } = require('@resvg/resvg-js');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../assets/images');
const sheep = fs.readFileSync(path.join(here, 'edyta-sheep.svg'), 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const INK = '#4B4453';
const CREAM = '#FFF8EC';
const lens = `
  <circle cx="60" cy="52" r="17" fill="#FFFFFF" fill-opacity="0.35" stroke="${INK}" stroke-width="5"/>
  <circle cx="60" cy="52" r="17" fill="none" stroke="#E5534B" stroke-width="2" transform="translate(0 0) scale(1)" opacity="0"/>
  <path d="M51 45 A11 11 0 0 1 58 41" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
  <path d="M72 64 L89 83" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
  <path d="M72 64 L89 83" stroke="#E5534B" stroke-width="5" stroke-linecap="round"/>`;
/** Edyta + lens inside a 100 box, scaled by s and centred (dx, dy nudge). */
const art = (s, dx = 0, dy = 0) => `<g transform="translate(${50 - 50 * s + dx} ${50 - 50 * s + dy}) scale(${s})">${sheep}${lens}</g>`;
const svg = (body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024">${bg ? `<rect width="100" height="100" fill="${bg}"/><circle cx="50" cy="50" r="44" fill="#FEF6D8"/>` : ''}${body}</svg>`;
const png = (xml, file, width = 1024) => fs.writeFileSync(path.join(out, file), new Resvg(xml, { fitTo: { mode: 'width', value: width } }).render().asPng());

png(svg(art(0.86, -2, 2), CREAM), 'icon.png');
png(svg(art(1.0, -2, 2), null), 'splash-icon.png', 1024);
// Android 12+ draws the splash icon inside a circle (about 2/3 of the 288 dp box): the picture must sit well inside it
png(svg(art(0.56, -1, 1), null), 'splash-android.png', 1024);
png(svg(art(0.62, -1, 1), null), 'android-icon-foreground.png');
png(svg('', CREAM).replace('<circle cx="50" cy="50" r="44" fill="#FEF6D8"/>', ''), 'android-icon-background.png');
png(svg(`<g fill="none" stroke="#000" stroke-linecap="round"><circle cx="45" cy="45" r="22" stroke-width="9"/><path d="M62 62 L80 80" stroke-width="13"/></g>`, null), 'android-icon-monochrome.png');
png(svg(art(0.95, -2, 2), CREAM), 'favicon.png', 48);
console.log('icons written to', out);
