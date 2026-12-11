import { fullscreenVert } from '@/gfx/shaders/fragments.glsl';
import { perfStore } from '@/lib/perf';

export type FragmentRenderer = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  u1f: (name: string, v: number) => void;
  u2f: (name: string, x: number, y: number) => void;
  u4fv: (name: string, v: Float32Array) => void;
  setTexture: (img: TexImageSource) => void;
  resize: (w: number, h: number) => void;
  render: () => void;
  isLost: () => boolean;
  dispose: () => void;
};

export type FragmentRendererOptions = {
  onContextLost?: () => void;
  onContextRestored?: () => void;
  loseContextOnDispose?: boolean;
};

const FULLSCREEN_TRI = new Float32Array([-1, -1, 3, -1, -1, 3]);

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) throw new Error('Shader allocation failed (context lost)');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile failed: ${log}`);
  }
  return s;
}

function buildProgram(gl: WebGLRenderingContext, frag: string): { program: WebGLProgram; buf: WebGLBuffer } {
  const vs = compile(gl, gl.VERTEX_SHADER, fullscreenVert);
  const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error('Program allocation failed');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? 'link failed';
    gl.deleteProgram(program);
    throw new Error(log);
  }

  gl.useProgram(program);
  const buf = gl.createBuffer();
  if (!buf) {
    gl.deleteProgram(program);
    throw new Error('Buffer allocation failed');
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, FULLSCREEN_TRI, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'aPos');
  if (loc >= 0) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }
  return { program, buf };
}

export function createFragmentRenderer(
  canvas: HTMLCanvasElement,
  frag: string,
  opts: FragmentRendererOptions = {},
): FragmentRenderer | null {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  if (!gl || gl.isContextLost()) return null;

  let program: WebGLProgram | null = null;
  let buf: WebGLBuffer | null = null;
  try {
    const built = buildProgram(gl, frag);
    program = built.program;
    buf = built.buf;
  } catch (e) {
    console.warn(e);
    if (opts.loseContextOnDispose !== false) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    return null;
  }

  const cache = new Map<string, WebGLUniformLocation | null>();
  const U = (n: string) => {
    if (!program) return null;
    if (!cache.has(n)) cache.set(n, gl.getUniformLocation(program, n));
    return cache.get(n) ?? null;
  };

  let texture: WebGLTexture | null = null;
  let lastTexImg: TexImageSource | null = null;
  let lastWidth = canvas.width;
  let lastHeight = canvas.height;
  let lost = false;
  let disposed = false;

  const uploadTexture = (img: TexImageSource) => {
    if (disposed || lost || gl.isContextLost()) return;
    texture = texture ?? gl.createTexture();
    if (!texture) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const loc = U('uTex');
    if (loc) gl.uniform1i(loc, 0);
  };

  const onContextLost = (ev: Event) => {
    ev.preventDefault();
    if (disposed || lost) return;
    lost = true;
    program = null;
    buf = null;
    texture = null;
    cache.clear();
    opts.onContextLost?.();
  };

  const onContextRestored = () => {
    if (disposed || gl.isContextLost()) return;
    try {
      const rebuilt = buildProgram(gl, frag);
      program = rebuilt.program;
      buf = rebuilt.buf;
      cache.clear();
      lost = false;
      if (lastWidth > 0 && lastHeight > 0) {
        if (canvas.width !== lastWidth || canvas.height !== lastHeight) {
          canvas.width = lastWidth;
          canvas.height = lastHeight;
        }
        gl.viewport(0, 0, lastWidth, lastHeight);
      }
      if (lastTexImg) uploadTexture(lastTexImg);
      opts.onContextRestored?.();
    } catch (e) {
      console.warn('WebGL context restore failed', e);
      lost = true;
    }
  };

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);
  perfStore.trackContext('webgl', 1);

  return {
    gl,
    canvas,
    u1f(n, v) {
      if (disposed || lost || gl.isContextLost()) return;
      const loc = U(n);
      if (loc) gl.uniform1f(loc, v);
    },
    u2f(n, x, y) {
      if (disposed || lost || gl.isContextLost()) return;
      const loc = U(n);
      if (loc) gl.uniform2f(loc, x, y);
    },
    u4fv(n, v) {
      if (disposed || lost || gl.isContextLost()) return;
      const loc = U(n);
      if (loc) gl.uniform4fv(loc, v);
    },
    setTexture(img) {
      lastTexImg = img;
      uploadTexture(img);
    },
    resize(w, h) {
      lastWidth = w;
      lastHeight = h;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (disposed || lost || gl.isContextLost()) return;
      gl.viewport(0, 0, w, h);
    },
    render() {
      if (disposed || lost || gl.isContextLost()) return;
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    isLost() {
      return lost || gl.isContextLost();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      perfStore.trackContext('webgl', -1);
      if (!lost && !gl.isContextLost()) {
        if (program) gl.deleteProgram(program);
        if (buf) gl.deleteBuffer(buf);
        if (texture) gl.deleteTexture(texture);
        if (opts.loseContextOnDispose !== false) {
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
      }
      program = null;
      buf = null;
      texture = null;
      lastTexImg = null;
      cache.clear();
    },
  };
}
