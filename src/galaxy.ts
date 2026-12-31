import { AdditiveBlending, BufferAttribute, BufferGeometry, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer } from 'three'

export function galaxy(canvas:HTMLCanvasElement, flight:{speed:number}, paused:()=>boolean) {
  const gl=canvas.getContext('webgl2',{alpha:true})
  if(!gl) return
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true})
  const scene=new Scene()
  const camera=new PerspectiveCamera(65,1,.1,110)
  const positions=new Float32Array(3*6200)
  const sizes=new Float32Array(6200)
  for(let i=0;i<sizes.length;i++){
    positions[i*3]=(Math.random()-.5)*170
    positions[i*3+1]=(Math.random()-.5)*130
    positions[i*3+2]=Math.random()*96
    sizes[i]=Math.random()**4
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(positions,3))
  geometry.setAttribute('seed',new BufferAttribute(sizes,1))
  const uniforms={travel:{value:0},clock:{value:0},pixel:{value:1},speed:{value:0}}
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms,
    vertexShader:`
      uniform float travel,clock,pixel,speed;
      attribute float seed;
      varying float light;
      varying vec2 dir;
      void main(){
        vec3 p=position;
        p.z=-mod(position.z-travel,96.)-1.;
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_Position=clip;
        dir=normalize(clip.xy+vec2(.0001));
        light=(.71+.29*sin(clock*(.4+seed)+position.x))*(.45+seed)*smoothstep(1.,8.,-p.z)*(1.-smoothstep(76.,96.,-p.z));
        gl_PointSize=pixel*min(12.,(1.4+seed*5.)*50./-p.z)*(1.+speed*2.2);
      }`,
    fragmentShader:`
      varying float light;
      uniform float speed;
      varying vec2 dir;
      void main(){
        vec2 q=gl_PointCoord-.5;
        vec2 d=vec2(dir.x,-dir.y);
        float r=length(q+vec2(-d.y,d.x)*dot(q,vec2(-d.y,d.x))*speed*4.);
        float alpha=exp(-85.*r*r)+.13*exp(-15.*r*r);
        gl_FragColor=vec4(.79,.87,1.,light*alpha);
      }`
  })
  const stars=new Points(geometry,material)
  stars.frustumCulled=false
  scene.add(stars)
  let x=0,y=0,id=0,last=0
  function pointer(e:PointerEvent){
    x=(e.clientX/innerWidth-.5)*4
    y=(.5-e.clientY/innerHeight)*3
  }
  function fit(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(!w||!h) return
    uniforms.pixel.value=Math.min(devicePixelRatio,1.4,1600/w)
    renderer.setPixelRatio(uniforms.pixel.value)
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  fit()
  const resize=new ResizeObserver(fit)
  resize.observe(canvas)
  function draw(now:number){
    id=requestAnimationFrame(draw)
    if(paused()){last=now;return}
    if(now-last<15) return
    const dt=Math.min(.065,(now-last)/1000)
    last=now
    camera.position.x+=(x-camera.position.x)*.055
    camera.position.y+=(y-camera.position.y)*.055
    camera.fov=65-flight.speed*21
    camera.updateProjectionMatrix()
    uniforms.travel.value+=dt*(3.1+flight.speed*44)
    uniforms.speed.value=flight.speed
    uniforms.clock.value+=dt
    stars.rotation.z+=dt*.018
    renderer.render(scene,camera)
  }
  window.addEventListener('pointermove',pointer,{passive:true})
  id=requestAnimationFrame(draw)
  return ()=>{
    cancelAnimationFrame(id)
    window.removeEventListener('pointermove',pointer)
    resize.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
