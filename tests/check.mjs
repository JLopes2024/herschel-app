import assert from 'node:assert/strict'
import {projectLight,colors} from '../src/physics/spectrum.ts'
import {targetTemperature,advanceTemperature} from '../src/physics/temperature.ts'
import {experiment} from '../src/config/experiment.ts'
const p={x:500,y:455}
const scale={x:1,y:.68}
const off=projectLight(false,p,scale)
const white=projectLight(true,experiment.prism.start,scale)
const light=projectLight(true,p,scale)
const s=light.spectrum
assert.equal(targetTemperature(off,p),9.2)
assert.equal(white.spectrum,null)
assert.equal(targetTemperature(white,p),13.6)
assert.equal(targetTemperature(light,{x:500,y:950}),9.2)
assert.ok(s.width>projectLight(true,{x:500,y:580},scale).spectrum.width)
const measure=u=>targetTemperature(light,{x:s.left+u*s.width,y:s.y})
for(const [i,[u]] of colors.entries()){
 assert.ok(Math.abs(measure(u)-experiment.heat.visible[i])<1e-6)
}
assert.equal(measure(1.06),14.2)
assert.equal(measure(1.26),9.2)
assert.equal(measure(-.08),9.2)
const warming=advanceTemperature(9.2,14.2,1)
assert.ok(warming>9.2 && warming<14.2)
assert.ok(advanceTemperature(warming,9.2,.1)>9.2)
assert.equal(advanceTemperature(9.2,14.2,8).toFixed(1),'14.2')
assert.equal(advanceTemperature(14.2,9.2,12).toFixed(1),'9.2')
for(const scale of [{x:1,y:.52},{x:1,y:1},{x:.54,y:1}]){
 for(let x=104;x<=896;x+=4)for(let y=440;y<=890;y+=5){
  const band=projectLight(true,{x,y},scale).spectrum
  if(band)assert.ok(band.left>60 && band.left+band.width+band.infraredWidth<940)
 }
}
console.log('Óptica, faixa térmica e inércia verificadas.')
