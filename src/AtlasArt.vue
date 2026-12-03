<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({ variant: { type: String, default: 'hero' } })
const canvas = ref(null)
let observer
let grain

function polygon(ctx, fill, points) {
  ctx.beginPath()
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function rect(ctx, fill, x, y, width, height) {
  ctx.fillStyle = fill
  ctx.fillRect(x, y, width, height)
}

function path(ctx, fill, shape) {
  ctx.fillStyle = fill
  ctx.fill(new Path2D(shape))
}

function line(ctx, color, width, shape) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(shape))
}

function circle(ctx, fill, x, y, radius) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = fill
  ctx.fill()
}

function pine(ctx, x, y, size, fill) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  path(ctx, fill, 'M-2 0V-11H-14L-6-21H-11L-4-32H-8L0-48L8-32H4L11-21H6L14-11H2V0Z')
  ctx.restore()
}

function landscape(ctx) {
  rect(ctx, '#f9e5bb', 0, 0, 520, 300)
  circle(ctx, '#ee884b', 353, 75, 44)
  path(ctx, '#f7b66c', 'M310 79H396A44 44 0 0 1 394 86H312ZM314 92H392L387 99H319Z')
  path(ctx, '#fff1d2', 'M-10 73H85Q81 67 71 67Q66 58 58 61Q51 49 43 55Q38 51 31 58Q22 56 18 65Q11 63 5 68Z M154 38H212Q207 33 199 33Q191 22 184 31Q179 26 174 33Q162 31 154 38Z M409 102H517Q507 95 490 96Q482 87 474 91Q467 78 455 85Q446 80 438 93Q421 93 409 102Z')
  line(ctx, '#967f62', 1.7, 'M420 49Q426 48 430 54Q433 48 438 48 M440 42Q444 41 447 45Q449 41 453 40')
  polygon(ctx, '#b4c8b1', [[0,133],[47,117],[81,126],[125,92],[145,105],[193,56],[214,72],[239,58],[293,125],[324,113],[365,126],[417,85],[446,114],[476,91],[520,119],[520,217],[0,217]])
  polygon(ctx, '#87ad9e', [[0,156],[56,125],[84,141],[143,86],[167,103],[213,63],[280,147],[317,119],[353,142],[395,109],[443,154],[494,109],[520,131],[520,220],[0,220]])
  polygon(ctx, '#467e77', [[0,181],[43,149],[62,154],[138,69],[163,96],[181,86],[253,163],[274,150],[308,170],[338,142],[372,154],[425,99],[464,151],[485,138],[520,166],[520,219],[0,219]])
  polygon(ctx, '#76a59a', [[138,69],[104,140],[85,145],[64,165],[20,189],[0,184],[43,149],[62,154]])
  polygon(ctx, '#f7edcd', [[101,110],[138,69],[163,96],[181,86],[203,110],[185,102],[179,110],[169,100],[161,106],[150,94],[140,100],[137,88],[122,105],[121,100]])
  polygon(ctx, '#d8debd', [[401,124],[425,99],[448,129],[430,116],[424,121],[420,113]])
  path(ctx, '#3d7268', 'M0 165Q41 154 85 171T171 173Q230 156 266 169T356 166Q418 142 468 158T520 154V215H0Z')
  path(ctx, '#a3b58a', 'M0 198Q68 175 133 186Q195 199 246 184T346 168Q388 162 449 177T520 171V300H0Z')
  path(ctx, '#72977d', 'M0 221Q80 188 141 207Q215 215 276 194Q335 176 398 188Q454 202 520 183V300H0Z')
  for (const [x,y,s] of [[11,206,.78],[28,201,.55],[67,199,.35],[377,177,.29],[389,175,.45],[398,176,.33],[461,189,.7],[478,190,.88],[488,189,.64],[507,188,1.02]]) pine(ctx,x,y,s,'#3a7468')
  path(ctx, '#487967', 'M0 243Q64 213 126 227Q207 245 272 217Q330 195 389 212Q447 224 520 201V300H0Z')
  path(ctx, '#efc284', 'M293 170Q327 177 293 188Q264 195 275 199Q284 204 302 206Q359 213 321 228Q305 235 262 248Q212 266 207 300H105Q128 268 190 246Q230 233 274 225Q326 214 287 209Q244 204 247 198Q249 190 283 185Q323 178 293 170Z')
  path(ctx, '#e2a56d', 'M105 300Q128 268 190 246Q230 233 274 225Q308 218 310 216Q304 222 283 228Q243 237 208 251Q151 274 136 300Z')
  path(ctx, '#305d52', 'M0 256Q32 244 52 245T117 252L78 274L47 300H0Z M283 300Q359 264 397 263Q461 256 520 229V300Z')
  for (const [x,y,s] of [[-3,264,1.75],[20,260,1.36],[44,253,1.1],[78,245,.62],[415,245,.73],[440,252,1.18],[457,249,.86],[485,254,1.45],[511,261,1.97]]) pine(ctx,x,y,s,'#275c50')
  for (const [x,y,s] of [[4,294,1.58],[56,283,1.1],[475,290,1.28],[505,292,1.66]]) pine(ctx,x,y,s,'#214c43')
  line(ctx, '#b0b788', 1.6, 'M96 222l4-1 M103 220l5-1 M359 235l6-1 M371 232l3-1 M205 209l4-1 M166 228l3 1')
}

function cafe(ctx) {
  rect(ctx, '#eed7b4', 0, 0, 340, 160)
  circle(ctx, '#f2c485', 244, 42, 45)
  path(ctx, '#dcc399', 'M0 91L28 77L60 89L95 73L130 90H340V160H0Z')
  rect(ctx, '#d9a679', 0, 125, 340, 35)
  rect(ctx, '#c98d63', 0, 142, 340, 2)
  // Painted facade, folded canvas awning and divided display glazing.
  rect(ctx, '#e4a479', 73, 26, 173, 112)
  rect(ctx, '#45736a', 82, 30, 155, 105)
  rect(ctx, '#2e554e', 77, 20, 166, 10)
  rect(ctx, '#71978a', 80, 20, 159, 3)
  rect(ctx, '#daad76', 90, 36, 139, 10)
  rect(ctx, '#274e48', 93, 75, 77, 47)
  rect(ctx, '#a6c7b1', 98, 80, 67, 35)
  path(ctx, '#c8dac0', 'M99 80H125L101 112H99Z M144 80H154L128 115H119Z')
  rect(ctx, '#e9c68c', 129, 79, 3, 38)
  rect(ctx, '#d9a46a', 89, 119, 85, 5)
  rect(ctx, '#294f48', 182, 75, 43, 60)
  rect(ctx, '#c1ccb0', 187, 79, 32, 32)
  rect(ctx, '#618479', 187, 116, 32, 13)
  circle(ctx, '#edc482', 215, 115, 1.8)
  polygon(ctx, '#f8e5bc', [[82,48],[237,48],[246,66],[72,66]])
  for (let i=0; i<8; i++) {
    const a=82+i*19.4,b=72+i*21.75
    polygon(ctx,'#bc6046',[[a,48],[a+9.7,48],[b+10.9,66],[b,66]])
  }
  for (let i=0; i<16; i++) {
    const x=72+i*10.875
    path(ctx,i%2?'#f8e5bc':'#ae5840',`M${x} 65h11v5q-5.5 7-11 0Z`)
  }
  rect(ctx, '#507267', 78, 134, 161, 4)
  line(ctx, '#5b6450', 3, 'M263 135l5-20 M283 135l-5-20 M255 132v-9h9 M289 133v-10h-7')
  rect(ctx, '#9d6547', 260, 112, 25, 4)
  rect(ctx, '#b46a4c', 266, 104, 5, 8)
  path(ctx, '#56816b', 'M268 105q-11-8-6-11q7 0 6 11q1-13 7-12q3 4-7 12')
  rect(ctx, '#b66f52', 51, 122, 14, 14)
  path(ctx, '#457461', 'M58 125q-15-9-11-16q7 1 10 12q-7-23 0-25q6 5 2 25q6-17 13-16q3 7-14 20')
}

function train(ctx) {
  rect(ctx, '#bfdbcf', 0, 0, 340, 160)
  circle(ctx, '#ffe4a3', 253, 34, 23)
  path(ctx, '#e2e9ce', 'M24 39H85Q78 34 68 35Q61 24 52 31Q46 25 40 33Q30 32 24 39Z')
  polygon(ctx, '#9cbdad', [[0,83],[32,65],[60,78],[106,40],[152,76],[188,57],[224,80],[266,49],[285,70],[309,52],[340,72],[340,130],[0,130]])
  polygon(ctx, '#719c8d', [[0,89],[37,75],[59,87],[111,57],[139,79],[154,73],[202,98],[263,73],[283,85],[317,60],[340,79],[340,130],[0,130]])
  path(ctx, '#588573', 'M0 98Q40 82 78 101T160 98Q213 81 248 100T340 91V149H0Z')
  for (const [x,y,s] of [[13,105,.52],[22,106,.44],[33,108,.62],[283,111,.59],[296,111,.73],[307,110,.56],[326,108,.75]]) pine(ctx,x,y,s,'#3f6f60')
  rect(ctx, '#80b0a6', 0, 116, 340, 44)
  line(ctx, '#adcec0', 1.5, 'M6 144h31 M17 151h11 M81 135h39 M140 147h33 M219 139h22 M282 151h32')
  path(ctx, '#686f5e', 'M0 109H340V160H330Q329 121 304 121Q278 121 276 160H265Q264 121 240 121T212 160H201Q199 121 175 121T147 160H135Q134 121 111 121T81 160H69Q69 121 45 121T16 160H0Z')
  rect(ctx, '#314c44', 0, 107, 340, 4)
  rect(ctx, '#d9b78f', 0, 111, 340, 4)
  // A rounded orange railcar and its articulated passenger carriage.
  path(ctx, '#c46241', 'M49 79Q49 71 58 71H157Q162 71 162 78V101H49Z M167 74Q167 69 174 69H244Q258 70 267 87L271 96Q271 101 264 101H167Z')
  rect(ctx, '#e8ad6b', 51, 89, 109, 5)
  path(ctx, '#e8ad6b', 'M169 88H265L268 94H169Z')
  for (const x of [58,77,96,115,134,176,195,214]) {
    rect(ctx,'#365d58',x,76,14,10)
    rect(ctx,'#a8c9b7',x+1,77,9,7)
  }
  polygon(ctx, '#33564f', [[237,75],[249,75],[259,86],[237,86]])
  rect(ctx, '#394d42', 161, 80, 6, 16)
  rect(ctx, '#46584b', 51, 99, 214, 4)
  for(const x of [64,80,137,152,185,199,245,257]) circle(ctx,'#334c43',x,103,3.5)
  rect(ctx, '#536d5d', 34, 47, 3, 60)
  rect(ctx, '#536d5d', 27, 50, 18, 2)
  line(ctx,'#71877a',.9,'M0 51Q19 55 35 50Q151 67 307 46Q329 47 340 45')
  rect(ctx, '#536d5d', 306, 44, 2.5, 64)
}

function books(ctx) {
  rect(ctx, '#e4d5dd', 0, 0, 340, 160)
  circle(ctx, '#edd6b0', 170, 69, 64)
  path(ctx, '#efe3df', 'M58 119L151 10H174L84 119Z M99 119L194 8H200L109 119Z')
  rect(ctx, '#c49980', 0, 124, 340, 36)
  rect(ctx, '#9a786a', 0, 126, 340, 3)
  line(ctx, '#b18877', 1.2, 'M20 145h44 M83 151h28 M222 147h60 M291 136h24')
  // A jointed reading lamp, three cloth-bound volumes and an open notebook.
  line(ctx, '#4b665c', 5, 'M75 121L61 80L97 42L131 49')
  circle(ctx, '#d5a66d', 61, 80, 4)
  circle(ctx, '#d5a66d', 97, 42, 4)
  path(ctx, '#4c7569', 'M116 50Q128 38 139 50L148 60L112 68Z')
  line(ctx, '#f5d6a2', 3, 'M113 68L148 60')
  path(ctx, '#3b5d52', 'M54 125Q55 119 65 118H82Q93 118 95 125Z')
  function book(x,y,width,height,color) {
    rect(ctx,color,x,y,width,height)
    rect(ctx,'#f1dbae',x+6,y+3,width-8,height-6)
    rect(ctx,color,x+4,y+1,3,height-2)
    line(ctx,'#c5ad8e',.9,`M${x+10} ${y+height/2}h${width-16}`)
  }
  book(97,109,91,15,'#507c70')
  book(92,96,88,13,'#b6674f')
  book(103,83,82,13,'#806c83')
  rect(ctx,'#d8b17a',111,84,3,11)
  polygon(ctx,'#b45d49',[[136,96],[142,96],[140,106],[137,103],[134,106]])
  line(ctx,'#926b55',5,'M217 111h9q9 0 7-11q-2-7-11-5')
  path(ctx,'#d39a67','M199 92h25v14q0 13-12 13t-13-13Z')
  line(ctx,'#f1d4a4',2,'M201 93h20')
  line(ctx,'#f6e6ce',1.4,'M208 85q-4-4 0-8t0-8 M215 86q-3-3 0-6')
  polygon(ctx,'#ac7159',[[143,124],[166,113],[193,116],[201,114],[238,123],[220,137],[185,132],[171,134]])
  path(ctx,'#f6e5c0','M146 123l19-13q16 1 30 7q12-7 27-5l13 10l-15 11q-19-6-32-4q-17-5-28-2Z')
  line(ctx,'#c6ad89',1.2,'M194 118l-8 10 M162 117q11 0 22 4 M158 120q11 0 21 4 M203 118q7-2 14-1 M200 121q9-2 18 0')
  line(ctx,'#628675',3,'M232 134l22-13')
  polygon(ctx,'#494c44',[[253,119],[259,118],[255,122]])
}

const scenes = { hero: landscape, everyday: cafe, travel: train, stories: books }

function paint() {
  const el = canvas.value
  if (!el) return
  const { width, height } = el.getBoundingClientRect()
  if (!width || !height) return
  const density = Math.min(window.devicePixelRatio || 1, 2)
  el.width = Math.round(width * density)
  el.height = Math.round(height * density)
  const ctx = el.getContext('2d')
  if (!ctx) return
  const isHero = props.variant === 'hero'
  const artWidth = isHero ? 520 : 340
  const artHeight = isHero ? 300 : 160
  const scale = Math.max(el.width / artWidth, el.height / artHeight)
  ctx.setTransform(scale, 0, 0, scale, (el.width-artWidth*scale)/2, (el.height-artHeight*scale)/2)
  ;(scenes[props.variant] || landscape)(ctx)
  // Fixed ink flecks give the flat shapes a subtle printed-paper finish.
  if (!grain) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 76
    const ink = tile.getContext('2d')
    let seed = 13
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i=0; i<290; i++) {
      ink.fillStyle = i%3 ? 'rgba(255,248,217,.24)' : 'rgba(52,71,53,.13)'
      ink.fillRect(random()*76, random()*76, .55+random(), .45+random())
    }
    grain = ctx.createPattern(tile, 'repeat')
  }
  ctx.fillStyle = grain
  ctx.fillRect(0, 0, artWidth, artHeight)
}

onMounted(() => {
  paint()
  observer = new ResizeObserver(paint)
  observer.observe(canvas.value)
})
watch(() => props.variant, paint)
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <canvas ref="canvas" class="atlas-art" aria-hidden="true" />
</template>

<style scoped>
.atlas-art {
  display: block;
  width: 100%;
  height: 100%;
  min-width: 0;
  pointer-events: none;
}
</style>
