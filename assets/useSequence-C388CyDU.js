import{c as C,b as e}from"./index-SyPITQnO.js";/**
 * @license lucide-react v0.539.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=[["path",{d:"M12 6v6h4",key:"135r8i"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]],g=C("clock-3",T);function P(c,o){const s=e.useRef(0),a=e.useRef([]),[m,u]=e.useState(-1),[w,f]=e.useState(!1),[h,i]=e.useState(!1),t=e.useCallback(()=>{s.current++,a.current.forEach(n=>window.clearTimeout(n)),a.current=[],c.stop(),i(!1),u(-1)},[c]);e.useEffect(()=>()=>t(),[t]),e.useEffect(()=>{o&&t()},[o,t]);async function k(n,l,E,S,x=[]){if(o)return;t();const p=s.current;f(!1),i(!0);try{if(await Promise.all([c.unlock(),c.prepare(x)]),p!==s.current)return;for(let r=0;r<n;r++){const y=.12+r*l;E(r,y),a.current.push(window.setTimeout(()=>u(r),y*1e3))}a.current.push(window.setTimeout(()=>{i(!1),u(-1),S?.()},1e3*(.12+n*l)))}catch{p===s.current&&(t(),f(!0))}}return{playing:h,step:m,error:w,stop:t,play:k}}export{g as C,P as u};
