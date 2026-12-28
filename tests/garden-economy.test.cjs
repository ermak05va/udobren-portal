const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const s=fs.readFileSync(require('path').resolve(__dirname,'../garden.js'),'utf8');
const read=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const events=[],earned=[],demoState={dobrikBalance:0};
const context={demoState,earned,day:86400000,Date,anim:0,cancelAnimationFrame(){},paint(){},dispatchEvent(e){events.push(e)},CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts?.detail}},hint:{textContent:''},render(){},appear(){},meadow:{},window:{matchMedia:()=>({matches:true})},setTimeout(){},completeQuest:i=>{if(!earned.includes(i))earned.push(i)},G:()=>({parentElement:{}}),popup(){throw Error('unexpected popup')}};
vm.createContext(context);
vm.runInContext(read(' let originalResidents=',' function button(')+read(' function hasPlant(',' function buy(')+read(' function advanceDay(){',' render();\n return {review')+'\nthis.test={beginIntro,plantIntro,grant,introStatus,irrigate,fertilize,harvest,advanceDay,finishIntro,waterCount:()=>waterCount,food:()=>food,stage:()=>rewards[0].stage,ripe};',context);
const t=context.test;t.beginIntro();assert.equal(demoState.dobrikBalance,0);
t.grant(0,'Редиска','art');assert(t.introStatus().pending);t.plantIntro();assert.equal(t.stage(),1);assert.equal(t.food(),1);
t.irrigate();assert.equal(t.stage(),2);assert.equal(t.waterCount(),1);assert.equal(demoState.dobrikBalance,0);
t.irrigate();assert.equal(t.waterCount(),1); // same day prevented, no charge
t.fertilize();assert.equal(t.stage(),3);assert.equal(t.food(),0);t.harvest();assert.equal(demoState.dobrikBalance,15);assert(t.introStatus().harvested);
t.harvest();assert.equal(demoState.dobrikBalance,15);assert(!t.ripe());
t.advanceDay();t.irrigate();assert.equal(t.waterCount(),2);assert.equal(demoState.dobrikBalance,15);
assert.deepEqual(events.filter(e=>e.type==='introGardenAction').map(e=>e.detail),['plant','water','fertilize','harvest','water']);
console.log('PASS real garden functions (isolated): free once per day, 1 fertilizer, 15 first harvest, no duplicate harvest');
