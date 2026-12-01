// Prints the toys' numbers next to independent ones: direct sums, simulation, the real planner, all mirror settings.
import * as T from '../toys.js'; import {solve} from '../../oven/src/plan.js'; import {EXAMPLE,toProblem} from '../../oven/src/example.js';
// points vs simulation/direct sum
const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};
for(const n of[1,3,5,11,21,51])for(const p of[.5,.55,.7]){let s=0;for(let k=(n+1)/2;k<=n;k++)s+=C(n,k)*p**k*(1-p)**(n-k);if(Math.abs(s-T.bestOf(n,p))>1e-9)console.log('WRONG bestOf',n,p,s,T.bestOf(n,p))}
console.log('201',T.bestOf(201,.55),T.bestOf(1,.55));
let w=0;for(let i=0;i<1e5;i++)w+=T.knockout(Math.random)[3][0]===0;console.log('cup',w/1e5,.343);
let bad=[];for(let v=1;v<=40;v++)if(T.fewest(v).length<T.greedy(v).length)bad.push(v);console.log(bad.join());
let m=0;for(let i=0;i<2e4;i++){let d=[...Array(52).keys()];for(let k=0;k<7;k++)d=T.riffle(d,Math.random);m+=T.rising(d)}console.log('rising@7',m/2e4,'random 26.5');
let one=0,tot=0;for(let i=0;i<2e4;i++){let d=[...Array(52).keys()];d=T.riffle(d,Math.random);if(T.rising(d)>2)one++;}console.log('>2 after one',one);
let L=0;for(L=100;L<300;L++)if(T.stuckAt(L,80,110)!==null)break;console.log('first stuck',L);
const r=solve(toProblem(EXAMPLE),{nodeLimit:60000});r.best.chosen.forEach((o,i)=>console.log(r.active[i].name,o.steps.map((s,k)=>[540+s.from*5,540+s.to*5,r.active[i].steps[k].kind].join('-')).join(' ')));console.log(JSON.stringify(r.best.sched[0].map(x=>[540+x.from*5,540+x.to*5,x.temp])));
// mirrors: solutions & min flips
const idx=T.BOARD.map((c,i)=>c==='/'||c==='\\'?i:-1).filter(i=>i>=0);let best={};for(let mask=0;mask<1<<idx.length;mask++){const g=[...T.BOARD];let f=0;idx.forEach((i,k)=>{if(mask>>k&1){g[i]=g[i]==='/'?'\\':'/';f++}});const n=T.beam(g,5,0).lit.size;(best[n]??=[]).push(f)}for(const n in best)console.log(n,'lamps: min flips',Math.min(...best[n]),'count',best[n].length)
