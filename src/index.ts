import * as GCodePreview from 'gcode-preview'

// Options passed through to gcode-preview, with the way their attribute value is parsed.
const OPTIONS = {
  backgroundColor: 'string',
  extrusionColor: 'string', // or a JSON array of colors
  lastSegmentColor: 'string',
  topLayerColor: 'string',
  travelColor: 'string',
  debug: 'boolean',
  disableGradient: 'boolean',
  renderExtrusion: 'boolean',
  renderTravel: 'boolean',
  renderTubes: 'boolean',
  startLayer: 'number',
  endLayer: 'number',
  extrusionWidth: 'number',
  lineHeight: 'number',
  lineWidth: 'number',
  minLayerThreshold: 'number',
  buildVolume: 'json',
  devMode: 'json',
  initialCameraPosition: 'json',
  nonTravelMoves: 'json',
  toolColors: 'json',
} as const

const CSS = `
:host { display: block; height: 400px; position: relative; }
:host(:fullscreen) { height: 100vh; background: #000; }
.wrap { display: flex; flex-direction: column; width: 100%; height: 100%; }
canvas { display: block; flex: 1; min-height: 0; width: 100%; touch-action: none; }
.bar { display: flex; flex-wrap: wrap; gap: .4rem 1rem; align-items: center; justify-content: center;
       padding: .4rem; background: #222; color: #fff; font-size: .85em; }
.bar[hidden] { display: none; }
.bar label { display: inline-flex; align-items: center; gap: .3rem; }
.bar button { font: inherit; color: inherit; background: #444; border: 1px solid #888; border-radius: 4px;
              padding: .15rem .6rem; cursor: pointer; }
.bar :focus-visible { outline: 2px solid #4af; outline-offset: 2px; }
.msg { position: absolute; inset: 0; margin: 0; display: flex; align-items: center; justify-content: center;
       padding: 1rem; text-align: center; color: #c00; pointer-events: none; }
.msg:empty { display: none; }
`

class GCodePreviewElement extends HTMLElement {
  // HTML lowercases attribute names, so they are observed in lower case
  static observedAttributes = [
    'code',
    'src',
    'animate',
    'controls',
    ...Object.keys(OPTIONS).map((name) => name.toLowerCase()),
  ]

  private root = this.attachShadow({ mode: 'open' })
  private canvas = document.createElement('canvas')
  private bar = document.createElement('div')
  private msg = document.createElement('p')
  private preview?: GCodePreview.WebGLPreview
  private gcode = ''
  private loadId = 0
  private scheduled = false
  private resizer = new ResizeObserver(() => this.preview?.resize())

  constructor() {
    super()
    const wrap = document.createElement('div')
    wrap.className = 'wrap'
    this.bar.className = 'bar'
    this.bar.hidden = true
    this.msg.className = 'msg'
    this.msg.setAttribute('role', 'status')
    wrap.append(this.canvas, this.bar)
    this.root.innerHTML = `<style>${CSS}</style>`
    this.root.append(wrap, this.msg)

    // keep arrow keys on the sliders from switching LiaScript slides
    this.root.addEventListener('keydown', (e) => e.stopPropagation())
    this.bar.addEventListener('input', (e) => this.onInput(e.target as HTMLInputElement))
    this.bar.addEventListener('click', (e) => this.onClick(e.target as HTMLElement))
    this.addEventListener('fullscreenchange', () => {
      const button = this.bar.querySelector('button[name="fullscreen"]')
      if (button) button.textContent = this.fullscreenLabel()
    })
    this.addEventListener('dragover', (e) => {
      if (this.flag('allowDragNDrop')) e.preventDefault()
    })
    this.addEventListener('drop', (e) => this.onDrop(e))
  }

  connectedCallback() {
    this.schedule()
  }

  disconnectedCallback() {
    this.destroy()
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null) {
    if (oldValue !== newValue) this.schedule()
  }

  // collect all attribute changes of one task into a single rebuild
  private schedule() {
    if (this.scheduled) return
    this.scheduled = true
    queueMicrotask(() => {
      this.scheduled = false
      if (this.isConnected) this.load()
    })
  }

  private async load() {
    const id = ++this.loadId
    const src = this.getAttribute('src')

    if (!src) {
      this.gcode = this.getAttribute('code') ?? ''
      this.build()
      return
    }

    this.show('Loading ' + src + ' …')
    try {
      const response = await fetch(src)
      if (!response.ok) throw new Error(response.status + ' ' + response.statusText)
      const text = await response.text()
      if (id !== this.loadId) return // a newer load has started
      this.gcode = text
      this.build()
    } catch (e) {
      if (id === this.loadId) this.fail(`Could not load ${src}: ${(e as Error).message}`)
    }
  }

  private build() {
    this.destroy()

    if (!this.gcode.trim()) {
      this.fail('No G-code given')
      return
    }

    // a fresh canvas each time, a canvas whose context was released cannot be reused
    const canvas = document.createElement('canvas')
    canvas.setAttribute('role', 'img')
    canvas.setAttribute(
      'aria-label',
      this.getAttribute('aria-label') || '3D preview of the G-code toolpath, drag to rotate, scroll to zoom'
    )
    this.canvas.replaceWith(canvas)
    this.canvas = canvas
    this.resizer.observe(canvas)

    try {
      this.preview = GCodePreview.init({ ...this.options(), canvas })
    } catch (e) {
      this.fail('Could not start the 3D preview (WebGL): ' + (e as Error).message)
      return
    }

    this.show('')

    if (this.flag('animate') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.preview.parser.parseGCode(this.gcode)
      this.renderBar()
      this.animate()
    } else {
      this.preview.processGCode(this.gcode)
      this.renderBar()
    }
  }

  private async animate() {
    const preview = this.preview
    if (!preview) return
    this.bar.inert = true
    // about 50 frames, whatever the number of layers
    await preview.renderAnimated(Math.ceil(preview.layers.length / 50))
    if (preview !== this.preview) return
    this.bar.inert = false
    this.renderBar()
  }

  private destroy() {
    this.resizer.disconnect()
    this.loadId++
    if (!this.preview) return
    this.preview.dispose()
    // free the WebGL context now, browsers allow only a few at a time
    this.preview.renderer.forceContextLoss()
    this.preview = undefined
  }

  private options() {
    const options: Record<string, unknown> = {}
    for (const [name, kind] of Object.entries(OPTIONS)) {
      const value = this.getAttribute(name)
      if (value === null) continue
      try {
        if (kind === 'json' || value.trim().startsWith('[')) options[name] = JSON.parse(value)
        else if (kind === 'boolean') options[name] = this.flag(name)
        else if (kind === 'number') {
          if (isNaN(parseFloat(value))) throw new Error('not a number')
          options[name] = parseFloat(value)
        } else options[name] = value
      } catch (e) {
        console.warn(`gcode-preview: invalid value for ${name}:`, value, (e as Error).message)
      }
    }
    return options
  }

  private renderBar() {
    const p = this.preview
    if (!p || this.getAttribute('controls') === 'false') {
      this.bar.hidden = true
      return
    }

    const n = p.layers.length
    const end = Math.min(p.endLayer ?? n, n)
    const start = Math.min(p.startLayer ?? 1, end)

    this.bar.hidden = false
    this.bar.innerHTML = `
      <label>Start layer <input name="startLayer" type="range" min="1" max="${n}" value="${start}" ${p.singleLayerMode ? 'disabled' : ''}></label>
      <label>End layer <input name="endLayer" type="range" min="1" max="${n}" value="${end}"></label>
      <output aria-live="polite"></output>
      ${this.checkbox('renderExtrusion', 'Extrusion', p.renderExtrusion)}
      ${this.checkbox('renderTravel', 'Travel', p.renderTravel)}
      ${this.checkbox('renderTubes', 'Tubes', p.renderTubes)}
      ${this.checkbox('singleLayerMode', 'Single layer', p.singleLayerMode)}
      <button type="button" name="animate">▶ Animate</button>
      <button type="button" name="reset">Reset view</button>
      <button type="button" name="fullscreen">${this.fullscreenLabel()}</button>`
    this.updateStatus()
  }

  private fullscreenLabel() {
    return document.fullscreenElement === this ? 'Exit fullscreen' : 'Fullscreen'
  }

  private checkbox(name: string, label: string, checked: boolean) {
    return `<label><input name="${name}" type="checkbox" ${checked ? 'checked' : ''}> ${label}</label>`
  }

  private updateStatus() {
    const p = this.preview
    const output = this.bar.querySelector('output')
    if (!p || !output) return
    const n = p.layers.length
    const end = Math.min(p.endLayer ?? n, n)
    output.textContent = p.singleLayerMode
      ? `Layer ${end} of ${n}`
      : `Layers ${Math.min(p.startLayer ?? 1, end)}–${end} of ${n}`
  }

  private onInput(input: HTMLInputElement) {
    const p = this.preview
    if (!p) return

    if (input.type === 'checkbox') {
      ;(p as any)[input.name] = input.checked
      if (input.name === 'singleLayerMode') this.slider('startLayer').disabled = input.checked
    } else {
      const value = parseInt(input.value)
      ;(p as any)[input.name] = value
      // keep start <= end by moving the other slider along
      const other = this.slider(input.name === 'startLayer' ? 'endLayer' : 'startLayer')
      if (input.name === 'startLayer' ? value > +other.value : value < +other.value) {
        other.value = input.value
        ;(p as any)[other.name] = value
      }
    }

    p.render()
    this.updateStatus()
  }

  private slider(name: string) {
    return this.bar.querySelector(`input[name="${name}"]`) as HTMLInputElement
  }

  private onClick(target: HTMLElement) {
    const button = target.closest('button')
    const p = this.preview
    if (!button || !p) return

    switch (button.name) {
      case 'animate':
        this.animate()
        break
      case 'reset':
        p.controls.reset()
        break
      case 'fullscreen':
        if (document.fullscreenElement) document.exitFullscreen()
        else this.requestFullscreen().catch((e) => console.warn('gcode-preview:', e.message))
        break
    }
  }

  private async onDrop(e: DragEvent) {
    const file = e.dataTransfer?.files[0]
    if (!this.flag('allowDragNDrop') || !file) return
    e.preventDefault()
    this.gcode = await file.text()
    this.build()
  }

  // boolean attribute: present and not "false"
  private flag(name: string) {
    const value = this.getAttribute(name)
    return value !== null && value !== 'false'
  }

  private show(text: string) {
    this.msg.textContent = text
  }

  private fail(text: string) {
    this.destroy()
    this.bar.hidden = true
    this.show(text)
    console.warn('gcode-preview:', text)
  }
}

customElements.define('gcode-preview', GCodePreviewElement)
