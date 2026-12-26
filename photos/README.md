# Ivory Pocket photos

Put one to four JPEG, PNG, WebP or AVIF files **in this folder**. Order them with names such as `01-campus-at-sunset.jpg`. Use descriptive filenames. The words after the number become the default alt text and caption.

Restart `npm run dev` to see changes locally. Run `npm run build` for production. Both prepare the first four readable images in natural filename order as optimized WebP files. Extras are ignored. When this folder has no images, the console shows the three portfolio covers. Adding even one photo replaces all three covers.

To change a description, caption or zoom center, add an entry to `photos/details.json` keyed by the exact filename. All fields are optional. Set caption to an empty string to hide it. Focal coordinates run from 0 to 1, measured from the left and top. The default is the center.

```json
{
  "01-campus-at-sunset.jpg": {
    "alt": "Evening light on the campus courtyard",
    "caption": "Campus at sunset",
    "focal": [0.5, 0.35]
  }
}
```

Only resized copies and the display details go into the generated public album. This source folder is part of the repository. Only add photos you intend to share.
