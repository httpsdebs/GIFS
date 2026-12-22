'use strict';

const galleryHeader=fragmentHeader+`
uniform float uSpeed,uFreq,uDistort,uHue,uPhase;
const float TAU=6.28318530718;
vec3 palette(float phase){
  return .5+.5*cos(TAU*(phase+vec3(.08,.34,.63)+uHue));
}
float phase(){return TAU*uPhase/8.;}
vec2 position(){
  vec2 uv=gl_FragCoord.xy/uResolution;
  float d=distance(uv,uClick.xy);
  float click=step(0.,uTime-uClick.z)*step(0.,uClick.z)*sin(d*34.-phase())*exp(-d*8.);
  vec2 p=uv-.5+(uPointer-.5)*.10+click*.026*uDistort;
  p.x*=uResolution.x/uResolution.y;
  return p;
}
`;

const works=[
  ['Plasma Líquido',`
void main(){
  vec2 p=position()*(2.+uFreq*.18);
  float t=phase();
  vec2 drift=vec2(cos(t),sin(t))*uSpeed;
  float flow=fbm(p+2.*uDistort*fbm(p+drift));
  float ink=smoothstep(.20,.81,flow);
  fragColor=vec4(palette(ink*1.5)*(.17+.83*ink),1.);
}`],
  ['Túnel Caleidoscópico',`
void main(){
  vec2 p=position();
  float radius=max(length(p),.012);
  float angle=atan(p.y,p.x);
  float slices=clamp(floor(uFreq*.55),3.,24.);
  float fold=abs(fract(angle/TAU*slices+.5)-.5)*2.;
  float z=1./radius;
  float twist=uDistort*sin(z*.65+phase());
  float band=.5+.5*cos(z*1.8-phase()+fold*5.+twist);
  vec3 col=palette(fold*.6+band*.35+.04*uSpeed)*pow(band,2.);
  fragColor=vec4(col*smoothstep(.02,.19,radius),1.);
}`],
  ['Interferência Moiré',`
void main(){
  vec2 p=position();
  float time=phase(), wave=0.;
  for(int i=0;i<3;i++){
    float a=time+float(i)*TAU/3.;
    vec2 src=vec2(cos(a),sin(a))*(.22+.12*uDistort);
    wave+=sin(length(p-src)*uFreq*4.-time);
  }
  float bands=.5+.5*cos(wave*3.);
  fragColor=vec4(palette(wave*.19+.06*uSpeed)*(.12+.88*pow(bands,3.)),1.);
}`],
  ['Malha Topográfica',`
void main(){
  vec2 p=position();
  float t=phase();
  float floorDepth=max(.021,.12-p.y);
  float z=1./floorDepth;
  vec2 grid=vec2(p.x*z,z*.29);
  grid.y+=uDistort*.66*sin(grid.x*1.4+t)+uDistort*.28*cos(z*.42-t);
  grid*=.6+uFreq*.065;
  grid.y-=t/TAU;
  vec2 cell=abs(fract(grid-.5)-.5);
  vec2 aa=clamp(fwidth(grid),vec2(.006),vec2(.4));
  vec2 line=1.-smoothstep(aa*.35,aa+.03,cell);
  float horizon=exp(-abs(p.y-.12)*18.);
  vec3 col=palette(.64+p.y*.52+.03*uSpeed)*(max(line.x,line.y)*step(p.y,.12)*exp(-z*.018)+horizon*.42);
  fragColor=vec4(col+vec3(.008,.017,.032),1.);
}`]
].map(([title,body])=>({title,source:galleryHeader+body}));

const fps=document.querySelector('#fps');
const freeze=document.querySelector('#freeze');
const controls=Array.from(document.querySelectorAll('input[type="range"]'));
let frames=0, measurement=0, phaseTime=0;
const scene=createScene({
  surface:document.querySelector('#screen'),sources:works.map(work=>work.source),
  update(state,dt,elapsed){
    const params=Object.fromEntries(controls.map(control=>[control.id,Number(control.value)]));
    phaseTime=(phaseTime+dt*params.uSpeed)%8;
    state.uniforms={...params,uPhase:phaseTime};
    if (!elapsed) {
      frames=0;measurement=0;fps.value='— FPS';
      return;
    }
    frames++;
    measurement+=elapsed;
    if(measurement>=.5){
      fps.value=Math.round(frames/measurement)+' FPS';
      frames=0;measurement=0;
    }
  },
  fallback(ctx,w,h,state){
    const t=phaseTime*Math.PI/4;
    const {uFreq,uDistort,uHue}=state.uniforms;
    const hue=uHue*360+state.index*50;
    ctx.fillStyle='#050507';ctx.fillRect(0,0,w,h);
    ctx.lineWidth=Math.max(1,w/540);
    for(let i=0;i<Math.round(uFreq);i++){
      ctx.strokeStyle='hsl('+((hue+i*10)%360)+' 90% 60% / .72)';
      ctx.beginPath();
      if(state.index===1){
        const r=(i+.4+phaseTime/8)*w/uFreq;
        ctx.ellipse(w*.5,h*.5,r,r*.64,0,0,Math.PI*2);
      } else {
        const baseline=state.index===3?h*(.37+.63*(i/uFreq)**2):h*i/uFreq;
        for(let x=0;x<=w;x+=Math.max(2,w/120)){
          const y=baseline+Math.sin(x/w*(state.index===2?34:8)+t+i*.47)*h*.105*uDistort;
          if(x===0) ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
      }
      ctx.stroke();
    }
  }
});
const menu=document.querySelector('#works');
const status=document.querySelector('#status');
const code=document.querySelector('#code');
const screenLayer=document.querySelector('#screen');
let wipe;
reduced.addEventListener('change',()=>wipe?.cancel());
works.forEach(({title},index)=>{
  const button=document.createElement('button');
  button.textContent=title;
  button.setAttribute('aria-pressed',String(index===0));
  button.addEventListener('click',()=>{
    if(index===scene.state.index) return;
    wipe?.cancel();
    scene.state.index=index;
    if(!reduced.matches){
      const origins=['0% 50%','50% 50%','100% 0%','50% 100%'];
      const origin=origins[index];
      const layer=screenLayer.querySelector('canvas:not([hidden])');
      wipe=layer.animate([
        {clipPath:'circle(0% at '+origin+')'},
        {clipPath:'circle(150% at '+origin+')'}
      ],{duration:590,easing:'cubic-bezier(.3,.1,.3,1)'});
    }
    Array.from(menu.children).forEach((item,i)=>item.setAttribute('aria-pressed',String(index===i)));
    code.hidden=true;
    status.textContent='';
    scene.redraw();
  });
  menu.append(button);
});
for(const control of controls) control.addEventListener('input',scene.redraw);
freeze.addEventListener('click',()=>{
  scene.state.paused=!scene.state.paused;
  freeze.setAttribute('aria-pressed',String(scene.state.paused));
  freeze.textContent=scene.state.paused?'Retomar loop':'Congelar quadro';
  scene.redraw();
});
document.querySelector('#copy').addEventListener('click',async()=>{
  const source=works[scene.state.index].source;
  try{
    await navigator.clipboard.writeText(source);
    code.hidden=true;
    status.textContent='Código copiado.';
  }catch{
    code.hidden=false;
    code.value=source;
    code.focus();
    code.select();
    status.textContent='Código selecionado para cópia manual.';
  }
});
