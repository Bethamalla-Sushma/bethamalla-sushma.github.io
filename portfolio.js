const revit = 'Revit(Architectures)'
const skills = [
  ['AutoCAD','2D','2D drafting and documentation','Plans, sections, elevations and site layouts drawn to scale, with layers, blocks, dimensions and clean plot-ready sheets.',['Layers','Blocks','Dimensioning','Plotting']],
  [revit,'BIM','Architectural modelling and visualisation','I model residential spaces in 3D and use exterior views to study the entrances, terraces and roofline.',['Walls','Doors','Windows','3D views']],
  ['SketchUp','3D','3D modelling and visualisation','Massing studies, site context models and presentation views. Still building confidence here, with the core modelling workflow now in place.',['Massing','Site context','Rendering','Export']]
]
const tags = items => '<span class="tags">'+items.map(item => '<span>'+item+'</span>').join('')+'</span>'
document.querySelector('#skills .grid').innerHTML = skills.map(([name,type,role,description,items],i) => {
  const pending = name === 'SketchUp'
  return `<article><div class="row">0${i+1} / ${type}
    <span class="badge ${pending?'pending':''}">${pending?'In progress':'Course completed'}</span></div>
    <h3>${name}</h3><p>${role}</p><p>${description}</p>${tags(items)}
    <progress aria-label="${name} course" max="100" value="${pending?50:100}"></progress>
    <div class="row">Status<span>${pending?'50% complete':'Completed'}</span></div></article>`
}).join('')

const projects = [
  {
    tool:'AutoCAD', type:'2D drafting', title:'Floor Plan',
    summary:'Three residential units share a staircase on a 40 × 54 ft plot measuring 2,160 sq ft.',
    detail:'This traced preview shows room dimensions, window openings and door swings for each unit. The two lower units have mirrored layouts.',
    items:['Floor plan','Dimensions','Three units'], image:'assets/autocad-floor.svg'
  },
  {
    tool:'AutoCAD', type:'Plan and elevation', title:'Floor Plan with Elevation',
    summary:'A furnished three-bedroom floor plan paired with a colour front elevation.',
    detail:'The plan shows the staircase, kitchen, dining area and puja room. The elevation shows the entrance, windows and decorative parapet.',
    items:['Floor plan','Elevation','Dimensions'], image:'assets/autocad-elevation.svg',
    closeup:'assets/floor-detail.svg'
  },
  {
    tool:revit, type:'Residential design', title:'Terrace House',
    summary:'A daylight view of a home with stepped terraces, shaded entrances and a rooftop room. Watch the exterior video for a closer look.',
    detail:'The front view shows how the terraces step back from the street. The video shows the house in its garden setting.',
    items:['3D visual','Video tour'], image:'assets/house-daylight.png?v=2',
    video:'assets/terrace-house.mp4?v=2'
  },
  {
    tool:'SketchUp', type:'Outdoor seating', title:'Garden Pergola',
    summary:'A 2.4 m × 2 m garden pergola with a timber bench and a planter arranged around an open seating area.',
    detail:'The dimensioned plan shows the layout of the 4.8 m² platform. The 3D view shows how four posts support two beams and nine timber slats.',
    items:['Seating plan','3D view','4.8 m²'], image:'assets/garden-pergola.png'
  }
]

const grid = document.querySelector('#projects .grid')
const dialog = document.querySelector('dialog')
dialog.addEventListener('close', () => dialog.querySelector('video')?.pause())
for (const [index, [tool]] of skills.entries()) {
  const heading = document.createElement('h3')
  heading.dataset.tool = tool
  heading.textContent = tool
  heading.style.setProperty('--column', index + 1)
  grid.append(heading)
  projects.filter(project => project.tool === tool).forEach((project, row) => {
    const card = createProjectCard(project)
    card.style.setProperty('--column', index + 1)
    card.style.setProperty('--row', row + 2)
    grid.append(card)
  })
}

function createProjectCard(project) {
  const card = document.createElement('button')
  card.className = 'project'
  card.dataset.tool = project.tool
  if (project.video) card.classList.add('house')
  card.setAttribute('aria-haspopup','dialog')
  const image = `<img class="plan" src="${project.image}" alt="${project.title}">`
  const caption = `<small>${project.tool} · ${project.type}</small>`
  card.innerHTML = `${image}<span class="copy">${caption}<b>${project.title}</b>
    <span class="summary">${project.summary}</span>${tags(project.items)}</span>`
  card.onclick = () => {
    const preview = project.video ? `
      <div class="house-media">
        <h3>3D video tour</h3>
        <video controls playsinline preload="metadata" poster="${project.image}" src="${project.video}" aria-label="Terrace House exterior in daylight"></video>
        <a href="${project.video}" target="_blank" rel="noopener">Open video ↗</a>
        <h3>3D architectural view</h3>
        <a href="${project.image}" target="_blank" rel="noopener">${image}Open full-size view ↗</a>
      </div>` : `<a href="${project.image}" target="_blank" rel="noopener">${image}Open full-size drawing ↗</a>`
    const detail = project.closeup ? `
      <section class="plan-detail">
        <label>Plan zoom <input type="range" min="100" max="300" step="25" value="100"> <output>100%</output></label>
        <div class="plan-scroll" tabindex="0" role="region" aria-label="Floor plan detail">
          <img src="${project.closeup}" alt="Dimensioned three-bedroom floor plan">
        </div>
        <h3>Full plan and elevation</h3>
      </section>` : ''
    dialog.querySelector('article').innerHTML = `${caption}<h2 id="title">${project.title}</h2>${detail}${preview}
      <p>${project.summary}</p><p>${project.detail}</p>${tags(project.items)}`
    const zoom = dialog.querySelector('.plan-detail input')
    if (zoom) zoom.oninput = () => {
      const width = zoom.value + '%'
      dialog.querySelector('.plan-scroll img').style.width = width
      dialog.querySelector('output').value = width
    }
    dialog.showModal()
    dialog.scrollTop = 0
  }
  return card
}

const filters = document.querySelector('.filters')
for (const name of ['All', ...skills.map(skill=>skill[0])]) {
  const button = document.createElement('button')
  button.textContent = name
  button.setAttribute('aria-pressed',name==='All')
  button.onclick = () => {
    for (const option of filters.children) option.setAttribute('aria-pressed',option===button)
    for (const item of grid.children) item.hidden = name!=='All' && item.dataset.tool!==name
  }
  filters.append(button)
}
