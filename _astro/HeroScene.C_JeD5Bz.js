import{a as e,n as t}from"./scheduler.MT6sy74c.js";import{$ as n,A as r,Et as i,Ft as a,It as o,S as s,Y as c,_ as l,i as u,j as d,o as f,q as p,s as m,t as h,w as g}from"./shared.DeoN8R3-.js";import{a as _,i as v,n as y,o as b,r as x,s as S,t as C}from"./dist.DL6T_r9n.js";var w=e(t(),1),T=g(),E=`
  uniform vec2 uSubject;
  uniform float uTime;
  varying vec2 vP;
  varying float vDepth;
  varying float vWell;
  void main() {
    vec3 p = position;
    vec2 d = p.xy - uSubject;
    float r2 = dot(d, d);
    float well = exp(-r2 / 7.0);
    p.z -= 1.9 * well;
    p.z += 0.06 * sin(p.x * 0.6 + uTime * 0.6) * (1.0 - well);
    vP = position.xy;
    vWell = well;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,D=`
  uniform vec2 uSubject;
  uniform float uTime;
  uniform float uFade;
  varying vec2 vP;
  varying float vDepth;
  varying float vWell;
  float line(vec2 p, float s, float w) {
    vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s);
    return 1.0 - min(min(g.x, g.y) / w, 1.0);
  }
  void main() {
    vec2 p = vP;
    float band = smoothstep(0.0, 0.08, 1.0 - abs(p.y - (-4.0 + 0.4 * sin(uTime * 0.7))) / 0.32);
    float jitter = step(0.6, fract(sin(floor(uTime * 9.0)) * 43758.5)) * band;
    p.x += jitter * 0.9;
    float coarse = line(p, 1.0, 1.0);
    float fine = line(p, 0.25, 1.0) * smoothstep(0.05, 0.6, vWell);
    float finer = line(p, 0.0625, 1.0) * smoothstep(0.45, 0.95, vWell);
    float a = max(coarse * 0.55, max(fine * 0.75, finer * 0.6));
    vec3 col = mix(vec3(0.55, 0.68, 0.8), vec3(0.85, 0.98, 1.0), vWell);
    col += vec3(0.22, 0.88, 1.0) * vWell * 0.9;
    col = mix(col, vec3(0.2, 0.55, 1.0), band * jitter * 0.8);
    col += vec3(1.0, 0.36, 0.18) * band * 0.25 * line(p + vec2(0.06, 0.0), 1.0, 1.0);
    float fog = exp(-pow(vDepth * 0.055, 2.0));
    gl_FragColor = vec4(col * (0.6 + vWell * 1.6), a * fog * uFade);
  }
`;function O({subject:e}){let t=(0,w.useRef)(null),n=(0,w.useMemo)(()=>({uSubject:{value:e.clone()},uTime:{value:0},uFade:{value:1}}),[]);return n.uSubject.value.copy(e),l((e,n)=>t.current.uniforms.uTime.value+=n),(0,T.jsxs)(`mesh`,{"rotation-x":-Math.PI/2,position:[0,-1.4,0],children:[(0,T.jsx)(`planeGeometry`,{args:[70,46,280,184]}),(0,T.jsx)(`shaderMaterial`,{ref:t,vertexShader:E,fragmentShader:D,uniforms:n,transparent:!0,depthWrite:!1,blending:2})]})}function k(){let e=new i;e.moveTo(0,1.25),e.bezierCurveTo(.45,1.05,.8,1,1.05,1.02),e.bezierCurveTo(1.08,.2,.85,-.75,0,-1.3),e.bezierCurveTo(-.85,-.75,-1.08,.2,-1.05,1.02),e.bezierCurveTo(-.8,1,-.45,1.05,0,1.25);let t=new c(e,{depth:.32,bevelEnabled:!0,bevelThickness:.16,bevelSize:.12,bevelSegments:10,curveSegments:48});t.center();let n=t.attributes.position;for(let e=0;e<n.count;e++){let t=n.getX(e),r=n.getY(e),i=n.getZ(e),a=Math.max(0,1-t*t/1.25-r*r/1.9);n.setZ(e,i+Math.sign(i)*.38*a)}return t.computeVertexNormals(),t}function A({position:e}){let t=(0,w.useRef)(null),i=(0,w.useRef)(null),a=(0,w.useRef)(null),o=(0,w.useMemo)(k,[]),s=(0,w.useMemo)(()=>new n(2.1,2),[]),c=(0,w.useMemo)(()=>new p(s,1),[s]),u=(0,w.useMemo)(()=>{let e=new Float32Array(1560);for(let t=0;t<520;t++){let n=2.6+Math.random()*3.2,r=Math.random()*Math.PI*2,i=Math.acos(2*Math.random()-1);e.set([n*Math.sin(i)*Math.cos(r),n*Math.cos(i)*.6,n*Math.sin(i)*Math.sin(r)],t*3)}let t=new d;return t.setAttribute(`position`,new r(e,3)),t},[]),f=(0,w.useRef)(null);return l(({clock:e},t)=>{let n=e.elapsedTime;i.current.rotation.y=Math.sin(n*.3)*.55-.25,i.current.rotation.x=Math.sin(n*.5)*.08,i.current.position.y=Math.sin(n*.8)*.08,a.current.rotation.y-=t*.06,a.current.rotation.z=Math.sin(n*.2)*.1,f.current.rotation.y+=t*.025}),(0,T.jsxs)(`group`,{ref:t,position:e,children:[(0,T.jsx)(`mesh`,{ref:i,geometry:o,scale:1.2,children:(0,T.jsx)(`meshPhysicalMaterial`,{color:`#dfe8f2`,metalness:1,roughness:.07,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.6})}),(0,T.jsxs)(`group`,{ref:a,children:[(0,T.jsx)(`lineSegments`,{geometry:c,children:(0,T.jsx)(`lineBasicMaterial`,{color:`#9fdcff`,transparent:!0,opacity:.22})}),(0,T.jsx)(`points`,{geometry:s,children:(0,T.jsx)(`pointsMaterial`,{color:`#c8f4ff`,size:.045,sizeAttenuation:!0,transparent:!0,opacity:.9})})]}),(0,T.jsx)(`points`,{ref:f,geometry:u,children:(0,T.jsx)(`pointsMaterial`,{color:`#8fdfff`,size:.022,sizeAttenuation:!0,transparent:!0,opacity:.55,depthWrite:!1})})]})}function j({section:e}){let{size:t,camera:n}=s(),r=t.width<800,i=(0,w.useMemo)(()=>r?new o(0,1.35,-1):new o(2.4,.7,0),[r]),c=(0,w.useMemo)(()=>new a(i.x,-i.z),[i]),d=(0,w.useRef)(null),p=m(e,`top top`,`bottom top`);return f(.12),l(()=>{let e=h(u(p.current.value,0,1)),t=r?13:9.5;n.position.set(0,1.5+e*1.2,t-e*1.5),n.lookAt(r?0:1.1,.4-e*.3,0),d.current.rotation.x=e*.95,d.current.position.set(0,-e*2.2,-e*4)},0),(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(`color`,{attach:`background`,args:[`#030407`]}),(0,T.jsx)(`fog`,{attach:`fog`,args:[`#030407`,12,38]}),(0,T.jsx)(`directionalLight`,{position:[4,6,5],intensity:1.6,color:`#eaf4ff`}),(0,T.jsx)(`pointLight`,{position:[i.x-1,i.y+1,i.z-3],intensity:30,color:`#38e1ff`,distance:12}),(0,T.jsx)(`hemisphereLight`,{args:[`#1b2a3a`,`#05070b`,.5]}),(0,T.jsxs)(S,{resolution:256,frames:1,children:[(0,T.jsx)(b,{form:`rect`,intensity:3,color:`#ffffff`,position:[0,5,-6],scale:[12,2,1]}),(0,T.jsx)(b,{form:`rect`,intensity:2.4,color:`#38e1ff`,position:[-6,1,0],"rotation-y":Math.PI/2,scale:[8,.6,1]}),(0,T.jsx)(b,{form:`rect`,intensity:1.6,color:`#ff6a3d`,position:[7,-.5,-1],"rotation-y":-Math.PI/2,scale:[5,.25,1]}),(0,T.jsx)(b,{form:`ring`,intensity:1.5,color:`#ffffff`,position:[0,-2,6],scale:3}),(0,T.jsx)(b,{form:`rect`,intensity:4,color:`#ffffff`,position:[0,3,8],scale:[14,.8,1]}),(0,T.jsx)(b,{form:`rect`,intensity:1.6,color:`#bfe9ff`,position:[0,.6,9],scale:[14,.35,1]}),(0,T.jsx)(b,{form:`rect`,intensity:2.4,color:`#38e1ff`,position:[-3,-2.2,8],scale:[6,.5,1]})]}),(0,T.jsx)(`group`,{ref:d,children:(0,T.jsx)(O,{subject:c})}),(0,T.jsx)(A,{position:i}),(0,T.jsxs)(x,{multisampling:4,enableNormalPass:!1,children:[(0,T.jsx)(C,{mipmapBlur:!0,luminanceThreshold:.72,luminanceSmoothing:.2,intensity:.85}),(0,T.jsx)(y,{blendFunction:_.NORMAL,offset:new a(.0011,7e-4),radialModulation:!0,modulationOffset:.35}),(0,T.jsx)(v,{eskil:!1,offset:.25,darkness:.75})]})]})}export{j as default};