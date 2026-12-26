# Ivory Pocket photos

Put one to four JPEG, PNG, WebP or AVIF files **in this folder**. Order them with names such as `01-campus-at-sunset.jpg`. Use descriptive filenames. The words after the number become the default alt text.

Restart `npm run dev` to see changes locally. Run `npm run build` for production. Both prepare the first four readable images in natural filename order as optimized WebP files. Extras are ignored. Only photos from this folder appear on the console. Convert HEIC files to PNG first.

To change a description or zoom center, add an entry to `photos/details.json` keyed by the exact filename. All fields are optional. Focal coordinates run from 0 to 1, measured from the left and top. The default is the center. Set `frameScale` above 1 for a closer starting crop around that point. The zoom controls work from this framing.

```json
{
  "01-campus-at-sunset.jpg": {
    "alt": "Evening light on the campus courtyard",
    "focal": [0.5, 0.35]
  }
}
```

Add an optional short `caption` beside `alt` to display a blue label when the mouse is over the photo. Keep the descriptive alt text for screen readers.

Only resized copies and the display details go into the generated public album. This source folder is part of the repository. Only add photos you intend to share.
