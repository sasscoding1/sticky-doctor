# Sticky doctor

`position: sticky` does nothing and there is no error to look at. This script checks the element and its parents, names the one that blocks it, and suggests the CSS.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/yyXBoXd

## Use it on your page

1. Open the page in Chrome or Edge, right-click the element that should stick and choose **Inspect**.
2. Copy [`sticky-doctor.js`](sticky-doctor.js), paste it into the **Console** and press Enter.
3. Run:

```js
stickyDoctor.check($0)
```

`$0` is the element you just inspected. You can also pass one yourself:

```js
stickyDoctor.check(document.querySelector(".buy-box"))
```

It changes nothing on the page and sends nothing anywhere.

## The reasons it finds

| Reason | Suggested CSS |
|---|---|
| Another rule sets a different `position` | `position: sticky` |
| No `top` or `bottom` value | `top: 20px` |
| A parent has `overflow: hidden`, `auto` or `scroll` but does not scroll | `overflow: clip` on that parent |
| The element is stretched to the full height of its flex or grid row | `align-self: start` |
| The parent is exactly as tall as the element | `height: 100%` on that parent |
| The element is taller than the window | `max-height` with its own scrollbar |

One that is easy to miss is `overflow-x: hidden` on both `<html>` and `<body>`. Themes add it to stop sideways scrolling, and it breaks every sticky element on the page. On `<body>` alone it is harmless.

## Limits

- It checks vertical sticking (`top` and `bottom`), not `left` and `right`.
- A `height: 100%` suggestion only helps when the parents above it have a height. Sometimes it is easier to move the sticky class to the wrapper.
- It doesn't look through shadow DOM.
- Checked in a Chromium browser only.

## Tests

[`test.html`](test.html) builds 13 small pages, scrolls each one and compares the answer with what the browser really does. Serve the folder with any local web server and open it.

See also: [overflow-finder](https://github.com/sasscoding1/overflow-finder), for pages that scroll sideways.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
