import { memo, useMemo, useRef, useState, type PointerEvent } from 'react'
import ThermometerView from './Thermometer'
import { targetTemperature } from '../physics/temperature'
import { useThermalSimulation } from '../hooks/useThermalSimulation'
import OpticsView from './Optics'
import { useSceneScale } from '../hooks/useSceneScale'
import { projectLight } from '../physics/spectrum'
import PrismView from './Prism'
import { experiment } from '../config/experiment'
import Window from './Window'
import GlassView from './Glass'
import DustView from './Dust'
import { useSound } from '../hooks/useSound'

const Prism = memo(PrismView)

const Thermometer = memo(ThermometerView)

const Optics = memo(OpticsView)

const Glass = memo(GlassView)

const Dust = memo(DustView)

export default function Laboratory() {
  const [cycle,setCycle]=useState(0)
  return <Bench key={cycle} reset={()=>setCycle(n=>n+1)}/>
}

function Bench({reset}:{reset:()=>void}) {
  const [open,setOpen]=useState(false)
  const [prism,setPrism]=useState(experiment.prism.start)
  const [bulb,setBulb]=useState(experiment.thermometer.start)
  const dialog=useRef<HTMLDialogElement>(null)
  const {scene,scale}=useSceneScale()
  const {audio,enabled,toggle}=useSound(open)
  const light=useMemo(()=>projectLight(open,prism,scale),[open,prism,scale])
  const [lightweight]=useState(()=>matchMedia('(pointer: coarse), (max-width: 900px)').matches)
  const reading=useThermalSimulation(targetTemperature(light,bulb))
  const contact=(e:PointerEvent<SVGSVGElement>)=>{
    if(e.type==='pointermove' && !e.buttons) return
    const target=e.target as Element
    audio.current?.touch(!!target.closest('.prism'),e.type==='pointermove')
  }
  return (
    <main className="lab" data-open={open}>
      <header>
        <div><small>Laboratório · 1800</small><h1>Além do Visível</h1></div>
        <output aria-label="Temperatura" aria-live="polite" aria-atomic="true">
          {reading.toFixed(1).replace('.', ',')} °C
        </output>
        <button className="metal" aria-label="Reiniciar experimento" onClick={()=>dialog.current?.showModal()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.2 7M4 4v6h6"/></svg>
        </button>
      </header>
      <section className="scene" aria-label="Bancada experimental">
        <div className="wall" aria-hidden="true"/>
        <div className="paper" aria-label="Superfície branca" role="img"/>
        <div className="shade" aria-hidden="true"/>
        <Optics light={light}/>
        {open && !lightweight && <Dust/>}
        <Window open={open} onToggle={()=>{audio.current?.hinge(!open);setOpen(!open)}}/>
        {!lightweight && <Glass p={prism} scale={scale}/>}
        <svg ref={scene} onPointerMove={contact} onPointerUp={contact} className="instruments" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <Prism scale={scale} position={prism} onMove={setPrism}/>
          <Thermometer position={bulb} onMove={setBulb} scale={scale} reading={reading}/>
        </svg>
      </section>
      <footer>
        <span>Slough, Inglaterra · Março de 1800</span>
        <button className="metal" aria-label="Som ambiente" aria-pressed={enabled} onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>
            <path d={enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m-6 0 6-6'}/></svg>
        </button>
      </footer>
      <dialog ref={dialog} aria-labelledby="confirm">
        <p id="confirm">Reiniciar experimento?</p>
        <button onClick={()=>dialog.current?.close()}>Cancelar</button>
        <button onClick={reset}>Reiniciar</button>
      </dialog>
    </main>
  )
}
