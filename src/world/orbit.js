// An imaginary planet. Noise is sampled in object space, so the storms stay
// attached to the sphere when you turn it. The ring has a real light shadow.
OYW.models.orbit = function orrery(scene, dye) {
  const T = OYWThree,
    root = new T.Group(),
    radius = 2.56
  const noise = `
 float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.zyx+31.317);
 return fract((p.x+p.y)*p.z);
 }
 float noise3(vec3 p){
 vec3 a=floor(p), d=fract(p);
 d=d*d*(3.-2.*d);
 vec4 c=vec4(hash(a),hash(a+vec3(1,0,0)),hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)));
 vec4 e=vec4(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),hash(a+vec3(0,1,1)),hash(a+vec3(1,1,1)));
 vec4 s=mix(c,e,d.z);
 return mix(mix(s.x,s.y,d.x),mix(s.z,s.w,d.x),d.y);
 }
 float fbm(vec3 p){
 return .51*noise3(p)+.26*noise3(p*2.17+2.6)+.133*noise3(p*4.21+1.3)+.066*noise3(p*8.12)+.031*noise3(p*16.35);
 }
 `
  const planetVertex = `
 varying vec3 p,n,eye;
 void main(){
 p=position;
 n=normalize((modelMatrix*vec4(normal,0.)).xyz);
 eye=normalize(vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
  function mesh(g, mat, parent = root) {
    const o = new T.Mesh(g, mat)
    parent.add(o)
    return o
  }
  const palette = [
    [0x162d6f, 0x148fc4, 0x5beace, 0xfcecc9, 0xf6b96b, 0x4fabff],
    [0x451345, 0x99446a, 0xf47f4e, 0xffe5be, 0x94ffed, 0xc9a5ff],
    [0x092c44, 0x007775, 0x72d9a2, 0xfdedaf, 0xfc9144, 0x37e5d6],
    [0x27336e, 0x9253d8, 0xe58dc1, 0xffedd5, 0x79e4f1, 0xb488fe],
    [0x242061, 0x4b5fc6, 0xa5a2ff, 0xd5feff, 0xffb959, 0x7c95ff]
  ].map((a) => a.map((c) => new T.Color(dye(c))))
  const light = new T.Vector3(-0.72, 0.57, 0.376).normalize()
  const U = {
    scheme: { value: palette[0].map((c) => c.clone()) },
    tick: { value: 0 },
    sun: { value: light },
    radius: { value: radius },
    ringNormal: { value: new T.Vector3() }
  }
  const common = `
 varying vec3 p,n,eye;
 uniform float tick, radius;
 uniform vec3 scheme[6], sun, ringNormal;`
  const planet = mesh(
    new T.SphereGeometry(radius, 128, 86),
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: planetVertex,
      fragmentShader:
        common +
        noise +
        `
 void main(){
 vec3 q=normalize(p);vec3 N=normalize(n);
 float light=dot(N,sun);
 float facing=max(.0,dot(N,eye));
 float edge=1.-facing;
 // Tilt and stretch the noise at two different latitudes.
 vec3 globe=q*vec3(4.,8.,4.);
 float sheet=fbm(globe+vec3(1.7,.4,0.));
 float ink=fbm(q*3.21+sheet*.91);
 float flow=q.y+(.19*ink+.126*sheet);
 float clouds=fbm(vec3(q.x*3.3+sheet,flow*39.,q.z*2.5+.61*ink));
 float grain=fbm(vec3(q.x*18.,flow*125.+clouds*6.,q.z*22.));
 float veins=sin(flow*41.-ink*3.4+clouds*2.)*.5+.5;
 float storm=smoothstep(.28,.78,clouds*.49+sheet*.30+veins*.21+grain*.24-.09);
 vec3 albedo=mix(scheme[0],scheme[1],smoothstep(.06,.64,storm));
 albedo=mix(albedo,scheme[2],smoothstep(.53,.92,storm));
 float crest=sin(flow*24.+.85)+.46*sin(flow*61.)+.73*grain;
 float foam=smoothstep(1.01,1.83,crest+1.8*(clouds-.5));
 albedo=mix(albedo,mix(scheme[3],scheme[4],smoothstep(.28,.73,grain)),foam);
 float line=1.-smoothstep(.024,.188,abs(sin(flow*161.+grain*7.+clouds*2.)));
 albedo+=.43*scheme[3]*(line*.34+smoothstep(.63,.86,grain));
 albedo*=.69+.51*grain;
 // Cast the band of the ring across the lit hemisphere.
 float t=-dot(ringNormal,N*radius)/max(.07,dot(ringNormal,sun));
 float rd=length(N*radius+sun*t);
 float shadow=smoothstep(.0,.35,t)*smoothstep(3.,3.3,rd)*(1.-smoothstep(3.87,4.18,rd));
 float terminator=smoothstep(-.38,.41,light);
 float sunshine=pow(max(.0,light),.78);
 vec3 c=albedo*(.036+(.092*terminator+sunshine*1.63)*(1.-.62*shadow));
 c+=scheme[5]*(.003+.032*pow(edge,2.)+.15*terminator*pow(edge,2.8));
 c+=.05*scheme[5]*terminator;
 c+=vec3(.005,.007,.023)*pow(edge,.8);
 c+=mix(scheme[5],scheme[3],max(0.,light))*pow(edge,5.)*(.27+1.82*terminator);
 c+=scheme[3]*.32*pow(max(.0,dot(reflect(-sun,N),eye)),18.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
    })
  )
  const halo = mesh(
    new T.PlaneGeometry(9.05, 9.05),
    new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader: planetVertex,
      fragmentShader:
        common +
        `
 void main(){
 float r=length(p.xy);if(r<radius-.01) discard;
 float d=max(0.,r-radius);float k=clamp(dot(normalize(p.xy),normalize(sun.xy))*.48+.56,.07,1.);
 vec3 c=mix(scheme[5],scheme[2],k*.413)+scheme[3]*pow(k,4.)*exp(-10.*d)*.41;
 float bloom=.54*exp(-16.*d)+.41*exp(-4.*d)+.192*exp(-1.82*d);
 gl_FragColor=vec4(c,bloom*(k*.96+.115)*(1.-smoothstep(3.89,4.49,r)));
 #include <colorspace_fragment>
 }`
    })
  )
  halo.renderOrder = -5
  const belt = new T.Group()
  root.add(belt)
  const ringVertex = `varying vec3 world,pos;
 void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;pos=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`
  const rings = mesh(
    new T.RingGeometry(2.849, 4.72, 355),
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: ringVertex,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      fragmentShader: `varying vec3 world,pos; uniform vec3 sun,scheme[6]; uniform float radius;
 void main(){
 float r=length(pos.xy);
 float u=dot(-world,sun);
 float shadow=mix(1.,smoothstep(radius-.06,radius+.13,length(world+u*sun)),step(0.,u));
 float band=smoothstep(2.9,3.52,r)*(1.-smoothstep(3.99,4.23,r));
 float gap=1.-smoothstep(.053,.068,abs(r-3.68));
 float grove=sin(r*250.)*.077+sin(r*144.)*.12+.046*sin(r*372.);
 float bright=smoothstep(3.41,3.58,r)*(1.-smoothstep(3.58,3.72,r));
 float rings=band*(1.-.97*gap)*(.63+grove)+bright*.32;
 float rim=exp(-86.*abs(r-4.27))+exp(-110.*abs(r-2.99))+exp(-130.*abs(r-4.6));
 float hue=.82*smoothstep(3.131,4.13,r);
 vec3 col=mix(scheme[5],scheme[3],hue);
 col=mix(col,scheme[4],.81*bright);
 col+=scheme[3]*(rim+grove+.15);
 col*=.19+.91*shadow;
 gl_FragColor=vec4(max(vec3(.001),col),(.53+.45*shadow)*min(1.,rings+rim*1.1));
 #include <colorspace_fragment>
 }`
    }),
    belt
  )
  rings.renderOrder = 1
  // Small ice fragments trace the same inclined plane, with real depth occlusion.
  let seed = 738167
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const fragments = [],
    sizes = []
  for (let i = 0; i < 3600; i++) {
    const a = random() * 6.28318,
      r = 2.994 + 1.687 * random()
    fragments.push(Math.cos(a) * r, Math.sin(a) * r, (random() - 0.5) * random() ** 3 * 0.34)
    sizes.push(0.89 + Math.pow(random(), 4) * 2.33)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(fragments, 3))
  geometry.setAttribute('pointSize', new T.Float32BufferAttribute(sizes, 1))
  const dust = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float pointSize;
 varying float bright;
 void main(){bright=pointSize/3.1;gl_PointSize=pointSize;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      fragmentShader: `varying float bright;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.97,.88,bright*(1.-smoothstep(.0,.5,d)));}`
    })
  )
  belt.add(dust)
  dust.renderOrder = 3
  const moonMat = new T.ShaderMaterial({
    uniforms: U,
    vertexShader: planetVertex,
    fragmentShader:
      common +
      noise +
      `
 void main(){
 vec3 q=normalize(p);
 float f=fbm(q*3.74)*.8+noise3(83.*q)*.27;
 vec3 normal=normalize(n);
 float light=dot(sun,normal),edge=1.-max(.0,dot(normal,eye));
 float shade=pow(max(0.,light+(f-.512)*.44),.82);
 vec3 color=mix(scheme[4],scheme[3],smoothstep(.27,.74,f))*(.04+shade*(.46+1.05*f)) +scheme[5]*.056+.24*scheme[2]*pow(edge,5.);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`
  })
  const moon = mesh(new T.SphereGeometry(0.42, 48, 28), moonMat)
  const pearl = mesh(new T.SphereGeometry(0.168, 32, 20), moonMat)
  const star = mesh(
    new T.PlaneGeometry(3.54, 3.54),
    new T.ShaderMaterial({
      uniforms: U,
      vertexShader: planetVertex,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fragmentShader:
        common +
        `
 void main(){
 float d=length(p.xy);
 float shine=1.5*exp(-11.*d)+.42*exp(-3.1*d);
 shine+=.72*exp(-85.*abs(p.y)-2.36*abs(p.x))+.51*exp(-96.*abs(p.x)-6.1*abs(p.y));
 gl_FragColor=vec4(mix(vec3(1.),vec3(.56,.83,1.),smoothstep(0.,.45,d)),shine*(.87+.11*sin(tick*1.87)));
 }`
    })
  )
  star.renderOrder = 5
  function tick(t, state, camera) {
    const phase = state.index || 0,
      style = state.style ?? 0
    const s = ((style % palette.length) + palette.length) % palette.length,
      start = Math.floor(s),
      end = (start + 1) % palette.length
    U.scheme.value.forEach((color, i) => color.copy(palette[start][i]).lerp(palette[end][i], s - start))
    U.tick.value = t
    planet.rotation.set(
      0.198 + 0.052 * Math.sin(t * 0.154),
      0.492 * phase + 0.027 * t,
      0.313 + 0.143 * Math.sin(phase * 1.83),
      'ZXY'
    )
    belt.rotation.set(
      -1.222 + 0.091 * Math.cos(0.71 * phase + t * 0.115),
      0.053,
      0.364 + 0.128 * Math.sin(phase * 0.93),
      'ZXY'
    )
    U.ringNormal.value.set(0, 0, 1).applyQuaternion(belt.quaternion)
    dust.rotation.z = t * 0.029 + phase * 0.179
    moon.position.set(
      2.45 + 0.29 * Math.sin(phase + 0.171 * t),
      -1.817 + 0.26 * Math.sin(phase * 1.83 + 0.244 * t),
      2.57
    )
    moon.rotation.set(0.42, -t * 0.079 + phase * 1.14, phase * 0.87)
    pearl.position.set(
      -2.978 - 0.357 * Math.sin(phase + t * 0.143),
      0.768 + 0.348 * Math.sin(0.91 * phase + 0.153 * t),
      0.663
    )
    halo.quaternion.copy(camera.quaternion)
    star.quaternion.copy(camera.quaternion)
    star.position.set(-2.008, 1.614, 0.024).applyQuaternion(camera.quaternion)
  }
  function dispose() {
    const materials = new Set()
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose()
      if (o.material) materials.add(o.material)
    })
    materials.forEach((m) => m.dispose())
  }
  return { root, tick, dispose }
}
