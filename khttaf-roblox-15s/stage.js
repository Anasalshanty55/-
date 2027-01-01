// renderer + depth-of-field + studio reflections, shared by the gallery and the film
import * as THREE from 'three';
export function createStage(W, H, canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(W, H);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping;

  // same soft studio panels the approved KHTTAF stills use
  const es = new THREE.Scene(); es.background = new THREE.Color(0x3b4256);
  for (const [w, h, pos, col, k] of [[6, 3, [-4, 9, .8], 0xffffff, 2.2], [1.2, 7, [8, 1, -4], 0xbcd4ff, 2.6], [1.2, 7, [-8, 0, -4], 0xbcd4ff, 1.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); es.add(m);
  }
  const env = new THREE.PMREMGenerator(r).fromScene(es, .03).texture;

  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  rt.depthTexture = new THREE.DepthTexture(W, H);
  const post = new THREE.ShaderMaterial({
    uniforms: { map: { value: rt.texture }, depth: { value: rt.depthTexture }, near: { value: 1 }, far: { value: 300 }, focus: { value: 20 }, amount: { value: 0 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D map, depth; uniform float near, far, focus, amount; uniform vec2 px; varying vec2 vUv;
      float coc(vec2 u){ float z = near*far/(far - texture2D(depth,u).x*(far-near)); float d = (z-focus)/z; return min(abs(d)*amount, 22.); }
      void main(){
        float c = coc(vUv); vec3 sum = texture2D(map,vUv).rgb; float w = 1.;
        if (c > .8) for (int i=0;i<28;i++){ float a=float(i)*2.39996, rr=sqrt((float(i)+.5)/28.); vec2 u=vUv+vec2(cos(a),sin(a))*rr*c*px;
          float k = clamp(coc(u)/max(c*rr,1.), .05, 1.); sum += texture2D(map,u).rgb*k; w+=k; }
        vec2 q = vUv-.5; gl_FragColor = vec4(sum/w * (1.-.28*dot(q,q)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const quad = new THREE.Scene(); quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // wraps a place in its own scene with painted sky and fog
  function scene(place) {
    const s = new THREE.Scene(), u = place.userData;
    const c = document.createElement('canvas'); c.width = 4; c.height = 512;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, u.sky[0]); gr.addColorStop(.3, u.sky[1]); gr.addColorStop(.52, u.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
    s.background = new THREE.CanvasTexture(c); s.background.colorSpace = THREE.SRGBColorSpace;
    s.fog = new THREE.Fog(u.fog.color, u.fog.near, u.fog.far);
    s.environment = env; s.environmentIntensity = .5;
    s.add(place); return s;
  }
  function render(s, cam, { focus = 20, amount = 0, exposure = 1 } = {}) {
    r.toneMappingExposure = exposure;
    r.setRenderTarget(rt); r.render(s, cam); r.setRenderTarget(null);
    Object.assign(post.uniforms.near, { value: cam.near }); post.uniforms.far.value = cam.far;
    post.uniforms.focus.value = focus; post.uniforms.amount.value = amount * W / 1080;
    r.render(quad, qcam);
  }
  return { renderer: r, scene, render };
}
