import{a as e,n as t}from"./scheduler.MT6sy74c.js";import{A as n,At as r,Et as i,Ft as a,G as o,It as s,L as c,Lt as l,N as u,Pt as d,Q as f,Rt as p,S as m,Tt as h,U as g,_,_t as v,ct as y,ft as b,gt as ee,j as x,k as S,lt as C,m as te,n as w,o as T,s as E,t as D,tt as O,w as k,wt as A,z as j}from"./shared.DeoN8R3-.js";import{c as M,i as N,o as P,r as F,s as I,t as L}from"./dist.DL6T_r9n.js";function R(e,t=Math.PI/3){let r=Math.cos(t),i=(1+1e-10)*100,a=[new s,new s,new s],o=new s,c=new s,l=new s,u=new s;function d(e){return`${~~(e.x*i)},${~~(e.y*i)},${~~(e.z*i)}`}let f=e.index?e.toNonIndexed():e,p=f.attributes.position,m={};for(let e=0,t=p.count/3;e<t;e++){let t=3*e,n=a[0].fromBufferAttribute(p,t+0),r=a[1].fromBufferAttribute(p,t+1),i=a[2].fromBufferAttribute(p,t+2);o.subVectors(i,r),c.subVectors(n,r);let l=new s().crossVectors(o,c).normalize();for(let e=0;e<3;e++){let t=d(a[e]);t in m||(m[t]=[]),m[t].push(l)}}let h=new Float32Array(p.count*3),g=new n(h,3,!1);for(let e=0,t=p.count/3;e<t;e++){let t=3*e,n=a[0].fromBufferAttribute(p,t+0),i=a[1].fromBufferAttribute(p,t+1),s=a[2].fromBufferAttribute(p,t+2);o.subVectors(s,i),c.subVectors(n,i),l.crossVectors(o,c).normalize();for(let e=0;e<3;e++){let n=m[d(a[e])];u.set(0,0,0);for(let e=0,t=n.length;e<t;e++){let t=n[e];l.dot(t)>r&&u.add(t)}u.normalize(),g.setXYZ(t+e,u.x,u.y,u.z)}}return f.setAttribute(`normal`,g),f}var z=parseInt(`187`.replace(/\D+/g,``)),B=class extends h{constructor(e=new a){super({uniforms:{inputBuffer:new r(null),depthBuffer:new r(null),resolution:new r(new a),texelSize:new r(new a),halfTexelSize:new r(new a),kernel:new r(0),scale:new r(1),cameraNear:new r(0),cameraFar:new r(1),minDepthThreshold:new r(0),maxDepthThreshold:new r(1),depthScale:new r(0),depthToBlurRatioBias:new r(.25)},fragmentShader:`#include <common>
        #include <dithering_pars_fragment>      
        uniform sampler2D inputBuffer;
        uniform sampler2D depthBuffer;
        uniform float cameraNear;
        uniform float cameraFar;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          float depthFactor = 0.0;
          
          #ifdef USE_DEPTH
            vec4 depth = texture2D(depthBuffer, vUv);
            depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
            depthFactor *= depthScale;
            depthFactor = max(0.0, min(1.0, depthFactor + 0.25));
          #endif
          
          vec4 sum = texture2D(inputBuffer, mix(vUv0, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv1, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv2, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv3, vUv, depthFactor));
          gl_FragColor = sum * 0.25 ;

          #include <dithering_fragment>
          #include <tonemapping_fragment>
          #include <${z>=154?`colorspace_fragment`:`encodings_fragment`}>
        }`,vertexShader:`uniform vec2 texelSize;
        uniform vec2 halfTexelSize;
        uniform float kernel;
        uniform float scale;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          vec2 uv = position.xy * 0.5 + 0.5;
          vUv = uv;

          vec2 dUv = (texelSize * vec2(kernel) + halfTexelSize) * scale;
          vUv0 = vec2(uv.x - dUv.x, uv.y + dUv.y);
          vUv1 = vec2(uv.x + dUv.x, uv.y + dUv.y);
          vUv2 = vec2(uv.x + dUv.x, uv.y - dUv.y);
          vUv3 = vec2(uv.x - dUv.x, uv.y - dUv.y);

          gl_Position = vec4(position.xy, 1.0, 1.0);
        }`,blending:0,depthWrite:!1,depthTest:!1}),this.toneMapped=!1,this.setTexelSize(e.x,e.y),this.kernel=new Float32Array([0,1,2,2,3])}setTexelSize(e,t){this.uniforms.texelSize.value.set(e,t),this.uniforms.halfTexelSize.value.set(e,t).multiplyScalar(.5)}setResolution(e){this.uniforms.resolution.value.copy(e)}},ne=class{constructor({gl:e,resolution:t,width:r=500,height:i=500,minDepthThreshold:o=0,maxDepthThreshold:s=1,depthScale:c=0,depthToBlurRatioBias:l=.25}){this.renderToScreen=!1,this.renderTargetA=new p(t,t,{minFilter:O,magFilter:O,stencilBuffer:!1,depthBuffer:!1,type:f}),this.renderTargetB=this.renderTargetA.clone(),this.convolutionMaterial=new B,this.convolutionMaterial.setTexelSize(1/r,1/i),this.convolutionMaterial.setResolution(new a(r,i)),this.scene=new A,this.camera=new u,this.convolutionMaterial.uniforms.minDepthThreshold.value=o,this.convolutionMaterial.uniforms.maxDepthThreshold.value=s,this.convolutionMaterial.uniforms.depthScale.value=c,this.convolutionMaterial.uniforms.depthToBlurRatioBias.value=l,this.convolutionMaterial.defines.USE_DEPTH=c>0;let d=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),m=new Float32Array([0,0,2,0,0,2]),h=new x;h.setAttribute(`position`,new n(d,3)),h.setAttribute(`uv`,new n(m,2)),this.screen=new C(h,this.convolutionMaterial),this.screen.frustumCulled=!1,this.scene.add(this.screen)}render(e,t,n){let r=this.scene,i=this.camera,a=this.renderTargetA,o=this.renderTargetB,s=this.convolutionMaterial,c=s.uniforms;c.depthBuffer.value=t.depthTexture;let l=s.kernel,u=t,d,f,p;for(f=0,p=l.length-1;f<p;++f)d=f&1?o:a,c.kernel.value=l[f],c.inputBuffer.value=u.texture,e.setRenderTarget(d),e.render(r,i),u=d;c.kernel.value=l[f],c.inputBuffer.value=u.texture,e.setRenderTarget(this.renderToScreen?null:n),e.render(r,i)}},re=class extends b{constructor(e={}){super(e),this._tDepth={value:null},this._distortionMap={value:null},this._tDiffuse={value:null},this._tDiffuseBlur={value:null},this._textureMatrix={value:null},this._hasBlur={value:!1},this._mirror={value:0},this._mixBlur={value:0},this._blurStrength={value:.5},this._minDepthThreshold={value:.9},this._maxDepthThreshold={value:1},this._depthScale={value:0},this._depthToBlurRatioBias={value:.25},this._distortion={value:1},this._mixContrast={value:1},this.setValues(e)}onBeforeCompile(e){var t;(t=e.defines)!=null&&t.USE_UV||(e.defines.USE_UV=``),e.uniforms.hasBlur=this._hasBlur,e.uniforms.tDiffuse=this._tDiffuse,e.uniforms.tDepth=this._tDepth,e.uniforms.distortionMap=this._distortionMap,e.uniforms.tDiffuseBlur=this._tDiffuseBlur,e.uniforms.textureMatrix=this._textureMatrix,e.uniforms.mirror=this._mirror,e.uniforms.mixBlur=this._mixBlur,e.uniforms.mixStrength=this._blurStrength,e.uniforms.minDepthThreshold=this._minDepthThreshold,e.uniforms.maxDepthThreshold=this._maxDepthThreshold,e.uniforms.depthScale=this._depthScale,e.uniforms.depthToBlurRatioBias=this._depthToBlurRatioBias,e.uniforms.distortion=this._distortion,e.uniforms.mixContrast=this._mixContrast,e.vertexShader=`
        uniform mat4 textureMatrix;
        varying vec4 my_vUv;
      ${e.vertexShader}`,e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
        my_vUv = textureMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );`),e.fragmentShader=`
        uniform sampler2D tDiffuse;
        uniform sampler2D tDiffuseBlur;
        uniform sampler2D tDepth;
        uniform sampler2D distortionMap;
        uniform float distortion;
        uniform float cameraNear;
			  uniform float cameraFar;
        uniform bool hasBlur;
        uniform float mixBlur;
        uniform float mirror;
        uniform float mixStrength;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float mixContrast;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec4 my_vUv;
        ${e.fragmentShader}`,e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>

      float distortionFactor = 0.0;
      #ifdef USE_DISTORTION
        distortionFactor = texture2D(distortionMap, vUv).r * distortion;
      #endif

      vec4 new_vUv = my_vUv;
      new_vUv.x += distortionFactor;
      new_vUv.y += distortionFactor;

      vec4 base = texture2DProj(tDiffuse, new_vUv);
      vec4 blur = texture2DProj(tDiffuseBlur, new_vUv);

      vec4 merge = base;

      #ifdef USE_NORMALMAP
        vec2 normal_uv = vec2(0.0);
        vec4 normalColor = texture2D(normalMap, vUv * normalScale);
        vec3 my_normal = normalize( vec3( normalColor.r * 2.0 - 1.0, normalColor.b,  normalColor.g * 2.0 - 1.0 ) );
        vec3 coord = new_vUv.xyz / new_vUv.w;
        normal_uv = coord.xy + coord.z * my_normal.xz * 0.05;
        vec4 base_normal = texture2D(tDiffuse, normal_uv);
        vec4 blur_normal = texture2D(tDiffuseBlur, normal_uv);
        merge = base_normal;
        blur = blur_normal;
      #endif

      float depthFactor = 0.0001;
      float blurFactor = 0.0;

      #ifdef USE_DEPTH
        vec4 depth = texture2DProj(tDepth, new_vUv);
        depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
        depthFactor *= depthScale;
        depthFactor = max(0.0001, min(1.0, depthFactor));

        #ifdef USE_BLUR
          blur = blur * min(1.0, depthFactor + depthToBlurRatioBias);
          merge = merge * min(1.0, depthFactor + 0.5);
        #else
          merge = merge * depthFactor;
        #endif

      #endif

      float reflectorRoughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 reflectorTexelRoughness = texture2D( roughnessMap, vUv );
        reflectorRoughnessFactor *= reflectorTexelRoughness.g;
      #endif

      #ifdef USE_BLUR
        blurFactor = min(1.0, mixBlur * reflectorRoughnessFactor);
        merge = mix(merge, blur, blurFactor);
      #endif

      vec4 newMerge = vec4(0.0, 0.0, 0.0, 1.0);
      newMerge.r = (merge.r - 0.5) * mixContrast + 0.5;
      newMerge.g = (merge.g - 0.5) * mixContrast + 0.5;
      newMerge.b = (merge.b - 0.5) * mixContrast + 0.5;

      diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);
      `)}get tDiffuse(){return this._tDiffuse.value}set tDiffuse(e){this._tDiffuse.value=e}get tDepth(){return this._tDepth.value}set tDepth(e){this._tDepth.value=e}get distortionMap(){return this._distortionMap.value}set distortionMap(e){this._distortionMap.value=e}get tDiffuseBlur(){return this._tDiffuseBlur.value}set tDiffuseBlur(e){this._tDiffuseBlur.value=e}get textureMatrix(){return this._textureMatrix.value}set textureMatrix(e){this._textureMatrix.value=e}get hasBlur(){return this._hasBlur.value}set hasBlur(e){this._hasBlur.value=e}get mirror(){return this._mirror.value}set mirror(e){this._mirror.value=e}get mixBlur(){return this._mixBlur.value}set mixBlur(e){this._mixBlur.value=e}get mixStrength(){return this._blurStrength.value}set mixStrength(e){this._blurStrength.value=e}get minDepthThreshold(){return this._minDepthThreshold.value}set minDepthThreshold(e){this._minDepthThreshold.value=e}get maxDepthThreshold(){return this._maxDepthThreshold.value}set maxDepthThreshold(e){this._maxDepthThreshold.value=e}get depthScale(){return this._depthScale.value}set depthScale(e){this._depthScale.value=e}get depthToBlurRatioBias(){return this._depthToBlurRatioBias.value}set depthToBlurRatioBias(e){this._depthToBlurRatioBias.value=e}get distortion(){return this._distortion.value}set distortion(e){this._distortion.value=e}get mixContrast(){return this._mixContrast.value}set mixContrast(e){this._mixContrast.value=e}},V=e(t()),H=V.forwardRef(({mixBlur:e=0,mixStrength:t=1,resolution:n=256,blur:r=[0,0],minDepthThreshold:i=.9,maxDepthThreshold:a=1,depthScale:c=0,depthToBlurRatioBias:u=.25,mirror:h=0,distortion:b=1,mixContrast:x=1,distortionMap:S,reflectorOffset:C=0,...w},T)=>{te({MeshReflectorMaterialImpl:re});let E=m(({gl:e})=>e),D=m(({camera:e})=>e),k=m(({scene:e})=>e);r=Array.isArray(r)?r:[r,r];let A=r[0]+r[1]>0,j=r[0],N=r[1],P=V.useRef(null);V.useImperativeHandle(T,()=>P.current,[]);let[F]=V.useState(()=>new v),[I]=V.useState(()=>new s),[L]=V.useState(()=>new s),[R]=V.useState(()=>new s),[z]=V.useState(()=>new y),[B]=V.useState(()=>new s(0,0,-1)),[H]=V.useState(()=>new l),[U]=V.useState(()=>new s),[W]=V.useState(()=>new s),[G]=V.useState(()=>new l),[K]=V.useState(()=>new y),[q]=V.useState(()=>new ee),J=V.useCallback(()=>{var e;let t=P.current.parent||((e=P.current)==null||(e=e.__r3f.parent)==null?void 0:e.object);if(!t||(L.setFromMatrixPosition(t.matrixWorld),R.setFromMatrixPosition(D.matrixWorld),z.extractRotation(t.matrixWorld),I.set(0,0,1),I.applyMatrix4(z),L.addScaledVector(I,C),U.subVectors(L,R),U.dot(I)>0))return;U.reflect(I).negate(),U.add(L),z.extractRotation(D.matrixWorld),B.set(0,0,-1),B.applyMatrix4(z),B.add(R),W.subVectors(L,B),W.reflect(I).negate(),W.add(L),q.position.copy(U),q.up.set(0,1,0),q.up.applyMatrix4(z),q.up.reflect(I),q.lookAt(W),q.far=D.far,q.updateMatrixWorld(),q.projectionMatrix.copy(D.projectionMatrix),K.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),K.multiply(q.projectionMatrix),K.multiply(q.matrixWorldInverse),K.multiply(t.matrixWorld),F.setFromNormalAndCoplanarPoint(I,L),F.applyMatrix4(q.matrixWorldInverse),H.set(F.normal.x,F.normal.y,F.normal.z,F.constant);let n=q.projectionMatrix;G.x=(Math.sign(H.x)+n.elements[8])/n.elements[0],G.y=(Math.sign(H.y)+n.elements[9])/n.elements[5],G.z=-1,G.w=(1+n.elements[10])/n.elements[14],H.multiplyScalar(2/H.dot(G)),n.elements[2]=H.x,n.elements[6]=H.y,n.elements[10]=H.z+1,n.elements[14]=H.w},[D,C]),[Y,X,Z,Q]=V.useMemo(()=>{let r={minFilter:O,magFilter:O,type:f},s=new p(n,n,r);s.depthBuffer=!0,s.depthTexture=new o(n,n),s.depthTexture.format=g,s.depthTexture.type=d;let l=new p(n,n,r);return[s,l,new ne({gl:E,resolution:n,width:j,height:N,minDepthThreshold:i,maxDepthThreshold:a,depthScale:c,depthToBlurRatioBias:u}),{mirror:h,textureMatrix:K,mixBlur:e,tDiffuse:s.texture,tDepth:s.depthTexture,tDiffuseBlur:l.texture,hasBlur:A,mixStrength:t,minDepthThreshold:i,maxDepthThreshold:a,depthScale:c,depthToBlurRatioBias:u,distortion:b,distortionMap:S,mixContrast:x,"defines-USE_BLUR":A?``:void 0,"defines-USE_DEPTH":c>0?``:void 0,"defines-USE_DISTORTION":S?``:void 0}]},[E,j,N,K,n,h,A,e,t,i,a,c,u,b,S,x]);return _(()=>{var e;let t=P.current.parent||((e=P.current)==null||(e=e.__r3f.parent)==null?void 0:e.object);if(!t)return;t.visible=!1;let n=E.xr.enabled,r=E.shadowMap.autoUpdate;J(),E.xr.enabled=!1,E.shadowMap.autoUpdate=!1,E.setRenderTarget(Y),E.state.buffers.depth.setMask(!0),E.autoClear||E.clear(),E.render(k,q),A&&Z.render(E,Y,X),E.xr.enabled=n,E.shadowMap.autoUpdate=r,t.visible=!0,E.setRenderTarget(null)}),V.createElement(`meshReflectorMaterialImpl`,M({attach:`material`,key:`key`+Q[`defines-USE_BLUR`]+Q[`defines-USE_DEPTH`]+Q[`defines-USE_DISTORTION`],ref:P},Q,w))}),U=1e-5;function W(e,t,n){let r=new i,a=n-U;return r.absarc(U,U,U,-Math.PI/2,-Math.PI,!0),r.absarc(U,t-a*2,U,Math.PI,Math.PI/2,!0),r.absarc(e-a*2,t-a*2,U,Math.PI/2,0,!0),r.absarc(e-a*2,U,U,0,-Math.PI/2,!0),r}var G=V.forwardRef(function({args:[e=1,t=1,n=1]=[],radius:r=.05,steps:i=1,smoothness:a=4,bevelSegments:o=4,creaseAngle:s=.4,children:c,...l},u){return V.createElement(`mesh`,M({ref:u},l),V.createElement(K,{args:[e,t,n],radius:r,steps:i,smoothness:a,bevelSegments:o,creaseAngle:s}),c)}),K=V.forwardRef(function({args:[e=1,t=1,n=1]=[],radius:r=.05,steps:i=1,smoothness:a=4,bevelSegments:o=4,creaseAngle:s=.4,...c},l){let u=V.useMemo(()=>W(e,t,r),[e,t,r]),d=V.useMemo(()=>({depth:n-r*2,bevelEnabled:!0,bevelSegments:o*2,steps:i,bevelSize:r-U,bevelThickness:r,curveSegments:a}),[n,r,a,o,i]),f=V.useRef(null);return V.useLayoutEffect(()=>{f.current&&(f.current.center(),R(f.current,s))},[u,d,s]),V.useImperativeHandle(l,()=>f.current),V.createElement(`extrudeGeometry`,M({ref:f,args:[u,d]},c))}),q=class extends h{constructor(){super({uniforms:{depth:{value:null},opacity:{value:1},attenuation:{value:2.5},anglePower:{value:12},spotPosition:{value:new s(0,0,0)},lightColor:{value:new c(`white`)},cameraNear:{value:0},cameraFar:{value:1},resolution:{value:new a(0,0)}},transparent:!0,depthWrite:!1,vertexShader:`
        varying vec3 vNormal;
        varying float vViewZ;
        varying float vIntensity;
        uniform vec3 spotPosition;
        uniform float attenuation;

        #include <common>
        #include <logdepthbuf_pars_vertex>

        void main() {
          // compute intensity
          vNormal = normalize(normalMatrix * normal);
          vec4 worldPosition = modelMatrix * vec4(position, 1);
          vec4 viewPosition = viewMatrix * worldPosition;
          vViewZ = viewPosition.z;

          vIntensity = 1.0 - saturate(distance(worldPosition.xyz, spotPosition) / attenuation);

          gl_Position = projectionMatrix * viewPosition;

          #include <logdepthbuf_vertex>
        }
      `,fragmentShader:`
        varying vec3 vNormal;
        varying float vViewZ;
        varying float vIntensity;

        uniform vec3 lightColor;
        uniform float anglePower;
        uniform sampler2D depth;
        uniform vec2 resolution;
        uniform float cameraNear;
        uniform float cameraFar;
        uniform float opacity;

        #include <packing>
        #include <logdepthbuf_pars_fragment>

        float readDepth(sampler2D depthSampler, vec2 uv) {
          float fragCoordZ = texture(depthSampler, uv).r;

          // https://github.com/mrdoob/three.js/issues/23072
          #ifdef USE_LOGDEPTHBUF
            float viewZ = 1.0 - exp2(fragCoordZ * log(cameraFar + 1.0) / log(2.0));
          #else
            float viewZ = perspectiveDepthToViewZ(fragCoordZ, cameraNear, cameraFar);
          #endif

          return viewZ;
        }

        void main() {
          #include <logdepthbuf_fragment>

          vec3 normal = vec3(vNormal.x, vNormal.y, abs(vNormal.z));
          float angleIntensity = pow(dot(normal, vec3(0, 0, 1)), anglePower);
          float intensity = vIntensity * angleIntensity;

          // fades when z is close to sampled depth, meaning the cone is intersecting existing geometry
          bool isSoft = resolution[0] > 0.0 && resolution[1] > 0.0;
          if (isSoft) {
            vec2 uv = gl_FragCoord.xy / resolution;
            intensity *= smoothstep(0.0, 1.0, vViewZ - readDepth(depth, uv));
          }

          gl_FragColor = vec4(lightColor, intensity * opacity);

          #include <tonemapping_fragment>
          #include <${z>=154?`colorspace_fragment`:`encodings_fragment`}>
        }
      `})}};function J({opacity:e=1,radiusTop:t,radiusBottom:n,depthBuffer:r,color:i=`white`,distance:a=5,angle:o=.15,attenuation:c=5,anglePower:l=5}){let u=V.useRef(null),d=m(e=>e.size),f=m(e=>e.camera),p=m(e=>e.viewport.dpr),[h]=V.useState(()=>new q),[g]=V.useState(()=>new s);t=t===void 0?.1:t,n=n===void 0?o*7:n,_(()=>{h.uniforms.spotPosition.value.copy(u.current.getWorldPosition(g)),u.current.lookAt(u.current.parent.target.getWorldPosition(g))});let v=V.useMemo(()=>{let e=new j(t,n,a,128,64,!0);return e.applyMatrix4(new y().makeTranslation(0,-a/2,0)),e.applyMatrix4(new y().makeRotationX(-Math.PI/2)),e},[a,t,n]);return V.createElement(V.Fragment,null,V.createElement(`mesh`,{ref:u,geometry:v,raycast:()=>null},V.createElement(`primitive`,{object:h,attach:`material`,"uniforms-opacity-value":e,"uniforms-lightColor-value":i,"uniforms-attenuation-value":c,"uniforms-anglePower-value":l,"uniforms-depth-value":r,"uniforms-cameraNear-value":f.near,"uniforms-cameraFar-value":f.far,"uniforms-resolution-value":r?[d.width*p,d.height*p]:[0,0]})))}var Y=V.forwardRef(({opacity:e=1,radiusTop:t,radiusBottom:n,depthBuffer:r,color:i=`white`,distance:a=5,angle:o=.15,attenuation:s=5,anglePower:c=5,volumetric:l=!0,debug:u=!1,children:d,...f},p)=>{let m=V.useRef(null);return V.useImperativeHandle(p,()=>m.current,[]),V.createElement(`group`,null,u&&m.current&&V.createElement(`spotLightHelper`,{args:[m.current]}),V.createElement(`spotLight`,M({ref:m,angle:o,color:i,distance:a,castShadow:!0},f),l&&V.createElement(J,{debug:u,opacity:e,radiusTop:t,radiusBottom:n,depthBuffer:r,color:i,distance:a,angle:o,attenuation:s,anglePower:c})),d&&V.cloneElement(d,{spotlightRef:m,debug:u}))}),X=[{company:`TraceLabs`,role:`CTF Challenges Creator`,start:`Sep 2026`,end:`Present`,tags:[`CTF Design`,`Challenge Engineering`]},{company:`University of Texas at Austin`,role:`Regional SOC Analyst`,start:`Mar 2025`,end:`Present`,tags:[`Threat Detection`,`Incident Forensics`,`CDSA`,`PowerShell`,`Splunk`,`Bash`]},{company:`DevRev`,role:`Security Engineering Intern`,start:`Jan 2026`,end:`Aug 2026`,tags:[`AWS Lambda`,`Sandboxing`,`Agentic Workflows`,`Synthetic Data`]},{company:`Strauss Center for International Security and Law`,role:`Consultant`,start:`Aug 2025`,end:`May 2026`,tags:[`Vulnerability Assessment`,`HIPAA`,`Remediation`]},{company:`Real Life Data`,role:`Software Intern`,start:`May 2023`,end:`Sep 2023`,tags:[`Python`,`Data Pipelines`]}],Z=k(),Q=7,$=X.length;function ie(e){let t=X[e];return w((n,r,i)=>{let a=n.createLinearGradient(0,0,r,i);a.addColorStop(0,`#0b1a26`),a.addColorStop(1,`#05080d`),n.fillStyle=a,n.fillRect(0,0,r,i),n.strokeStyle=`rgba(56,225,255,0.07)`,n.lineWidth=1;for(let e=0;e<r;e+=32)n.beginPath(),n.moveTo(e,0),n.lineTo(e,i),n.stroke();for(let e=0;e<i;e+=32)n.beginPath(),n.moveTo(0,e),n.lineTo(r,e),n.stroke();n.fillStyle=`#8a97a5`,n.font=`500 26px "JetBrains Mono Variable", monospace`,n.fillText(`${t.start} – ${t.end}`.toUpperCase(),56,80),n.textAlign=`right`,n.fillStyle=t.end===`Present`?`#7cff6b`:`#8a97a5`,n.fillText(t.end===`Present`?`CURRENT`:`PAST ROLE`,r-56,80),n.textAlign=`left`,n.fillStyle=`#e8eef4`,n.fontStretch=`expanded`;let o=t.role.toUpperCase(),s=84;for(n.font=`800 ${s}px "Archivo Variable", sans-serif`;n.measureText(o).width>r-112&&s>40;)s-=4,n.font=`800 ${s}px "Archivo Variable", sans-serif`;n.fillText(o,56,i/2+10),n.fontStretch=`normal`,n.fillStyle=`#38e1ff`,n.font=`500 30px "JetBrains Mono Variable", monospace`;let c=t.company.length>46?t.company.slice(0,44)+`…`:t.company;n.fillText(c,56,i/2+70),n.fillStyle=`#8a97a5`,n.font=`500 24px "JetBrains Mono Variable", monospace`,n.fillText(t.tags.slice(0,3).join(`, `),56,i-60);for(let t=0;t<18;t++){let a=10+(t*37+e*11)%40;n.fillStyle=t%5==0?`rgba(56,225,255,0.9)`:`rgba(232,238,244,0.25)`,n.fillRect(r-56-252+t*14,i-60-a,8,a)}})}function ae({i:e,mobile:t}){let n=(0,V.useMemo)(()=>ie(e),[e]),r=(0,V.useRef)(null),i=e%2==0?-1:1,a=(0,V.useMemo)(()=>new s(t?0:2.9+i*.25,t?2.3:1.75,-e*Q),[e,i,t]);return _(({clock:n})=>{let i=n.elapsedTime+e;r.current.position.set(a.x,a.y+Math.sin(i*.8)*.08,a.z),r.current.rotation.y=(t?0:-.38)+Math.sin(i*.4)*.03}),(0,Z.jsxs)(`group`,{ref:r,children:[(0,Z.jsx)(G,{args:[3.4,2.2,.16],radius:.07,smoothness:4,castShadow:!0,children:(0,Z.jsx)(`meshPhysicalMaterial`,{color:`#cfe9ff`,transmission:.9,roughness:.35,thickness:.5,ior:1.45,clearcoat:.4,metalness:0,envMapIntensity:1.2})}),(0,Z.jsxs)(`lineSegments`,{"position-z":0,children:[(0,Z.jsx)(`edgesGeometry`,{args:[new S(3.42,2.22,.18)]}),(0,Z.jsx)(`lineBasicMaterial`,{color:`#9fe9ff`,transparent:!0,opacity:.55})]}),(0,Z.jsxs)(`mesh`,{"position-z":.09,children:[(0,Z.jsx)(`planeGeometry`,{args:[3.1,1.94]}),(0,Z.jsx)(`meshBasicMaterial`,{map:n,toneMapped:!1})]})]})}function oe(){let e=(0,V.useRef)(null);return(0,V.useLayoutEffect)(()=>{let t=new y;for(let n=0;n<16;n++){let r=4-n*3.2;t.makeTranslation(-5.96,2.2,r),e.current.setMatrixAt(n*2,t),t.makeTranslation(5.96,2.2,r),e.current.setMatrixAt(n*2+1,t)}e.current.instanceMatrix.needsUpdate=!0},[]),(0,Z.jsxs)(Z.Fragment,{children:[(0,Z.jsxs)(`instancedMesh`,{ref:e,args:[void 0,void 0,32],children:[(0,Z.jsx)(`boxGeometry`,{args:[.04,2.6,.08]}),(0,Z.jsx)(`meshBasicMaterial`,{color:[1.1,1.35,1.6],toneMapped:!1})]}),(0,Z.jsxs)(`mesh`,{position:[0,6.05,-12],children:[(0,Z.jsx)(`boxGeometry`,{args:[.06,.03,52]}),(0,Z.jsx)(`meshBasicMaterial`,{color:[1.4,1.8,2.2],toneMapped:!1})]})]})}function se(){let e=(0,V.useRef)(null);return(0,V.useLayoutEffect)(()=>{let t=new y;for(let n=0;n<40;n++)t.makeTranslation(-5.6,.04,6-n*1.25),e.current.setMatrixAt(n,t),t.makeTranslation(5.6,.04,6-n*1.25),e.current.setMatrixAt(40+n,t);e.current.instanceMatrix.needsUpdate=!0},[]),(0,Z.jsxs)(`instancedMesh`,{ref:e,args:[void 0,void 0,80],children:[(0,Z.jsx)(`sphereGeometry`,{args:[.035,8,8]}),(0,Z.jsx)(`meshBasicMaterial`,{color:[.6,2.4,3],toneMapped:!1})]})}function ce({section:e}){let{camera:t,size:n}=m(),r=E(e,`top top`,`bottom bottom`);T(.1);let i=(0,V.useMemo)(()=>new s,[]),a=n.width<800;return _(()=>{let e=6-D(r.current.value)*($-1+.4)*Q,n=t;t.position.set(a?0:-.4,a?1.9:1.75,e+(a?7.2:5.6)),i.set(a?0:1.15,a?1.7:1.55,e-4),t.lookAt(i),n.fov!==(a?62:42)&&(n.fov=a?62:42,n.updateProjectionMatrix())},0),(0,Z.jsxs)(Z.Fragment,{children:[(0,Z.jsx)(`color`,{attach:`background`,args:[`#0b0c0e`]}),(0,Z.jsx)(`fog`,{attach:`fog`,args:[`#0b0c0e`,6,26]}),(0,Z.jsx)(Y,{position:[-2.4,5.8,-3],"target-position":[-1.5,0,-6],angle:.42,penumbra:.6,distance:12,attenuation:7,anglePower:4,opacity:.45,intensity:60,color:`#eaf4ff`,castShadow:!0,"shadow-mapSize":[1024,1024]}),(0,Z.jsx)(Y,{position:[2.6,5.8,-17],angle:.42,penumbra:.6,distance:12,attenuation:7,anglePower:4,opacity:.45,intensity:60,color:`#eaf4ff`}),(0,Z.jsx)(`pointLight`,{position:[0,2.5,-($*Q)],intensity:40,color:`#38e1ff`,distance:30}),(0,Z.jsx)(`hemisphereLight`,{args:[`#2a2f36`,`#0b0c0e`,.55]}),(0,Z.jsxs)(I,{resolution:128,frames:1,children:[(0,Z.jsx)(P,{form:`rect`,intensity:2,position:[0,4,0],scale:[10,1,1],"rotation-x":Math.PI/2}),(0,Z.jsx)(P,{form:`rect`,intensity:1.2,color:`#38e1ff`,position:[-5,1,0],"rotation-y":Math.PI/2,scale:[20,.3,1]})]}),(0,Z.jsxs)(`mesh`,{position:[0,3,-12],children:[(0,Z.jsx)(`boxGeometry`,{args:[12,6.2,52]}),(0,Z.jsx)(`meshPhysicalMaterial`,{color:`#16181c`,metalness:0,roughness:.85,side:1})]}),(0,Z.jsxs)(`mesh`,{"rotation-x":-Math.PI/2,position:[0,0,-12],receiveShadow:!0,children:[(0,Z.jsx)(`planeGeometry`,{args:[12,52]}),(0,Z.jsx)(H,{blur:[300,80],resolution:512,mixBlur:1,mixStrength:40,roughness:1,depthScale:1.1,minDepthThreshold:.4,maxDepthThreshold:1.4,color:`#0d0f12`,metalness:.6,mirror:0})]}),(0,Z.jsx)(se,{}),(0,Z.jsx)(oe,{}),X.map((e,t)=>(0,Z.jsx)(ae,{i:t,mobile:a},t)),(0,Z.jsxs)(F,{multisampling:0,enableNormalPass:!1,children:[(0,Z.jsx)(L,{mipmapBlur:!0,luminanceThreshold:.85,intensity:.7}),(0,Z.jsx)(N,{offset:.25,darkness:.8})]})]})}export{ce as default};