<!--
author:   André Dietrich

email:    LiaScript@web.de

version:  0.1.2

language: en

narrator: UK English Male

comment:  Interactive 3D previews of G-code toolpaths (3D printing, CNC) in LiaScript: static previews, editable live code, and large files loaded from a URL.

script:   ./dist/index.js

attribute: [gcode-preview](https://github.com/xyz-tools/gcode-preview)
           by Remco Veldkamp is licensed under [MIT](https://opensource.org/licenses/MIT)

@GCODE.preview: @GCODE.previewWithParams(style="height: 60vh",```@0```)

@GCODE.previewWithParams
<script run-once="true" modify="false" style="display: block">
const code = `@'1`.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
`HTML: <gcode-preview @0 code="${code}"></gcode-preview>`
</script>
@end

@GCODE.eval: @GCODE.evalWithParams(animate)

@GCODE.evalWithParams
<script>
const code = `@'input`.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
console.html(`<gcode-preview @0 style="height: calc(max(20rem, 40vh) - 4.5rem)" code="${code}"></gcode-preview>`)
"LIA: stop"
</script>
@end

@GCODE.load.preview: @GCODE.load.previewWithParams(style="height: 60vh",@0)

@GCODE.load.previewWithParams: <gcode-preview @0 src="@1"></gcode-preview>

@GCODE.load.eval
<script style="display: block" modify="false" run-once="true">
fetch("@0")
  .then((response) => {
    if (!response.ok) throw new Error(response.status + " " + response.statusText)
    return response.text()
  })
  .then((text) => send.liascript("``` gcode\n" + text + "\n```\n@GCODE.eval\n"))
  .catch((e) => send.lia("HTML: <span style='color: red'>Could not load <a href='@0'>@0</a>: " + e.message + "</span>"))
"loading: @0"
</script>
@end
-->

# GCode-Preview for LiaScript

    --{{0}}--
GCode-Preview is a LiaScript template that shows G-code files as interactive 3D previews directly within your LiaScript courses.
It wraps the [gcode-preview](https://github.com/xyz-tools/gcode-preview) library.

      {{1}}
What is G-code? https://en.wikipedia.org/wiki/G-code

    --{{1}}--
G-code is the language that controls CNC machines, such as milling machines, lathes, 3D printers and laser cutters.
Its commands tell the motors where to move, how fast, and how much material to extrude.

    --{{2}}--
This template offers the following features:

      {{2}}
- **Static previews** of G-code written in a code block.
- **Live coding**: learners edit the G-code and run it again.
- **Large files** loaded from a URL instead of pasted into the Markdown.
- **Controls** to step through layers, toggle travel moves, show tubes, replay the print, reset the view and go fullscreen.

      --{{3}}--
There are three ways to use this template.
The easiest way is to use the import statement with the URL of the raw README of the main branch or of a fixed version.
You can also copy the definitions from the last slide into the header of your own document, or clone this project and change it as you wish.

      {{3}}
1. Load the macros via

   `import: https://raw.githubusercontent.com/LiaTemplates/gcode-preview/main/README.md`

   or use a specific version, so your course stays stable:

   `import: https://raw.githubusercontent.com/LiaTemplates/gcode-preview/0.1.2/README.md`

2. Copy the definitions into your project.

3. Clone this repository on GitHub.


## `@GCODE.preview`

    --{{0}}--
To preview an example, add the macro `@GCODE.preview` to the head of a code block.
The code is shown and visualized.

```` markdown
``` gcode @GCODE.preview
G21 ; millimeters
G90 ; absolute positioning
G92 E0
G0 X80 Y80 Z0.3 ; layer 1
G1 X120 Y80 E2.00
...
```
````

``` gcode @GCODE.preview
G21 ; millimeters
G90 ; absolute positioning
G92 E0
G0 X80 Y80 Z0.3 ; layer 1
G1 X120 Y80 E2.00
G1 X120 Y120 E4.00
G1 X80 Y120 E6.00
G1 X80 Y80 E8.00
G0 X81.5 Y81.5 Z0.6 ; layer 2
G1 X118.5 Y81.5 E9.85
G1 X118.5 Y118.5 E11.70
G1 X81.5 Y118.5 E13.55
G1 X81.5 Y81.5 E15.40
G0 X83 Y83 Z0.9 ; layer 3
G1 X117 Y83 E17.10
G1 X117 Y117 E18.80
G1 X83 Y117 E20.50
G1 X83 Y83 E22.20
G0 X84.5 Y84.5 Z1.2 ; layer 4
G1 X115.5 Y84.5 E23.75
G1 X115.5 Y115.5 E25.30
G1 X84.5 Y115.5 E26.85
G1 X84.5 Y84.5 E28.40
G0 X86 Y86 Z1.5 ; layer 5
G1 X114 Y86 E29.80
G1 X114 Y114 E31.20
G1 X86 Y114 E32.60
G1 X86 Y86 E34.00
G0 X87.5 Y87.5 Z1.8 ; layer 6
G1 X112.5 Y87.5 E35.25
G1 X112.5 Y112.5 E36.50
G1 X87.5 Y112.5 E37.75
G1 X87.5 Y87.5 E39.00
```


## `@GCODE.previewWithParams`

    --{{0}}--
For more control over the visualization, use `@GCODE.previewWithParams`.
Its parameter is a list of HTML attributes for the preview element.

```` markdown
``` gcode @GCODE.previewWithParams(style="height: 200px")
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
G0 X100 Y100 Z20.2
G1 X42 Y42 E10
```
````

``` gcode @GCODE.previewWithParams(style="height: 200px")
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
G0 X100 Y100 Z20.2
G1 X42 Y42 E10
```

    --{{1}}--
You can pass most of the library's options as attributes, see the next slide.

      {{1}}
```` markdown
``` gcode @GCODE.previewWithParams(style="height: 200px" backgroundColor="green" renderTravel renderTubes lineWidth="5" lineHeight="5" controls="false")
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
G0 X100 Y100 Z20.2
G1 X42 Y42 E10
```
````

      {{1}}
``` gcode @GCODE.previewWithParams(style="height: 200px" backgroundColor="green" renderTravel renderTubes lineWidth="5" lineHeight="5" controls="false")
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
G0 X100 Y100 Z20.2
G1 X42 Y42 E10
```


## Attributes

    --{{0}}--
These attributes work with every macro that takes parameters, and with the `gcode-preview` element itself.
A boolean attribute is on when it is present, like `renderTravel`, and off when it is missing or set to `"false"`.

> A macro parameter that contains a `,` or `)`, like most JSON values, has to be put into backticks:
> ``@GCODE.previewWithParams(`buildVolume='{"x": 200, "y": 200, "z": 50}' renderTravel`)``

**Of this template**

| Attribute        | Value                     | Effect                                                         |
| ---------------- | ------------------------- | -------------------------------------------------------------- |
| `code`           | G-code                    | the G-code to show                                             |
| `src`            | URL                       | load the G-code from a file instead                            |
| `animate`        | boolean                   | build the print up layer by layer (off with "reduce motion")   |
| `controls`       | `"false"`                 | hide the control bar                                           |
| `allowDragNDrop` | boolean                   | learners can drop a `.gcode` file onto the preview             |
| `aria-label`     | text                      | accessible description of the 3D view for screen readers      |
| `style`          | CSS                       | size of the element, default `height: 400px` and full width    |

**Of the [gcode-preview](https://github.com/xyz-tools/gcode-preview) library**

| Attribute               | Value                                              |
| ----------------------- | -------------------------------------------------- |
| `backgroundColor`       | color                                              |
| `extrusionColor`        | color, or a JSON array of colors per tool          |
| `travelColor`           | color                                              |
| `topLayerColor`         | color                                              |
| `lastSegmentColor`      | color                                              |
| `toolColors`            | JSON, e.g. `'{"0": "red", "1": "blue"}'`           |
| `renderExtrusion`       | boolean, default on                                |
| `renderTravel`          | boolean                                            |
| `renderTubes`           | boolean, volumetric rendering (experimental)       |
| `disableGradient`       | boolean                                            |
| `startLayer`            | number, first layer shown (from 1)                 |
| `endLayer`              | number, last layer shown                           |
| `lineWidth`             | number                                             |
| `lineHeight`            | number                                             |
| `extrusionWidth`        | number                                             |
| `minLayerThreshold`     | number                                             |
| `buildVolume`           | JSON, e.g. `'{"x": 200, "y": 200, "z": 180}'`      |
| `initialCameraPosition` | JSON, e.g. `'[0, 400, 450]'`                       |
| `nonTravelMoves`        | JSON array of G-codes, e.g. `'["G0"]'`             |
| `debug`                 | boolean                                            |
| `devMode`               | JSON, developer GUI of the library                 |


## Controls

    --{{0}}--
Below each preview there is a control bar.
All of it works with the keyboard: the arrow keys move the sliders and do not switch the slide.

- **Start layer / End layer**: show only a range of layers.
- **Extrusion / Travel**: show the printed lines and the travel moves.
- **Tubes**: draw the lines as volumetric tubes.
- **Single layer**: show only the end layer.
- **▶ Animate**: replay the print layer by layer.
- **Reset view**: back to the initial camera position.
- **Fullscreen**: show the preview on the whole screen.

With the mouse, drag to rotate, right-drag to pan and scroll to zoom.

``` gcode @GCODE.previewWithParams(`style="height: 300px" buildVolume='{"x": 200, "y": 200, "z": 50}' renderTravel animate`)
G21 ; millimeters
G90 ; absolute positioning
G92 E0
G0 X80 Y80 Z0.3 ; layer 1
G1 X120 Y80 E2.00
G1 X120 Y120 E4.00
G1 X80 Y120 E6.00
G1 X80 Y80 E8.00
G0 X81.5 Y81.5 Z0.6 ; layer 2
G1 X118.5 Y81.5 E9.85
G1 X118.5 Y118.5 E11.70
G1 X81.5 Y118.5 E13.55
G1 X81.5 Y81.5 E15.40
G0 X83 Y83 Z0.9 ; layer 3
G1 X117 Y83 E17.10
G1 X117 Y117 E18.80
G1 X83 Y117 E20.50
G1 X83 Y83 E22.20
```


## `@GCODE.eval`

    --{{0}}--
To let learners edit G-code and see the result, attach `@GCODE.eval` to the end of a code block.
Change the code and press run.

```` markdown
``` gcode
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
```
@GCODE.eval
````

``` gcode
G0 X80 Y80 Z0.3
G1 X120 Y80 E2
G1 X120 Y120 E4
G1 X80 Y120 E6
G1 X80 Y80 E8
```
@GCODE.eval


## `@GCODE.evalWithParams`

    --{{0}}--
`@GCODE.evalWithParams` takes the same attributes as `@GCODE.previewWithParams`.
By default the preview fits into the output terminal; set your own `style` to change its size.

```` markdown
``` gcode
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
```
@GCODE.evalWithParams(extrusionColor="green" backgroundColor="#222" style="height: 250px")
````

``` gcode
G0 X0 Y0 Z0.2
G1 X42 Y42 E10
```
@GCODE.evalWithParams(extrusionColor="green" backgroundColor="#222" style="height: 250px")


## `@GCODE.load`

    --{{0}}--
Large files that are too big for the Markdown can be loaded from a URL.
The link format resolves relative and absolute URLs.
There are three flavours:
`preview` only shows the file, `previewWithParams` takes attributes as well, and `eval` loads the file into an editable code block.

``` markdown
@[GCODE.load.preview](./example/eiffel-tower.gcode)

@[GCODE.load.previewWithParams(style="height: 300px" backgroundColor="#222")](./example/eiffel-tower.gcode)

@[GCODE.load.eval](./example/eiffel-tower.gcode)
```

@[GCODE.load.preview](./example/eiffel-tower.gcode)

---

@[GCODE.load.previewWithParams(style="height: 300px" backgroundColor="#222")](./example/eiffel-tower.gcode)

---

@[GCODE.load.eval](./example/eiffel-tower.gcode)


## Drag and drop

    --{{0}}--
With the attribute `allowDragNDrop`, learners can drop their own G-code file from their slicer onto the preview.

``` markdown
@[GCODE.load.previewWithParams(allowDragNDrop aria-label="Drop a G-code file here")](./example/eiffel-tower.gcode)
```

@[GCODE.load.previewWithParams(allowDragNDrop aria-label="Drop a G-code file here")](./example/eiffel-tower.gcode)


## The `gcode-preview` element

    --{{0}}--
All macros create a `gcode-preview` element.
You can also write it directly as HTML, for example to load a file without a macro.
Changing an attribute later, for example from a script, redraws the preview.

``` html
<gcode-preview src="./example/eiffel-tower.gcode" style="height: 300px" renderTravel></gcode-preview>
```

<gcode-preview src="./example/eiffel-tower.gcode" style="height: 300px" renderTravel></gcode-preview>


## Implementation

    --{{0}}--
The macros only create `gcode-preview` elements.
The element itself is a web component in [`src/index.ts`](https://github.com/LiaTemplates/gcode-preview/blob/main/src/index.ts), bundled with the library into `dist/index.js`.

```` html
script:   https://raw.githubusercontent.com/LiaTemplates/gcode-preview/0.1.2/dist/index.js

@GCODE.preview: @GCODE.previewWithParams(style="height: 60vh",```@0```)

@GCODE.previewWithParams
<script run-once="true" modify="false" style="display: block">
const code = `@'1`.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
`HTML: <gcode-preview @0 code="${code}"></gcode-preview>`
</script>
@end

@GCODE.eval: @GCODE.evalWithParams(animate)

@GCODE.evalWithParams
<script>
const code = `@'input`.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
console.html(`<gcode-preview @0 style="height: calc(max(20rem, 40vh) - 4.5rem)" code="${code}"></gcode-preview>`)
"LIA: stop"
</script>
@end

@GCODE.load.preview: @GCODE.load.previewWithParams(style="height: 60vh",@0)

@GCODE.load.previewWithParams: <gcode-preview @0 src="@1"></gcode-preview>

@GCODE.load.eval
<script style="display: block" modify="false" run-once="true">
fetch("@0")
  .then((response) => {
    if (!response.ok) throw new Error(response.status + " " + response.statusText)
    return response.text()
  })
  .then((text) => send.liascript("``` gcode\n" + text + "\n```\n@GCODE.eval\n"))
  .catch((e) => send.lia("HTML: <span style='color: red'>Could not load <a href='@0'>@0</a>: " + e.message + "</span>"))
"loading: @0"
</script>
@end
````

To build the bundle yourself:

``` bash
npm install
npm run build
```
