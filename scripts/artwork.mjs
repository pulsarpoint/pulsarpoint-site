import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

const brand = '#1648eb'
const mark = readFileSync('public/mark.svg', 'utf8').replaceAll('fill="black"', 'fill="' + brand + '"')
mkdirSync('public/art', { recursive: true })
writeFileSync('public/art/favicon.svg', mark)
const project = (x, y, z) => [360 + (x - y) * 74, 302 + (x + y) * 42 - z * 84]
const line = (x, y, dx, dy) => '<path d="M' + x + ' ' + y + 'l' + dx + ' ' + dy + '"/>'
const pieces = []
// Intersecting construction lines establish the three isometric axes.
for (let i = -5; i <= 5; i++) {
  pieces.push(line(-120, 302 + i * 84 - 272, 960, 544), line(-120, 302 + i * 84 + 272, 960, -544))
  pieces.push(line(360 + i * 74, -50, 0, 740))
}
const defs = `<defs>
  <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="5" height="5" fill="#f6f9ff"/><path d="M0 0V5" stroke="#497af9" stroke-width="1.4"/></pattern>
  <radialGradient id="fade"><stop offset="0.6" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
  <mask id="grid"><rect width="720" height="610" fill="url(#fade)"/></mask>
  <g id="tick" stroke="#3264df" stroke-width="1.3"><path d="M-6 0H6M0 -6V6"/></g>
</defs>`
const grid = '<g mask="url(#grid)" stroke="#d7e3fc" stroke-width=".95">' + pieces.join('') + '</g>'
const faces = {
  white: ['#ffffff', '#edf3ff', '#c5d6ff', '#678df2'],
  ice: ['#edf4ff', '#c5d7ff', '#8cafff', '#4774de'],
  stripe: ['#ffffff', 'url(#hatch)', '#e0eaff', '#3f71ec'],
  blue: ['#487aff', '#184eef', '#0c32b5', '#093aba'],
  deep: ['#2154ed', '#092fba', '#071e78', '#0b2cb6'],
  frame: ['none', 'none', 'none', '#6592ff'],
}
function cube([x, y, z, style, scale = 1]) {
  const [cx, cy] = project(x, y, z)
  const [top, left, right, border] = faces[style]
  const back =
    style === 'frame'
      ? '<path d="M-34 -19L0 -38 34 -19M0 -38V38M-34 19L0 0 34 19" stroke-dasharray="3,3" fill="none"/>'
      : ''
  return `<g transform="translate(${cx} ${cy}) scale(${scale * 2})" stroke="${border}" stroke-width=".55" stroke-linejoin="round">
  ${back}
  <path d="M-34 -19L0 -38 34 -19 0 0Z" fill="${top}"/>
  <path d="M-34 -19L0 0V38L-34 19Z" fill="${left}"/>
  <path d="M34 -19L0 0V38L34 19Z" fill="${right}"/>
 </g>`
}
const voxels = [
  [-1, -1, -1, 'ice'],
  [-1, 0, -1, 'white'],
  [0, -1, -1, 'ice'],
  [1, -1, -1, 'white'],
  [-1, 1, -1, 'stripe'],
  [0, 0, -1, 'ice'],
  [0, 1, -1, 'white'],
  [1, 0, -1, 'stripe'],
  [1, 1, -1, 'white'],
  [-1, -1, 0, 'white'],
  [0, -1, 0, 'white'],
  [-1, 0, 0, 'stripe'],
  [1.68, -1, 0, 'blue'],
  [-1, 1, 0, 'white'],
  [0, 0, 0, 'blue'],
  [1, 0, 0, 'ice'],
  [0, 1, 0, 'blue'],
  [1, 1, 0, 'deep'],
  [-1, -1, 1, 'white'],
  [-1, 0, 1, 'ice'],
  [0, -1, 1, 'stripe'],
  [1, -1, 1, 'white'],
  [-1, 1.72, 1, 'frame'],
  [0, 0, 1, 'white'],
  [0, 1, 1, 'stripe'],
  [1, 0, 1, 'white'],
  [1, 1, 1.88, 'blue'],
  [-1.5, 2.07, -0.95, 'blue', 0.38],
  [1.85, -1.83, 1.64, 'frame', 0.44],
  [0.85, 2.67, -0.55, 'frame', 0.5],
  [-0.99, 0.45, 2.41, 'blue', 0.32],
]
const ticks = [
  [64, 302],
  [212, 50],
  [582, 92],
  [656, 302],
  [508, 554],
  [212, 470],
  [138, 428],
  [582, 428],
]
const crosses = ticks.map(([x, y]) => `<use href="#tick" x="${x}" y="${y}"/>`).join('')
const guides =
  '<g stroke="#7193e4" stroke-width="1" fill="none" stroke-dasharray="4 5"><path d="M212 50V470L360 554 582 428V92M64 302L360 134 656 302 360 470Z M360 50V554"/></g>'
const illustration = (drawing) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 610" width="1440" height="1220">${defs}${grid}${guides}${crosses}${drawing}</svg>`
const art = illustration(voxels.map(cube).join(''))
writeFileSync('public/art/structure.svg', art)
const icon = await loadImage(Buffer.from(mark))
const tile = createCanvas(180, 180),
  tileCtx = tile.getContext('2d')
tileCtx.fillStyle = 'white'
tileCtx.fillRect(0, 0, 180, 180)
tileCtx.drawImage(icon, 24, 19, 132, 142)
writeFileSync('public/art/apple-touch-icon.png', tile.toBuffer('image/png'))
GlobalFonts.registerFromPath(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'Inter',
)
const og = createCanvas(1200, 630),
  paint = og.getContext('2d')
paint.fillStyle = 'white'
paint.fillRect(0, 0, 1200, 630)
paint.drawImage(await loadImage(Buffer.from(art)), 510, 19, 700, 593)
paint.drawImage(icon, 62, 58, 50, 54)
paint.fillStyle = '#0a1633'
paint.font = 'bold 38px Inter'
paint.fillText('PulsarPoint', 128, 99)
paint.font = 'bold 91px Inter'
paint.fillText('Know your', 60, 311)
paint.fillStyle = brand
paint.fillText('exposure.', 60, 407)
paint.font = '30px Inter'
paint.fillText('Penetration testing', 65, 531)
writeFileSync('public/art/social.png', og.toBuffer('image/png'))

// Service drawings use the same projection and construction grid as the homepage.
const prism = (y, style, r = 212, height = 28) => {
  const [top, left, right, border] = faces[style]
  const half = Math.round((r * 42) / 74)
  return `<g transform="translate(360 ${y})" stroke="${border}" stroke-width="1.5">
 <path d="M-${r} 0L0 -${half} ${r} 0 0 ${half}Z" fill="${top}"/>
 <path d="M-${r} 0L0 ${half}V${half + height}L-${r} ${height}Z" fill="${left}"/>
 <path d="M${r} 0L0 ${half}V${half + height}L${r} ${height}Z" fill="${right}"/></g>`
}
function device(phone) {
  const w = phone ? 216 : 358,
    h = phone ? 357 : 242
  const body = phone
    ? '<path d="M76 19H140M79 334H137" stroke-width="5"/><rect x="24" y="45" width="168" height="132" fill="url(#hatch)"/><path d="M25 207H145M25 227H113M25 247H170" stroke-width="6"/><rect x="25" y="275" width="164" height="30" fill="#1648eb"/>'
    : '<path d="M0 35H358M18 17H25M34 17H41M50 17H57" stroke-width="3"/><rect x="20" y="55" width="110" height="167" fill="url(#hatch)"/><path d="M157 77H301M157 109H328M157 132H267" stroke-width="7"/><rect x="157" y="168" width="112" height="34" fill="#1648eb"/>'
  return [0, 1, 2]
    .map((i) => {
      const depth = 2 - i,
        offset = depth * (phone ? 79 : 43)
      const fill = ['white', '#c6d8ff', '#1747e6'][depth]
      return `<g transform="matrix(1 .40 0 1 ${354 - w / 2 + (phone ? 80 : 43) - offset} ${287 - h / 2 - w * 0.2 + offset * 0.4})" stroke="#1446df" stroke-width="2" fill="none">
      <path d="M0 0L-12 9V${h + 9}L${w - 12} ${h + 9}L${w} ${h}" fill="#1139bc"/>
      <rect width="${w}" height="${h}" fill="${fill}"/>${depth === 0 ? body : ''}</g>`
    })
    .join('')
}
const links =
  '<path d="M132 349L360 477 588 349 360 221ZM360 477V229M132 349L360 229 588 349" fill="none" stroke="#1648eb" stroke-width="2"/>'
const network = [
  [0, 0, 1, 'blue', 1.38],
  [-1.55, 1.55, -0.55, 'stripe'],
  [1.55, -1.55, -0.55, 'white'],
  [1.53, 1.53, -0.55, 'ice'],
]
  .map(cube)
  .join('')
const scan = Array.from({ length: 16 }, (_, i) => {
  const x = (i % 4) - 1.5,
    y = Math.floor(i / 4) - 1.5
  return cube([x, y, -0.52, i === 6 ? 'blue' : i % 3 ? 'white' : 'ice', 0.86])
}).join('')
const drawings = {
  web_application_testing: device(false) + cube([-1.25, 1.54, -1.2, 'blue', 0.56]),
  mobile_application_testing: device(true) + cube([1.61, -1.45, 0.72, 'blue', 0.56]),
  cloud_security_testing:
    prism(393, 'stripe') + prism(303, 'blue') + prism(213, 'white') + cube([0, 0, 1.74, 'blue', 1.17]),
  internal_penetration_testing: links + network,
  vulnerability_scanning: scan + prism(199, 'frame', 276, 4) + cube([0.5, -0.5, 1.29, 'blue', 0.86]),
  penetration_testing:
    prism(384, 'ice', 231) + cube([0, 0, 0.4, 'blue', 1.72]) + cube([0, 0, 0.4, 'frame', 2.85]),
}
for (const [name, content] of Object.entries(drawings)) {
  writeFileSync('public/art/' + name + '.svg', illustration(content))
}
