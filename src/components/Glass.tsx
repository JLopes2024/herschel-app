import { useLayoutEffect, useRef } from 'react'
import wood from '../assets/laboratorio.webp'
import { perspective } from '../physics/spectrum'
import type { Point } from '../hooks/useDraggable'

// Pequena textura por trás do SVG. A medição não depende da GPU.
function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl',{alpha:true, powerPreference:'low-power',preserveDrawingBuffer:true})
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  function attach(kind:number, src:string) {
    if (!gl || !program) return
    const shader = gl.createShader(kind)
    if (!shader) return
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, `attribute vec2 a; varying vec2 uv;
  void main(){uv=vec2(a.x,-a.y);gl_Position=vec4(a,0.,1.);}`)
  attach(gl.FRAGMENT_SHADER,`precision mediump float;
  varying vec2 uv; uniform vec4 area; uniform sampler2D grain;
  void main(){
    vec2 p=area.xy+area.zw*uv;
    float side=step(-.32+(uv.y+.44)*.59, uv.x);
    vec2 d=vec2(mix(-.024,.032,side),.045-uv.y*.027);
    vec2 t=p+d;
    vec3 base=texture2D(grain,t).rgb;
    if(t.x>.06 && t.x<.94 && t.y>.59 && t.y<.92) base=vec3(.94,.90,.79);
    float light=pow(max(0.,1.-abs(uv.x-.55*uv.y-.21)),22.);
    gl_FragColor=vec4(base*mix(vec3(.88,1.,1.08),vec3(.63,.8,.9),side)+light*.36,1.);
  }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const a=gl.getAttribLocation(program,'a')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  const area=gl.getUniformLocation(program,'area')
  const image=new Image()
  let ready=false
  const draw=()=> { if(ready) gl.drawArrays(gl.TRIANGLES,0,3) }
  image.onload=()=>{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image)
    ready=true
    draw()
  }
  image.src=wood
  return {
    update(x:number,y:number,w:number,h:number){
      gl.uniform4f(area,x/1000,y/1000,w/1000,h/1000)
      draw()
    },
    dispose(){
      image.onload=null
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }
}

export default function Glass({p,scale}:{p:Point;scale:Point}) {
  const canvas=useRef<HTMLCanvasElement>(null)
  const gpu=useRef<ReturnType<typeof renderer>>(undefined)
  const w=100*scale.x*perspective(p.y), h=100*scale.y*perspective(p.y)
  useLayoutEffect(()=>{
    if(canvas.current) gpu.current=renderer(canvas.current)
    return ()=>gpu.current?.dispose()
  },[])
  useLayoutEffect(()=>gpu.current?.update(p.x,p.y,w,h),[p.x,p.y,w,h])
  return <canvas ref={canvas} width="192" height="192" className="glass" aria-hidden="true"
    style={{left:(p.x-w)/10+'%',top:(p.y-h)/10+'%',width:w/5+'%',height:h/5+'%'}}/>
}
