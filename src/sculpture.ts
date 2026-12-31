import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, Vector2, WebGLRenderer } from 'three'

// A closed trefoil swept with a variable elliptical cross-section.
// Recompute the surface on the GPU so the geometry never needs re-uploading.
const vertex = `
uniform float time;
varying vec3 vNormal;
varying vec3 vPos;
vec3 curve(float u){
  float k=.96+.09*cos(time*.8);
  return vec3(.50*(sin(u)+2.*sin(2.*u)), .50*(cos(u)-2.*cos(2.*u)), -.68*k*sin(3.*u));
}
vec3 skin(float u,float a){
  vec3 p=curve(u);
  vec3 tangent=normalize(curve(u+.002)-curve(u-.002));
  vec3 side=normalize(cross(tangent,vec3(0.,0.,1.)));
  vec3 up=cross(side,tangent);
  float spin=2.*u+.54*sin(time+u*3.);
  float radius=.385+.058*sin(3.*u+time)+.036*cos(2.*u-time*.67)+.018*cos(4.*a+spin);
  return p+radius*(side*cos(a)*1.06+up*sin(a)*(.98+.13*sin(spin)));
}
void main(){
  vec3 p=position;
  vec3 n=normal;
  #ifdef KNOT
    float u=uv.x*6.2831853;
    float a=uv.y*6.2831853;
    p=skin(u,a);
    n=normalize(cross(skin(u,a+.003)-skin(u,a-.003),skin(u+.002,a)-skin(u-.002,a)));
  #endif
  vNormal=normalMatrix*n;
  vPos=(modelViewMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*vec4(vPos,1.);
}`

const fragment = `
uniform float time;
uniform vec2 pointer;
varying vec3 vNormal;
varying vec3 vPos;
float stripe(float x,float width,float blur){
  return 1.-smoothstep(width,width+blur,abs(x));
}
void main(){
  vec3 n=normalize(vNormal);
  if(n.z<0.) n=-n;
  vec3 ray=reflect(normalize(vec3(vPos.xy*.11,-1.)),n);
  float x=ray.x+pointer.x*.19;
  float y=ray.y+.25*ray.x+.23*ray.z+pointer.y*.21+.065*sin(time);
  float h=y+.19*sin(3.*x+ray.z*2.);
  vec3 c=mix(vec3(.13,.17,.26),vec3(.94,.96,1.),smoothstep(-.33,.55,h));
  c=mix(c,vec3(.76,.82,.97),smoothstep(.08,.82,-y));
  c=mix(c,vec3(.03,.045,.10),stripe(h-.14,.075,.095)*.92);
  c=mix(c,vec3(.34,.48,.96),stripe(h+.33,.04,.27)*smoothstep(-.9,.35,x));
  c=mix(c,vec3(.65,.57,.98),stripe(h-.49,.03,.34)*(1.-smoothstep(-.8,.1,x)));
  c=mix(c,vec3(.98,.99,1.),stripe(h+.51,.085,.16));
  c+=.27*stripe(h-.31,.018,.064)+.36*stripe(h+.14,.012,.045);
  c=mix(c,vec3(.095,.13,.24),stripe(x+.72+.15*ray.y,.036,.075)*.78);
  c+=.36*stripe(x-.64-.2*y,.05,.13);
  c=mix(c,vec3(.86,.91,1.),pow(1.-abs(n.z),3.)*.87);
  c*=.78+.22*smoothstep(-10.,-8.,vPos.z);
  gl_FragColor=vec4(c,1.);
}`

export function createSculpture(canvas:HTMLCanvasElement) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!context) return
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const camera=new OrthographicCamera(-2.21,2.21,2.21,-2.21,.01,20)
  camera.position.z=9
  const scene=new Scene()
  const uniforms={time:{value:0},pointer:{value:new Vector2()}}
  const shader={uniforms,vertexShader:vertex,fragmentShader:fragment}
  const knot=new Mesh(new PlaneGeometry(1,1,280,64),new ShaderMaterial({...shader,defines:{KNOT:1}}))
  knot.frustumCulled=false
  scene.add(knot)
  const sphere=new SphereGeometry(1,32,24)
  const silver=new ShaderMaterial(shader)
  const beads=[.122,.072,.17].map(size=>{
    const bead=new Mesh(sphere,silver)
    bead.scale.setScalar(size)
    scene.add(bead)
    return bead
  })
  const resize=new ResizeObserver(()=>{
    const size=Math.min(1100,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.65)))
    if(size && canvas.width!==size) {
      renderer.setSize(size,size,false)
      renderer.render(scene,camera)
    }
  })
  resize.observe(canvas)
  return {
    draw(t:number,x:number,y:number){
      uniforms.time.value=t
      uniforms.pointer.value.set(x,y)
      knot.rotation.set(.15*Math.cos(t*.49)+y*.29,.22*Math.sin(t*.58)+x*.38,.46+t*.115+x*.16)
      knot.position.y=.05*Math.sin(t*.85)
      beads[0].position.set(-1.71,1.28+.16*Math.sin(t),.8)
      beads[1].position.set(1.36,1.65+.11*Math.cos(t*.82),0)
      beads[2].position.set(1.59,-1.29+.15*Math.sin(t+.5),.6)
      renderer.render(scene,camera)
    },
    dispose(){
      resize.disconnect()
      sphere.dispose()
      silver.dispose()
      knot.geometry.dispose()
      knot.material.dispose()
      renderer.dispose()
    },
  }
}
