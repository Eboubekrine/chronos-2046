/** Détecte WebGL sans rien télécharger : crée un contexte jetable puis le libère. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(window.WebGLRenderingContext && gl)
  } catch {
    return false
  }
}
