// Généré par scripts/optimize-images.mjs : ne pas modifier à la main.
// Miniatures WebP de 16 px de large servant de placeholder flou (next/image `blurDataURL`).
export const IMAGE_PLACEHOLDERS: Readonly<Record<string, string>> = {
  '/images/earth-2046.webp':
    'data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAADwAQCdASoQAAkAA4BaJQBOgCPwHmcCfAAA/vTAA/WA4dW+t8LOxRgmE04NbKYQH+79Qcy7DQ/mc7Z1cnWKz0QAcnXUl976JlSRAAQd4IinoGgA',
  '/images/illustration-mrna.webp':
    'data:image/webp;base64,UklGRjIAAABXRUJQVlA4ICYAAABwAQCdASoQAAkAA4BaJZQCdAFAAAD+8vYzK/CLdPtJzETNEyygAA==',
  '/images/portrait-students.webp':
    'data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAAAwAgCdASoQAAkAA4BaJZACdAYstnBgPMw1QAD8IxuO7LwNBSnTVzz7ziuBGCiH8moU2XFqdVmnKUDXj8R1G3QvdZZ2AT7bBczCJiJj0aaliLvrETsOAAAA',
  '/images/portrait-teacher.webp':
    'data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAADQAQCdASoQAAkAA4BaJYgCdADbrIrqQAD8MOzHQgPMx8y61enndw1MAZiefWeqXh5VSMKdhf7ev6FuHWgL4ggEK1INRtbs9hOWsmJz2NgnQC0CEZypW2AA',
  '/images/room-aqua.webp':
    'data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAACwAQCdASoQAAkAA4BaJZgAApMVHThQAP724J98nJ2OcJTjqgaWad9SRdkhyd4g76Klq92UiDfvUilpYZFl/7TIOhkxOgAA',
  '/images/room-energia.webp':
    'data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAAAQAgCdASoQAAkAA4BaJYgCdAELhZ8htIwAAP72r79+/KxSi+2q4budmPHH4F0WFgJBwloB8ISMFglvWFluyK3+7VxOulbaBcAgyLWX9avn+4uG3b0bhpDhJ2qoAAAA',
  '/images/room-gaia.webp':
    'data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADQAQCdASoQAAkAA4BaJYwCw7Dw1x7GwAD+9qykTxWaGY3DU2I6wrFmhk6Y6iRH7PpLQ9tjuHvEWxgA',
  '/images/room-humania.webp':
    'data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAABQAgCdASoQAAkAA4BaJbACdAYrdq/9IcARaQgA/vMOSVJlx8no0OqBSEvL62yhWN6dIlIuUIfsur6tJP7T2J+P45sN0HlmOTuqoVHg3K6CzUVuXgC5+QfqLQ6NzEWh8XMDt+NKAAA=',
  '/images/room-nexus.webp':
    'data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADwAQCdASoQAAkAA4BaJZACdAD2H8VUXUAA/vbuqmtbpAq9eRvGRWmAVfknhblw4LY1Z4J8Ti3/gCqD8L+UZj+AHtbXs744AAA=',
  '/images/room-vita.webp':
    'data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAAAwAgCdASoQAAkAA4BaJYwCdIExGSbmLVCxgAD++FVBbsPWKKBo/b5RyDHJyDKV0QYPJXEWTxxBhtbH6vEyHNv3bdCb1FcqhuhAAA==',
}

/** Propriétés next/image d'un placeholder flou, ou aucune si l'image n'en a pas. */
export function blurProps(src: string): { placeholder: 'blur'; blurDataURL: string } | Record<string, never> {
  const blurDataURL = IMAGE_PLACEHOLDERS[src]
  return blurDataURL ? { placeholder: 'blur', blurDataURL } : {}
}
