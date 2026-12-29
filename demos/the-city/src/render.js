class Renderer {
  constructor(canvas) {
    this.canvas = canvas
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })
    gl.getExtension('EXT_color_buffer_float')
    this.pScene = this.program(VS, FS_SCENE)
    this.pShadow = this.program(VS, FS_SHADOW)
    this.pInk = this.program(VS_QUAD, FS_INK)
    this.meshes = SHAPES.map(s => ({ ...this.mesh(MESHES[s]()), round: ROUND[s] || 0 }))
    this.empty = gl.createVertexArray()
    this.S = 4096
    this.shadowTex = this.texture(this.S, this.S, gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT)
    this.shadowFB = this.target([], this.shadowTex)
  }

  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram()
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(t)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i)
      u[name] = gl.getUniformLocation(p, name)
    }
    return { p, u }
  }

  texture(w, h, inner, fmt, type) {
    const gl = this.gl, t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null)
    for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.NEAREST)
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE)
    return t
  }

  target(colors, depth) {
    const gl = this.gl, f = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    colors.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0))
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
    gl.drawBuffers(colors.map((_, i) => gl.COLOR_ATTACHMENT0 + i))
    return f
  }

  mesh(verts) {
    const gl = this.gl, vao = gl.createVertexArray(), inst = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, inst)
    for (let i = 0; i < 5; i++) {
      gl.enableVertexAttribArray(i + 2)
      gl.vertexAttribPointer(i + 2, i < 4 ? 3 : 2, gl.FLOAT, false, 56, i * 12)
      gl.vertexAttribDivisor(i + 2, 1)
    }
    return { vao, inst, verts: verts.length / 6, count: 0 }
  }

  resize(w, h) {
    const gl = this.gl, ss = 2
    if (this.w === w * ss && this.h === h * ss) return
    this.canvas.width = w
    this.canvas.height = h
    this.w = w * ss
    this.h = h * ss
    this.geo = this.texture(this.w, this.h, gl.RGBA32F, gl.RGBA, gl.FLOAT)
    this.ink = this.texture(this.w, this.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE)
    this.sceneFB = this.target([this.geo, this.ink], this.texture(this.w, this.h, gl.DEPTH_COMPONENT32F, gl.DEPTH_COMPONENT, gl.FLOAT))
    this.outTex = this.texture(this.w, this.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE)
    this.outFB = this.target([this.outTex])
  }

  load(scene) {
    const gl = this.gl
    this.scene = scene
    Object.values(scene.world.parts).forEach((list, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshes[i].inst)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW)
      this.meshes[i].count = list.length / 14
    })
  }

  geometry(prog, vp) {
    const gl = this.gl
    gl.uniformMatrix4fv(prog.u.uVP, false, vp)
    this.meshes.forEach(m => {
      gl.uniform1i(prog.u.uRound, m.round)
      gl.bindVertexArray(m.vao)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, m.verts, m.count)
    })
  }

  draw({ paper, black, spot }) {
    const { gl, scene: s, w, h } = this
    const fwd = norm(sub(s.target, s.eye)), light = norm(s.light)
    const [c, rad] = s.shadow
    const lightVP = matMul(ortho(rad, rad, 0, rad * 4), lookAt(add(c, light, rad * 2), c))
    const proj = s.ortho ? ortho(s.ortho * w / h, s.ortho, 0, 1500, s.shear, 200) : perspective(s.fov, w / h, 0.5, 3000)
    const vp = matMul(proj, lookAt(s.eye, s.target))

    gl.enable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFB)
    gl.viewport(0, 0, this.S, this.S)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(this.pShadow.p)
    this.geometry(this.pShadow, lightVP)

    let { p, u } = this.pScene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFB)
    gl.viewport(0, 0, w, h)
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0])
    gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1])
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(p)
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex)
    gl.uniformMatrix4fv(u.uLightVP, false, lightVP)
    gl.uniform3fv(u.uLight, light)
    gl.uniform3fv(u.uEye, s.eye)
    gl.uniform3fv(u.uFwd, fwd)
    gl.uniform1f(u.uFog, s.fog)
    gl.uniform1f(u.uFogStart, s.fogStart || 0)
    gl.uniform1f(u.uMist, s.mist ?? -1e6)
    gl.uniform1f(u.uContrast, s.contrast ?? 1.3)
    gl.uniform1f(u.uTexel, 2 * rad / this.S)
    gl.uniform1f(u.uHatch, h / 400)
    gl.uniform1i(u.uOrtho, s.ortho ? 1 : 0)
    gl.uniform1f(u.uMess, s.world.mess)
    gl.uniform1f(u.uPix, 2 * (s.ortho || Math.tan(s.fov * Math.PI / 360)) / h)
    this.geometry(this.pScene, vp)

    ;({ p, u } = this.pInk)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.outFB)
    gl.useProgram(p)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.ink)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.geo)
    gl.uniform1i(u.uInk, 1)
    gl.uniform2f(u.uRes, w, h)
    gl.uniform3fv(u.uPaper, paper)
    gl.uniform3fv(u.uBlack, black)
    gl.uniform3fv(u.uSpot, spot)
    gl.uniform1i(u.uOrtho, s.ortho ? 1 : 0)
    gl.uniform1f(u.uLine, h / 1100)
    gl.uniform1f(u.uMess, s.world.mess)
    gl.uniform1f(u.uDot, h / 430)
    gl.bindVertexArray(this.empty)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.outFB)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null)
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w / 2, h / 2, gl.COLOR_BUFFER_BIT, gl.LINEAR)
  }
}

function matMul(a, b) {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
  return o
}

function lookAt(eye, to) {
  const z = norm(sub(eye, to)), x = norm(cross([0, 1, 0], z)), y = cross(z, x)
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
}

function perspective(fov, aspect, n, f) {
  const t = 1 / Math.tan(fov * Math.PI / 360)
  return [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + f) / (n - f), -1, 0, 0, 2 * n * f / (n - f), 0]
}

// shear pivots on the plane at `mid`
function ortho(w, h, n, f, [sx, sy] = [0, 0], mid = 0) {
  return [1 / w, 0, 0, 0, 0, 1 / h, 0, 0, sx / w, sy / h, -2 / (f - n), 0, sx * mid / w, sy * mid / h, -(f + n) / (f - n), 1]
}
