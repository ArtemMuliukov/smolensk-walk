// Mass Field after the 2024 renovation. The three stage bays follow the
// published elevation, with the opening facing the plaza and the grotto behind.
export function massovo(T, scene, data, tex, obstacles, kit, level) {
  const { PI, sin, cos, hypot } = Math
  const { part, box, pole, beam } = kit
  const bronze = 0xc3ac78, cream = 0xe9d7af, iron = 0x303638
  const timber = 0x885738, brick = 0xb67850, dark = 0x39362f
  const lampGlow = new T.MeshStandardMaterial({ color: 0xffe6b5, emissive: 0xffb95a })
  const glassGlow = new T.MeshStandardMaterial({
    color: 0x56605b, roughness: .28, emissive: 0xb77530, emissiveIntensity: 0
  })
  const cube = new T.BoxGeometry()
  const beamShape = new T.CylinderGeometry(.5, .5, 1, 8)
  const materials = new Map()
  function material(color) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .76 }))
    return materials.get(color)
  }
  const roots=[]
  function building(x, z, angle) {
    const root = new T.Group()
    const rods = new Map(), blocks = new Map()
    root.position.set(x, level(x, z), z)
    root.rotation.y = angle
    root.userData.absoluteHeight = true
    roots.push(root)
    scene.add(root)
    function mesh(geometry, surface) {
      const m = new T.Mesh(geometry, typeof surface === 'number' ? material(surface) : surface)
      m.userData.absoluteHeight = true
      m.castShadow = true
      m.receiveShadow = true
      root.add(m)
      return m
    }
    return {
      mesh,
      block(u, y, v, w, h, d, surface) {
        const m = new T.Object3D()
        m.position.set(u, y, v)
        m.scale.set(w, h, d)
        if (!blocks.has(surface)) blocks.set(surface, [])
        blocks.get(surface).push(m)
        return m
      },
      rod(a, b, d, surface) {
        const start = new T.Vector3(...a), end = new T.Vector3(...b)
        const axis = end.clone().sub(start)
        const m = new T.Object3D()
        m.position.copy(start).addScaledVector(axis, .5)
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize())
        m.scale.set(d, axis.length(), d)
        m.updateMatrix()
        if (!rods.has(surface)) rods.set(surface, [])
        rods.get(surface).push(m.matrix)
      },
      finish() {
        for (const [surface, items] of blocks) {
          const batch = new T.InstancedMesh(cube, typeof surface === 'number' ? material(surface) : surface, items.length)
          items.forEach((item, i) => { item.updateMatrix(); batch.setMatrixAt(i, item.matrix) })
          batch.userData.absoluteHeight = true
          batch.castShadow = true
          batch.receiveShadow = true
          root.add(batch)
        }
        for (const [surface, matrices] of rods) {
          const batch = new T.InstancedMesh(beamShape, material(surface), matrices.length)
          matrices.forEach((matrix, i) => batch.setMatrixAt(i, matrix))
          batch.userData.absoluteHeight = true
          batch.castShadow = true
          batch.receiveShadow = true
          root.add(batch)
        }
      },
      barrier(u, v, r) {
        obstacles.push([x + u * cos(angle) + v * sin(angle), z - u * sin(angle) + v * cos(angle), r])
      }
    }
  }

  const stage = building(-762, -384, -PI / 2)
  const { block, rod } = stage
  block(0, .34, -.32, 19.8, .68, 12.6, brick)
  block(0, .725, -.35, 19.85, .09, 12.55, timber)
  for (let i = 0; i < 4; i++) {
    block(0, .09 + .165 * i, 7.61 - .46 * i, 18.9 - .48 * i, .18, .49, brick)
    block(0, .177 + .165 * i, 7.61 - .46 * i, 18.98 - .48 * i, .043, .51, 0xc9956a)
  }
  block(0, 2.98, -6.26, 19.8, 4.52, .33, cream)
  block(0, 3.08, -6.05, 11.25, 4.68, .10, 0x9b8160)
  for (const s of [-1, 1]) {
    block(s * 9.73, 2.71, -.28, .36, 3.96, 11.9, cream)
    block(s * 8.04, 2.71, .10, 3.12, 3.96, 8.85, cream)
    block(s * 8.05, 2.01, 4.59, 1.11, 2.52, .08, 0x83684c)
    block(s * 8.05, 2, 4.65, 1.02, 2.39, .07, 0xa1845b)
    block(s * 8.40, 1.93, 4.71, .075, .075, .06, bronze)
    for (const u of [6.16, 9.5]) {
      const column = s * u
      block(column, 2.77, 5.57, .25, 4, .28, cream)
      block(column, .93, 5.57, .44, .31, .45, 0xc8ae85)
      block(column, 4.7, 5.57, .43, .23, .42, bronze)
    }
    for (const y of [1.01, 1.79]) block(s * 7.83, y, 5.6, 3.34, .095, .14, cream)
    rod([s * 6.2, 1.01, 5.67], [s * 9.47, 1.79, 5.67], .078, bronze)
    rod([s * 6.2, 1.79, 5.67], [s * 9.47, 1.01, 5.67], .078, bronze)
    block(s * 6.06, 1.52, 4.95, .6, 1.48, .54, dark)
    block(s * 6.06, 1.52, 5.24, .52, 1.36, .053, iron)
    for (const u of [s * 8.35, s * 9.25]) {
      for (let v = -5.7; v <= 5.7; v += 1.4) stage.barrier(u, v, .77)
    }
  }
  for (let u = -7; u <= 7; u += 1.4) stage.barrier(u, -6.08, .73)
  for (let u = -8.7; u <= 8.7; u += 1.05) stage.barrier(u, 6.85, .56)
  for (const u of [-.31, .31]) rod([u, .77, 1.64], [0, .86, 1.84], .036, iron)
  rod([0, .82, 1.84], [0, 2.13, 1.84], .047, iron)
  rod([0, 2.09, 1.84], [-.27, 2.18, 1.75], .071, dark)

  function canopy(center, radius, spring, rise, opening, back, front) {
    const segments = 28, verts = [], skin = [], fascia = [], rear = []
    const arc = (u, lift = 0) => spring + rise * Math.sqrt(Math.max(0, 1 - u * u)) + lift
    for (let i = 0; i <= segments; i++) {
      const angle = PI * i / segments
      const u = -cos(angle)
      const x = center + radius * u, y = arc(u)
      verts.push(x, y, back, x, y, front, x, y - opening, front, x, 5.13, back)
      if (i < segments) {
        const a = i * 4, b = a + 4
        skin.push(a, b, a + 1, a + 1, b, b + 1)
        fascia.push(a + 1, b + 2, b + 1, a + 1, a + 2, b + 2)
        rear.push(a, a + 3, b, b, a + 3, b + 3)
        const next = -cos(PI * (i + 1) / segments)
        for (const lift of [.035, .035 - opening]) {
          rod([x, y + lift, front + .05],
            [center + radius * next, arc(next, lift), front + .05], .16, bronze)
        }
      }
      if (i % 3 === 0) {
        rod([x, y + .02, back], [x, y + .02, front], .038, 0x617f6d)
        rod([x, y - opening, front + .045], [x, y, front + .045], .073, bronze)
      }
    }
    for (const [indices, color] of [[skin, 0x527963], [fascia, 0x406452], [rear, 0x5b6855]]) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
      geometry.setIndex(indices)
      geometry.computeVertexNormals()
      material(color).side = T.DoubleSide
      stage.mesh(geometry, color)
    }
    for (let i = 0; i < 22; i++) {
      const start = -.96 + i * 1.92 / 22, end = start + 1.92 / 22
      rod([center + start * radius, arc(start, -.5 * opening), front + .055],
        [center + end * radius, arc(end, -.5 * opening), front + .055], .065, bronze)
    }
  }
  canopy(0, 6.03, 5.52, 2.65, .92, -6.6, 6.14)
  for (const s of [-1, 1]) canopy(s * 8.04, 2.13, 4.97, 2.37, .82, -6.6, 6.08)
  block(0, 5.02, -6.53, 12.1, .32, .33, bronze)
  for (const s of [-1, 1]) {
    let a = [0, 7.43, 6.28]
    for (let i = 1; i <= 14; i++) {
      const t = i / 14
      const b = [s * (.77 * sin(t * PI * .8) + .16 * t), 7.43 + 1.85 * t, 6.28]
      rod(a, b, .11, bronze)
      a = b
    }
  }
  rod([-.87, 9.04, 6.28], [.87, 9.04, 6.28], .12, bronze)
  for (const u of [-.41, -.2, 0, .2, .41]) {
    rod([u * .35, 7.72, 6.28], [u, 9.04, 6.28], .036, bronze)
  }
  for (const u of [-4.3, -2.15, 0, 2.15, 4.3]) block(u, 6.19, 4.7, .33, .18, .28, lampGlow)
  // Painted metal frames, wooden floor and concert furnishings.
  for (const u of [-9.55, -6.17, 6.17, 9.55]) {
    block(u, 2.77, 5.79, .13, 3.66, .16, 0x9d8b63)
    for (const y of [1.01, 4.52]) block(u, y, 5.83, .55, .12, .31, bronze)
  }
  for (const s of [-1, 1]) {
    const u = s * 8.05
    for (const x of [u - .61, u + .61]) block(x, 2.04, 4.74, .11, 2.61, .09, 0xa6906a)
    block(u, 3.36, 4.74, 1.32, .12, .11, 0xa6906a)
    block(u, 1.94, 4.75, .83, 2.12, .025, 0xa88e6c)
    for (const y of [1.31, 2.49]) block(u, y, 4.779, .72, .07, .035, 0x826b50)
    for (let j = 0; j < 5; j++) block(s * 9.94, 2.62, -4.65+j*2.15, .09, 3.45, .075, 0xb69b77)
    block(s*9.97, 1.03, -.35, .08, .39, 11.6, 0xb67850)
    block(s*9.97, 4.38, -.35, .08, .17, 11.6, bronze)
    // Side and rear service doors, visible when walking around the bandstand.
    block(s * 9.98, 1.98, -3.4, .11, 2.48, 1.12, 0x826b50)
    block(s * 10.05, 2.04, -3.4, .04, 2.23, .89, 0xa08360)
    block(s * 10.085, 1.97, -3.02, .055, .065, .065, bronze)
  }
  for (let i = 0; i < 28; i++) block(0, .777, -5.95 + i*.422, 12.02, .012, .016, 0x724b34)
  for (let i = 0; i < 7; i++) {
    const v=-5.7+i*1.72
    for (let j = 0; j < 20; j++) {
      const a = PI*j/20, b = PI*(j+1)/20
      rod([-6.03*cos(a),5.52+2.65*sin(a)-.11,v],[-6.03*cos(b),5.52+2.65*sin(b)-.11,v],.1,0x617f6d)
    }
  }
  // The documented holiday lighting follows the scalloped bandstand roof.
  for (const [center,radius,spring,rise] of [[0,6.03,5.52,2.65],[-8.04,2.13,4.97,2.37],[8.04,2.13,4.97,2.37]]) {
    for (let i=0;i<32;i++) {
      const a=PI*(i+.5)/32
      block(center-radius*cos(a),spring+rise*sin(a)-.13,6.25,.075,.09,.075,lampGlow)
    }
  }
  // A grand piano is part of the published scene design.
  const pianoShape = new T.Shape()
  pianoShape.moveTo(-.77,0); pianoShape.lineTo(.77,0); pianoShape.lineTo(.77,1.08)
  pianoShape.bezierCurveTo(.77,1.75,.39,2.05,-.13,2.05)
  pianoShape.bezierCurveTo(-.66,2.05,-.77,1.63,-.77,1.08)
  pianoShape.closePath()
  const pianoLid=stage.mesh(new T.ExtrudeGeometry(pianoShape,{depth:.23,bevelEnabled:false,curveSegments:12}),0x252527)
  pianoLid.rotation.x=-PI/2
  pianoLid.position.set(-2.87,1.43,2.45)
  for (const [u,v] of [[-.61,-.12],[.61,-.12],[0,-1.7]]) block(-2.87+u,1.11,2.45+v,.12,.67,.12,0x29292b)
  block(-2.87,1.39,2.56,1.49,.17,.37,0x262527)
  block(-2.87,1.49,2.7,1.38,.026,.22,0xe9e4d7)
  for (let i=0;i<19;i++) block(-3.53+i*.073,1.508,2.66,.018,.028,.13,0x262527)
  block(-2.87,1.24,2.99,.92,.16,.42,0x29292b)
  for (const u of [-.35,.35]) for (const v of [-.13,.13]) block(-2.87+u,.99,2.99+v,.075,.47,.075,0x262527)
  stage.finish()

  // The park kiosk uses the small red-roofed footprint visible on the overview.
  const kiosk = building(-810, -379, PI / 2)
  kiosk.block(0, .16, 0, 11.4, .32, 7.35, 0xa69783)
  kiosk.block(0, 1.65, -3.27, 11.1, 3.02, .38, 0xb6a18a)
  for (const s of [-1, 1]) {
    kiosk.block(s * 5.37, 1.65, 0, .38, 3.02, 6.63, 0xb6a18a)
    kiosk.block(0, 3.34, s * 1.94, 11.85, .17, 4.2, 0x6a3434).rotation.x = s * .29
    for (let u = -5.5; u < 5.6; u += .55) {
      kiosk.rod([u, 3.93, 0], [u, 2.78, s * 3.97], .04, 0x512d31)
    }
  }
  kiosk.block(0, 3.94, 0, 11.91, .13, .15, 0x643433)
  kiosk.block(0, .75, 3.39, 11.12, 1.03, .32, timber)
  kiosk.block(0, 2.22, 3.39, 10.96, 1.88, .16, glassGlow)
  for (let u = -5.4; u <= 5.4; u += 1.35) kiosk.block(u, 1.91, 3.48, .095, 2.49, .11, timber)
  kiosk.block(0, 1.38, 3.53, 11.23, .11, .33, cream)
  kiosk.block(0, 2.95, 3.65, 11.45, .13, 1.19, 0x713638)
  kiosk.block(0, .18, 4.25, 9.4, .19, 1.1, 0xa89275)
  for (let u = -4.7; u <= 4.8; u += 1.35) {
    for (const v of [-2.7, 0, 2.7]) kiosk.barrier(u, v, .82)
  }
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 96
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#533427'
    ctx.fillRect(0, 0, 512, 96)
    ctx.strokeStyle = '#c9ae78'
    ctx.lineWidth = 3
    ctx.strokeRect(6, 6, 500, 84)
    ctx.fillStyle = '#eee1c1'
    ctx.font = 'bold 53px Georgia'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('КАФЕ', 256, 51)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const sign = kiosk.mesh(new T.PlaneGeometry(3.2, .6), new T.MeshStandardMaterial({ map }))
    sign.position.set(0, 2.48, 3.72)
  }
  // Shallow cornices, timber panels and visible service counter.
  for (const s of [-1,1]) {
    kiosk.block(s*5.61,1.74,0,.12,2.72,6.55,0xd2b99a)
    kiosk.block(s*5.68,1.67,-.38,.07,1.64,2.28,glassGlow)
    for (const v of [-1.53,-.38,.77]) kiosk.block(s*5.74,1.67,v,.105,1.83,.08,timber)
    for (const y of [.80,2.53]) kiosk.block(s*5.74,y,-.38,.12,.12,2.44,timber)
    kiosk.block(s*5.63,.43,0,.10,.53,6.72,0x7d563f)
    for (let j=0;j<10;j++) kiosk.block(s*5.71,.75,-2.97+j*.66,.035,.92,.025,0x513f33)
    const gable=new T.BufferGeometry()
    const u=s*5.62
    gable.setAttribute('position',new T.Float32BufferAttribute([u,2.86,-3.78,u,3.94,0,u,2.86,3.78],3))
    gable.computeVertexNormals()
    material(0xb6a18a).side=T.DoubleSide
    kiosk.mesh(gable,0xb6a18a)
  }
  for (let i=0;i<33;i++) kiosk.block(-5.3+i*.33,.79,3.58,.024,1.06,.04,0x6a4834)
  for (let i=0;i<8;i++) {
    const u=-4.73+i*1.35
    kiosk.block(u,2.05,3.61,1.12,.13,.06,0x9a7954)
    kiosk.block(u,2.79,3.61,1.12,.21,.045,0x594a38)
    for(let j=0;j<4;j++) {
      const x=u-.38+j*.25
      kiosk.block(x,1.84,3.635,.13,.21,.055,[0xd2bd98,0xb57a4a,0xe7d2ac,0x90885d][(i+j)%4])
    }
  }
  kiosk.block(0,1.38,3.75,11.27,.14,.56,0xc3a377)
  kiosk.block(0,3.12,3.56,11.6,.18,.26,0x6f4033)
  for (const u of [-4.7,4.7]) {
    kiosk.block(u,2.47,3.66,.23,.26,.15,lampGlow)
    kiosk.block(u,2.67,3.66,.29,.12,.22,iron)
  }
  kiosk.block(0,.35,-3.53,11.1,.42,.12,0x7c5c46)
  kiosk.block(2.8,1.55,-3.53,1.1,2.36,.1,0x976f4d)
  kiosk.block(3.21,1.59,-3.6,.07,.07,.08,bronze)
  for (const u of [-3.6,-1.4]) {
    kiosk.block(u,1.97,-3.53,1.55,1.11,.1,glassGlow)
    kiosk.block(u,1.97,-3.61,.062,1.11,.04,timber)
    kiosk.block(u,1.37,-3.61,1.72,.10,.19,timber)
  }
  kiosk.finish()
  // Terrace paving and the two shaded tables on the existing forecourt.
  for (let i=0;i<17;i++) {
    box(-805.55+i*.35,.035,-379,.334,.05,10.05, i%3?0xb5a089:0xaa957f)
  }
  for (const z of [-384.06,-373.94]) box(-802.75,.073,z,6.12,.14,.12,0x928571)
  for (const z of [-382, -376]) {
    pole(-802.1, .4, z, .13, .8, .13, iron)
    pole(-802.1, .81, z, 1.06, .105, 1.06, timber)
    pole(-802.1, 1.64, z, .07, 1.66, .07, iron)
    part('cone', -802.1, 2.49, z, 2.85, .62, 2.85, 0xe4c49b)
    for (const dx of [-.89, .89]) {
      pole(-802.1 + dx, .25, z, .43, .48, .43, iron)
      pole(-802.1 + dx, .49, z, .49, .076, .49, timber)
      for (const v of [-.18,.18]) beam([-802.1+dx*1.22,.47,z+v],[-802.1+dx*1.31,.91,z+v],.047,iron)
      for (const y of [.70,.87]) box(-802.1+dx*1.30,y,z,.065,.09,.43,timber)
      obstacles.push([-802.1 + dx, z, .29])
    }
    obstacles.push([-802.1, z, .54])
  }

  function bench(x, z, angle) {
    const p = (u, y, v) => [x + u * cos(angle) - v * sin(angle), y, z + u * sin(angle) + v * cos(angle)]
    for (const u of [-.84, .84]) {
      for (const v of [-.23, .23]) box(...p(u, .23, v), .115, .46, .10, iron, angle)
      beam(p(u, .31, .24), p(u, .99, .32), .085, iron)
      beam(p(u, .68, -.23), p(u, .72, .29), .075, iron)
      obstacles.push([p(u, 0, 0)[0], p(u, 0, 0)[2], .33])
    }
    for (let i = 0; i < 4; i++) {
      box(...p(0, .47, -.225 + .15 * i), 2.15, .076, .133, timber, angle)
      box(...p(0, .64 + .106 * i, .315), 2.15, .093, .074, timber, angle)
    }
    obstacles.push([x, z, .38])
  }
  for (const [x, z, angle] of [[-793, -393, PI], [-787, -393, PI], [-798, -354, 0], [-791, -354, 0]]) {
    if (!(data.benches || []).some(([u, v]) => hypot(x - u, z - v) < 2)) bench(x, z, angle)
  }
  for (const [x, z] of [[-790, -393], [-795, -354], [-805, -387]]) {
    pole(x, .35, z, .45, .70, .45, iron)
    pole(x, .71, z, .48, .06, .48, 0x817366)
    pole(x, .75, z, .29, .029, .29, 0x211e1a)
    obstacles.push([x, z, .24])
  }
  for (const [x, z] of [[-777, -393], [-777, -375], [-808, -392], [-807, -370]]) {
    pole(x, .29, z, .82, .59, .82, 0x9a6d4a)
    pole(x, .57, z, .89, .1, .89, 0xb38254)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, r = .37 * Math.sqrt(i / 13)
      part('ball', x + r * cos(a), .62, z + r * sin(a), .32, .26, .32, 0x4e6438)
      part('ball', x + r * cos(a), .78 + .072 * sin(i * 3), z + r * sin(a),
        .12, .09, .12, i % 3 === 0 ? 0xf1d36f : i % 3 === 1 ? 0xd35467 : 0xede2bf)
    }
    obstacles.push([x, z, .47])
  }
  // Wide stone bowls and square pedestals seen at the edge of the field.
  for (const [x, z] of [[-797, -393], [-782, -393]]) {
    box(x, .12, z, 1.16, .24, 1.16, 0xb6aea0)
    box(x, .32, z, .83, .20, .83, 0xcfc4b4)
    pole(x, .49, z, .49, .19, .49, 0xc9bead)
    part('taper', x, .72, z, 1.32, .40, 1.32, 0xd9cfbf, 0, PI)
    part('disc', x, .91, z, 1.35, .11, 1.35, 0xe2d8ca)
    part('disc', x, .973, z, 1.17, .018, 1.17, 0xa69b8c)
    obstacles.push([x, z, .7])
  }

  for (const z of [-395.4, -350.4]) {
    const xs = [-816, -800, -784]
    for (const x of xs) {
      if ((data.lamps || []).some(([u, v]) => hypot(x - u, z - v) < 1.1)) continue
      pole(x, 2.43, z, .14, 4.86, .14, iron)
      pole(x, .34, z, .30, .68, .30, iron)
      part('taper', x, 4.76, z, .39, .42, .39, cream, 0, PI, 0, lampGlow)
      part('cone', x, 5.04, z, .46, .24, .46, iron)
      obstacles.push([x, z, .17])
    }
    for (let j = 0; j < xs.length - 1; j++) {
      const at = t => [xs[j] + 16 * t, 4.85 - 4.2 * t * (1 - t), z]
      for (let i = 0; i < 28; i++) {
        const p = at(i / 28)
        beam(p, at((i + 1) / 28), .021, iron)
        part('ball', p[0], p[1] - .095, p[2], .11, .15, .11, cream, 0, 0, 0, lampGlow)
      }
    }
  }
  return (time, dusk, x, z) => {
    for(const root of roots)root.visible=hypot(x-root.position.x,z-root.position.z)<245
    lampGlow.emissiveIntensity = dusk ? 2.2 : .08
    glassGlow.emissiveIntensity = dusk ? .42 : 0
  }
}
