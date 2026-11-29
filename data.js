const planet = (name, type, color, km, year, rotation, day, diameter, orbit, phase, description, facts, moons = []) =>
  ({name, type, color, km, year, rotation, day, diameter, orbit, phase, description, facts, moons})

export const planets = [
  planet('Mercury','Rocky planet','#b4a69b',57.9,87.97,58.65,'176 Earth days',4879,2.2,2.9,
    'The smallest planet and the closest to the Sun. Its cratered surface swings between extreme heat and cold.',
    ['Cratered rock, cliffs and broad volcanic plains.','Nearly airless, with a thin exosphere containing oxygen, sodium, hydrogen, helium and potassium.','Effectively zero at the surface.','No wind or rain. Temperatures swing from about −180°C to 430°C.','Water ice survives in some permanently shadowed polar craters.','Radiation and temperature extremes make the surface hostile. No life or plants are known.']),
  planet('Venus','Rocky planet','#e8b879',108.2,224.70,-243.02,'117 Earth days',12104,3.45,4.9,
    'A rocky world wrapped in thick clouds. Its runaway greenhouse effect makes it the hottest planet.',
    ['Volcanic plains, mountains and thousands of volcanoes.','Mostly carbon dioxide, with nitrogen and sulfuric acid clouds.','About 92 bar at the surface, about 92 times Earth’s sea-level pressure.','Cloud tops race around the planet. The surface stays near 465°C.','A little water vapor. No liquid water is known on the surface today.','Surface heat and pressure are extreme. No life or plants have been confirmed.']),
  planet('Earth','Rocky planet','#76bfed',149.6,365.256,0.99727,'24 hours',12742,4.85,2.6,
    'Our ocean-covered home. Earth is the only world where life has been confirmed.',
    ['Oceans, continents, mountains and moving tectonic plates.','About 78% nitrogen and 21% oxygen, with argon, carbon dioxide and other gases.','About 1.013 bar at sea level.','Water drives rain, clouds, snow and storms.','Liquid oceans cover about 71% of the surface. Water also exists as ice and vapor.','Water, air and suitable temperatures support habitats with microbes, plants and animals.'],
    [['Moon',384400,27.322,'Its cratered surface preserves ancient impacts. Water ice exists near its poles.']]),
  planet('Mars','Rocky planet','#dc8e6a',228,686.98,1.02596,'24.7 hours',6779,6.35,-0.8,
    'A cold, dusty desert with giant volcanoes, deep canyons and signs of ancient rivers.',
    ['Iron-rich dust, Olympus Mons and the Valles Marineris canyon system.','Mostly carbon dioxide, with nitrogen and argon.','About 0.006 bar on average, less than 1% of Earth’s sea-level pressure.','Cold, with dust storms that sometimes cover the whole planet.','Polar and underground ice. Ancient rivers and lakes left evidence in the rocks.','The surface is cold, dry and exposed to radiation. No life or plants have been confirmed.'],
    [['Phobos',9376,0.319,'The larger and closer of Mars’s two small moons.'],['Deimos',23463,1.263,'The smaller moon, orbiting farther from Mars.']]),
  planet('Jupiter','Gas giant','#e9b484',778.5,4332.59,0.41354,'9.9 hours',139820,9.8,0.18,
    'The largest planet in our solar system. Its striped clouds swirl around the Great Red Spot, a storm wider than Earth.',
    ['Cloud bands cover a deep fluid interior with no solid surface to stand on.','Mostly hydrogen and helium, with traces of methane, ammonia and water.','There is no solid surface. Pressure rises rapidly below the cloud tops.','Powerful jet streams, lightning and long-lived storms, including the Great Red Spot.','Water exists in the atmosphere. Some moons may hide oceans beneath ice.','The planet is harsh and has no known life or plants. Europa’s ocean is a candidate habitat for microbial life.'],
    [['Io',421800,1.769,'Tidal heating powers hundreds of volcanoes.'],['Europa',671100,3.551,'Strong evidence points to a salty ocean beneath its ice.'],['Ganymede',1070400,7.155,'The largest moon in the solar system, with its own magnetic field.'],['Callisto',1882700,16.689,'An ancient, heavily cratered moon that may contain an ocean.']]),
  planet('Saturn','Gas giant','#ead2a0',1432,10759.22,0.444,'About 10.7 hours',116460,13.8,2.1,
    'An immense gas giant surrounded by bright rings made mostly of water ice.',
    ['Cloud layers and a deep fluid interior with no solid surface.','Mostly hydrogen and helium, with small amounts of methane and other gases.','There is no solid surface. Pressure increases as you descend.','Fast winds, huge storms and a hexagon-shaped jet stream near the north pole.','Water ice dominates the rings. Enceladus sprays water from a hidden ocean.','No life or plants are known. Enceladus and Titan offer distinct environments to study for potential habitability.'],
    [['Mimas',185539,0.942,'A giant impact crater dominates this icy moon.'],['Enceladus',238042,1.37,'Jets vent salty water and ice from its subsurface ocean.'],['Tethys',294672,1.888,'An icy moon with a massive crater and long canyon.'],['Dione',377415,2.737,'Bright ice cliffs cut across its old surface.'],['Rhea',527068,4.518,'A heavily cratered moon made mostly of ice.'],['Titan',1221865,15.945,'Its thick nitrogen air surrounds lakes of liquid methane and ethane.'],['Iapetus',3560854,79.322,'This two-toned moon has a ridge along much of its equator.']]),
  planet('Uranus','Ice giant','#9ce6e8',2867,30688.5,-0.71833,'17.2 hours',50724,18.5,3.6,
    'A pale blue-green ice giant that rolls around the Sun tipped almost on its side.',
    ['A deep fluid interior under clouds, with no solid surface.','Mostly hydrogen and helium. Methane helps give the planet its color.','There is no solid surface. Pressure grows with depth.','Very cold cloud tops, fast winds and seasons that last decades.','Water is thought to be mixed with ammonia and methane deep inside.','Its extreme cold and pressure offer no known habitats for life or plants.'],
    [['Miranda',129900,1.413,'Its surface is a patchwork of ridges, cliffs and grooves.'],['Ariel',190900,2.52,'A bright icy moon marked by canyons.'],['Umbriel',266000,4.144,'Dark terrain and many craters cover this moon.'],['Titania',436300,8.706,'The largest Uranian moon, with long valleys.'],['Oberon',583500,13.463,'An outer major moon with old, cratered terrain.']]),
  planet('Neptune','Ice giant','#7aa3ec',4515,60182,0.67125,'16.1 hours',49244,23.1,5.5,
    'The farthest planet from the Sun. Its cold clouds race in the fastest winds measured on a planet.',
    ['Clouds sit above a deep fluid interior. There is no solid surface.','Mostly hydrogen and helium, with methane that absorbs red light.','There is no solid surface. Pressure increases deep in the atmosphere.','Winds can exceed 1,900 km/h. Dark storms appear and fade.','A hot, dense mixture rich in water and other compounds is thought to lie deep inside.','Cold clouds and crushing pressures are hostile. No life or plants are known.'],
    [['Proteus',117647,1.122,'A dark, irregularly shaped inner moon.'],['Triton',354759,-5.877,'Neptune’s largest moon orbits backward and has nitrogen geysers.'],['Nereid',5513818,360.136,'Its elongated orbit carries it far from Neptune.']])
]
export const sun = {name:'Sun',type:'Star',color:'#f7b459',diameter:1392700,orbit:0,phase:0,rotation:25.4,moons:[]}
export const factLabels = ['Terrain','Atmosphere & gases','Atmospheric pressure','Weather','Water','Habitat, life & plants']
export const C = 299792.458
export const AU = 149597870.7
export const number = value => new Intl.NumberFormat('en-US', {maximumFractionDigits:2}).format(value)
export function lightTime(km) {
  const seconds = Math.round(km / C)
  if (seconds < 60) return (km / C).toLocaleString('en-US',{maximumFractionDigits:2})+' sec'
  const remainder = seconds % 60
  const minutes = Math.floor(seconds / 60)
  return minutes >= 60 ? Math.floor(minutes / 60)+' hr '+minutes%60+' min' : minutes+' min '+remainder+' sec'
}
