import {planets,sun,factLabels,AU,number,lightTime} from './data.js'
import {catalog} from './moons.js'
import {Scene,planetPosition,moonTextures} from './scene.js'

const $ = selector => document.querySelector(selector)
const vectors = {
  orbit:'<circle cx="12" cy="12" r="4.1"/><ellipse cx="12" cy="12" rx="10" ry="4.3" transform="rotate(-40 12 12)"/>',
  book:'<path d="M4 5.5h5a3 3 0 0 1 3 3v11a4 4 0 0 0-3-1.5H4zM20 5.5h-5a3 3 0 0 0-3 3v11a4 4 0 0 1 3-1.5h5z"/>',
  grid:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  tag:'<path d="M3.5 5v6l8.6 8.6a1.7 1.7 0 0 0 2.4 0l5.2-5.2a1.7 1.7 0 0 0 0-2.4L11 3.5H5A1.5 1.5 0 0 0 3.5 5Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  focus:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/><circle cx="12" cy="12" r="2"/>',
  move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
  pause:'<path d="M8.5 5v14m7-14v14" stroke-width="3"/>',
  play:'<path d="m9 5 11 7-11 7z" fill="currentColor"/>',
  close:'<path d="m6 6 12 12m0-12L6 18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ruler:'<path d="m3 16 13-13 5 5L8 21zM7 12l2 2m2-6 2 2m2-6 2 2"/>',
  bolt:'<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>'
}
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${vectors[name]}</svg>`
document.querySelectorAll('[data-icon]').forEach(node=>{node.innerHTML=icon(node.dataset.icon)})

const spacecraft = {
  Mercury:'MESSENGER orbited Mercury from 2011 to 2015.',
  Venus:'Akatsuki entered orbit around Venus in 2015 to study its atmosphere.',
  Earth:'The International Space Station is a crewed artificial satellite in low Earth orbit.',
  Mars:'Mars Reconnaissance Orbiter entered Mars orbit in 2006 to study the planet from above.',
  Jupiter:'Juno entered Jupiter orbit in 2016 to study its interior and atmosphere.',
  Saturn:'Cassini orbited Saturn from 2004 to 2017.',
  Uranus:'Voyager 2 flew past Uranus in 1986. No spacecraft has orbited it.',
  Neptune:'Voyager 2 flew past Neptune in 1989. No spacecraft has orbited it.'
}
const diameters = {Io:3643,Europa:3122,Ganymede:5268,Callisto:4821,Mimas:396,Enceladus:504,Tethys:1062,Dione:1123,Rhea:1528,Titan:5150,Iapetus:1469,Miranda:472,Ariel:1158,Umbriel:1170,Titania:1578,Oberon:1523,Proteus:420,Triton:2707,Nereid:340}
const moonSystems = new Map(planets.map(planet=>[planet,(catalog[planet.name]??[]).map(([name,designation,km,period,eccentricity,inclination])=>{
  const featured=planet.moons.find(moon=>moon[0]===name)
  return {name,designation,km:km??featured?.[1],period:period??Math.abs(featured?.[2]),eccentricity:eccentricity??.02,inclination:inclination??0,featured:Boolean(featured),description:featured?.[3]??(name==='S/2009 S1'?'Cassini spotted this tiny moonlet inside Saturn’s B ring. Its orbit is approximate.':undefined),diameter:diameters[name]}
}).sort((a,b)=>Number(b.featured)-Number(a.featured)||(a.featured&&b.featured ? a.km-b.km : 0))]))
const getMoons = planet=>moonSystems.get(planet)??[]
const station = {
  name:'ISS', km:6771, period:92/1440, inclination:51.64, eccentricity:0,
  description:'The International Space Station is a crewed research laboratory. Its altitude varies around 400 km above Earth.',
  featured:true, artificial:true
}
const getOrbiters = planet=>planet.name==='Earth'?[station,...getMoons(planet)]:getMoons(planet)

const state = {planet:planets[4],tab:'overview',moon:null,compare:'Earth'}
const scene = new Scene((planet,moon)=>{
  if(moon)selectMoon(planet,moon)
  else choose(planet)
},getOrbiters)
const list=$('#planet-list')
list.innerHTML=planets.map((planet,index)=>`<button class="planet-choice" data-planet="${index}" aria-pressed="false"><img alt="" src="assets/${planet.name.toLowerCase()}-chip.webp"><span>${planet.name}</span></button>`).join('')
list.addEventListener('click',event=>{
  const button=event.target.closest('[data-planet]')
  if(button)choose(planets[Number(button.dataset.planet)])
})

function choose(planet) {
  state.planet=planet
  state.moon=null
  state.tab='overview'
  if(planet?.name===state.compare)state.compare=planet.name==='Earth'?'Mars':'Earth'
  scene.focus(planet)
  render()
  const button=list.querySelector('[aria-pressed="true"]')
  if(button&&matchMedia('(621px <= width <= 810px)').matches) {
    const offset=button.offsetLeft-list.offsetLeft - (list.clientWidth-button.clientWidth)/2
    list.scrollTo({left:offset,behavior:scene.reduced?'instant':'smooth'})
  }
}

function selectMoon(planet,moon) {
  const changed=state.planet!==planet||state.tab!=='moons'
  state.planet=planet
  state.tab='moons'
  state.moon=moon
  scene.focus(planet,moon.km?moon:null)
  if(changed)render()
  else {
    renderMoonDetail()
    $('#moon-results').querySelectorAll('button').forEach(button=>button.setAttribute('aria-current',String(button.dataset.moon===moon.name)))
  }
}

const metric = (label,value,symbol,detail='')=>`<div class="metric"><dt>${icon(symbol)}${label}</dt><dd>${value}${detail?`<small>${detail}</small>`:''}</dd></div>`
const yearText = days => days>=730 ? number(days/365.256)+' Earth years' : number(days)+' Earth days'

function overview(planet) {
  return `<dl class="metrics">
    ${metric('Distance from Sun',number(planet.km)+' M km','sun',number(planet.km*1e6/AU)+' AU · mean orbital size')}
    ${metric('Length of day',planet.day,'clock',planet.type==='Rocky planet'?'Noon to noon':'Approximate spin period')}
    ${metric('Length of year',yearText(planet.year),'orbit','One orbit around the Sun')}
    ${metric('Mean diameter',number(planet.diameter)+' km','ruler')}
  </dl>
  <div class="light-card">${icon('bolt')}<div><strong>Sunlight takes ${lightTime(planet.km*1e6)}</strong><p>Light travels at about 300,000 km every second.</p></div></div>
  <details class="compare"><summary>Compare distance to another planet</summary>
    <label><span class="panel-copy">Distance from ${planet.name} to</span>
    <select id="compare-target">${planets.filter(other=>other!==planet).map(other=>`<option ${state.compare===other.name?'selected':''}>${other.name}</option>`).join('')}</select></label>
    <p id="compare-value"></p><p>Positions are simulated. Distances change as planets orbit.</p>
  </details>`
}

function updateComparison() {
  const node=$('#compare-value')
  if(!node)return
  const other=planets.find(planet=>planet.name===state.compare)
  if(!other)return
  const from=planetPosition(state.planet,scene.days,true)
  const to=planetPosition(other,scene.days,true)
  const distance=Math.hypot(...from.map((value,index)=>value-to[index]))
  node.textContent=number(distance/1e6)+' million km · '+lightTime(distance)+' at light speed'
}
setInterval(()=>{if(!document.hidden&&$('.compare')?.open)updateComparison()},300)

function moonDetail(moon) {
  if(moon.artificial) return '<strong>International Space Station</strong><p>'+moon.description+'</p><p>About 92 minutes per orbit · inclined 51.6° to Earth’s equator.</p>'
  const position = moon.inclination>90 ? ' · retrograde (backward)' : ''
  const facts = moon.km ? `<p>Orbital size ${number(moon.km)} km from the planet’s center · ${lightTime(moon.km)} at light speed</p>
    <p>Orbital period ${moon.period<1?number(moon.period*24)+' hours':number(moon.period)+' Earth days'}${position}</p>` : '<p>Mean orbital measurements are unavailable in the bundled JPL table.</p>'
  return `<strong>${moon.name}</strong>${moon.description?`<p>${moon.description}</p>`:''}${facts}`
}
function renderMoonDetail() {
  const detail=$('#moon-detail')
  detail.hidden=!state.moon
  if(state.moon)detail.innerHTML=moonDetail(state.moon)
}
function renderMoonList(search='') {
  const needle=search.trim().toLowerCase()
  const moons=getMoons(state.planet).filter(moon=>moon.name.toLowerCase().includes(needle)||moon.designation.toLowerCase().includes(needle))
  $('#moon-results').innerHTML=moons.map(moon=>`<li><button class="moon-row" data-moon="${moon.name}" aria-current="${state.moon?.name===moon.name}"><img alt="" src="assets/${moonTextures.includes(moon.name)?moon.name.toLowerCase():'moon'}-chip.webp"><strong>${moon.name}</strong><small>${moon.km?number(moon.km)+' km':'No orbit data'}</small></button></li>`).join('')
  $('#moon-empty').hidden=moons.length>0
}

function render() {
  const planet=state.planet, isSun=planet===sun, system=!planet, body=planet??sun
  const moons=getMoons(body)
  $('#planet-type').textContent=system?'OUR SOLAR SYSTEM':body.type.toUpperCase()
  $('#planet-name').textContent=system?'The Sun’s family':body.name
  $('#planet-index').textContent=system?'8 PLANETS':isSun?'OUR STAR':`PLANET ${String(planets.indexOf(planet)+1).padStart(2,'0')}`
  $('#planet-desc').textContent=system?'Eight planets orbit the Sun. Tap a planet in the scene or choose one below to explore it.':isSun?'Our nearest star. The energy it gives off lights and warms the worlds around it.':planet.description
  $('#view-name').textContent=system?'SYSTEM VIEW':isSun?'SOLAR VIEW':'PLANETARY VIEW'
  $('#overview').setAttribute('aria-pressed',String(system))
  $('#tabs').hidden=system||isSun
  $('#moon-count').textContent=moons.length
  for(const button of document.querySelectorAll('[data-tab]')) {
    const active=button.dataset.tab===state.tab
    button.setAttribute('aria-selected',String(active))
    button.tabIndex=active?0:-1
  }
  for(const button of list.children)button.setAttribute('aria-pressed',String(planets[+button.dataset.planet]===planet))
  const content=$('#panel-content')
  if(system||isSun)content.removeAttribute('aria-labelledby')
  else content.setAttribute('aria-labelledby','tab-'+state.tab)
  if(system) {
    content.innerHTML=`<dl class="metrics">
      ${metric('Rocky planets','4','grid','Mercury through Mars')}
      ${metric('Giant planets','4','orbit','Jupiter through Neptune')}
      ${metric('Earth–Sun distance','1 AU','sun','About 150 million km')}
      ${metric('Light speed','299,792 km/s','bolt','In a vacuum')}
    </dl><p class="panel-copy">The scene shows compressed distances and enlarged planets. Choose a world to read its measured orbital size or compare its distance to another planet.</p>`
  } else if(isSun) {
    content.innerHTML=`<dl class="metrics">${metric('Mean diameter','1.39 million km','ruler')}${metric('Surface temperature','About 5,500°C','sun')}${metric('Sunlight to Earth',lightTime(AU),'bolt')}${metric('Composition','Hydrogen &amp; helium','grid')}</dl><p class="panel-copy">The Sun has a visible layer of hot plasma called the photosphere. Nuclear fusion in its core releases the energy that eventually reaches the planets as sunlight.</p>`
  } else if(state.tab==='overview') {
    content.innerHTML=overview(planet)
    $('#compare-target').addEventListener('change',event=>{state.compare=event.target.value;updateComparison()})
    updateComparison()
  } else if(state.tab==='world') {
    content.innerHTML=`<dl class="fact-list">${planet.facts.map((fact,index)=>`<div><dt>${factLabels[index]}</dt><dd>${fact}</dd></div>`).join('')}</dl>`
  } else {
    const lookup=moons.length>8?'<input class="moon-find" id="moon-search" type="search" placeholder="Find a moon" aria-label="Find a moon">':''
    content.innerHTML=`<div id="moon-detail" class="moon-detail" hidden></div>
      ${moons.length?'<p class="panel-copy">Select a moon for its orbit and light time.</p>':'<p class="panel-copy">'+planet.name+' has no known natural moons.</p>'}
      ${lookup}<p id="moon-empty" class="panel-copy" hidden>No matching moons.</p><ul id="moon-results" class="moon-list"></ul>
      <p class="panel-copy"><strong>Artificial satellites</strong><br>${spacecraft[planet.name]}</p>
      ${planet.name==='Earth'?'<button id="station-button" class="tool">Focus on the ISS</button>':''}`
    $('#moon-search')?.addEventListener('input',event=>renderMoonList(event.target.value))
    $('#moon-results').addEventListener('click',event=>{
      const button=event.target.closest('[data-moon]')
      if(!button)return
      const moon=moons.find(moon=>moon.name===button.dataset.moon)
      selectMoon(planet,moon)
      const detail=$('#moon-detail')
      detail.scrollIntoView({block:'nearest',behavior:scene.reduced?'instant':'smooth'})
    })
    if(moons.length)renderMoonList()
    if(planet.name==='Earth')$('#station-button').addEventListener('click',()=>{
      selectMoon(planet,station)
      $('#moon-detail').scrollIntoView({block:'nearest'})
    })
    renderMoonDetail()
  }
  content.scrollTop=0
}
$('#tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-tab]')
  if(!button)return
  state.tab=button.dataset.tab
  render()
})
$('#tabs').addEventListener('keydown',event=>{
  const tabs=[...document.querySelectorAll('[data-tab]')]
  const index=tabs.indexOf(event.target)
  if(index<0)return
  let next=index
  if(event.key==='ArrowRight')next=(index+1)%tabs.length
  else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length
  else if(event.key==='Home')next=0
  else if(event.key==='End')next=tabs.length-1
  else return
  event.preventDefault()
  tabs[next].click()
  tabs[next].focus()
})
for(const key of ['trails','labels']) {
  $('#'+key).addEventListener('click',event=>{
    scene[key]=!scene[key]
    event.currentTarget.setAttribute('aria-pressed',String(scene[key]))
  })
}
$('#reset').addEventListener('click',()=>scene.reset())
$('#overview').addEventListener('click',()=>choose(null))

function playback() {
  $('#viewport').classList.toggle('is-paused',!scene.running)
  $('#pause').innerHTML=icon(scene.running?'pause':'play')
  const label=scene.running?'Pause simulation':'Resume simulation'
  $('#pause').setAttribute('aria-label',label)
  $('#pause').title=label
  $('#playing').textContent=scene.running?'Running':'Paused'
}
$('#pause').addEventListener('click',()=>{scene.running=!scene.running;playback()})
$('#speed').addEventListener('input',event=>{
  scene.speed=[.25,.5,1,5,20,100,500][+event.target.value]
  event.target.style.setProperty('--progress',(+event.target.value/6*100)+'%')
  $('#speed-value').textContent=scene.speed+'×'
  event.target.setAttribute('aria-valuetext',scene.speed+'×')
})
if (matchMedia('(pointer:coarse)').matches) $('#gesture-hint').textContent='Drag to rotate · Pinch to zoom'

const sources=`<ul>
  <li><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/" target="_blank" rel="noopener">NASA Planetary Fact Sheet</a> · distances, sizes, days and years</li>
  <li><a href="https://science.nasa.gov/solar-system/planets/" target="_blank" rel="noopener">NASA Solar System Exploration</a> · environments, water and missions</li>
  <li>Planet, Sun and Moon maps by <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, resized and rendered by Orbital. Other major moon maps are from NASA and <a href="https://astrogeology.usgs.gov/" target="_blank" rel="noopener">USGS Astrogeology</a>.</li>
  <li><a href="https://esrs.jsc.nasa.gov/Tools/orbitTutorial.htm" target="_blank" rel="noopener">NASA ISS orbit tutorial</a> and <a href="https://doi.org/10.1088/2041-8205/732/2/l23" target="_blank" rel="noopener">Cassini B-ring moonlet study</a> · supplemental orbit data</li>
  <li><a href="https://ssd.jpl.nasa.gov/sats/discovery.html" target="_blank" rel="noopener">JPL satellite discovery catalog</a> and <a href="https://ssd.jpl.nasa.gov/sats/elem/" target="_blank" rel="noopener">mean orbital elements</a> · moon ownership and orbit measurements</li>
</ul>`
const guide=`<h3>Explore the scene</h3><p>Drag to rotate. Pinch or scroll to zoom. Tap a labeled body or choose a planet below the scene. The trail, label and camera icons control the view.</p>
<h3>Day and year</h3><p>A solar day is the time from one noon to the next. On the giant planets, the day value estimates one spin because they have no solid surface. A year is the time to make one orbit around the Sun.</p>
<h3>Distance and light time</h3><p>One astronomical unit (AU) is about 150 million km, close to the mean Earth–Sun distance. Light moves at 299,792 km/s in a vacuum, so sunlight takes about 8 minutes 19 seconds to reach Earth. Light time is distance divided by light speed, one way.</p>
<h3>Moons and spacecraft</h3><p>Moons are natural satellites. The moon tab catalogs JPL-listed moons by parent planet and shows measured orbital sizes where available. Tap an entry to show that orbit if the data exists. Spacecraft are described separately. You can follow an approximate International Space Station orbit in Earth’s view.</p>
<h3>Simulation scale</h3><p>At 1×, one real second advances about 0.04 simulated Earth days. Initial positions and camera lighting are illustrative. The maps show observed features where imagery is available. The display enlarges bodies and compresses distances. Comparisons use approximate orbital positions, independent of the display scale.</p>
<h3>Sources</h3>${sources}`
function openDialog(title,html) {
  $('#dialog-title').textContent=title
  $('#dialog-content').innerHTML=html
  $('#dialog').showModal()
}
$('#guide').addEventListener('click',()=>openDialog('Field guide',guide))
$('#sources').addEventListener('click',()=>openDialog('Data & sources',sources))
$('#close-dialog').addEventListener('click',()=>$('#dialog').close())
$('#dialog').addEventListener('click',event=>{if(event.target===$('#dialog'))$('#dialog').close()})

render()
playback()
if(matchMedia('(621px <= width <= 810px)').matches)list.scrollLeft=list.children[3].offsetLeft-list.offsetLeft
if('serviceWorker' in navigator && !navigator.userAgent.includes('OrbitalAndroid'))navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Offline cache could not start',error))
