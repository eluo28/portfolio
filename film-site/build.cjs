// Build only the film page, independent of the legacy Gatsby portfolio.
process.env.NODE_ENV = "production"
const fs = require("node:fs")
const path = require("node:path")
const esbuild = require("esbuild")
const React = require("react")
const { renderToString } = require("react-dom/server")
const { Helmet } = require("react-helmet")
const out = path.join(__dirname, "dist")
fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(path.join(out, "chase"), { recursive: true })
for (const icon of [
  "favicon.ico",
  "favicon.svg",
  "favicon-dark.svg",
  "apple-touch-icon.png",
]) {
  fs.copyFileSync(path.join(__dirname, "../static", icon), path.join(out, icon))
}
for (const name of [
  "opening.jpg",
  "opening.webp",
  "arrow.svg",
  "play.svg",
  "film.mp4",
  "film-720.mp4",
]) {
  fs.copyFileSync(
    path.join(__dirname, "../static/chase", name),
    path.join(out, "chase", name)
  )
}
const source = fs.mkdtempSync(path.join(__dirname, ".build-"))
try {
  for (const file of [
    "pages/index.js",
    "components/chase-lettering.js",
    "components/head.js",
    "styles/chase.css",
  ]) {
    fs.mkdirSync(path.dirname(path.join(source, file)), { recursive: true })
    fs.copyFileSync(
      path.join(__dirname, "../src", file),
      path.join(source, file)
    )
  }
  const common = {
    bundle: true,
    loader: { ".js": "jsx" },
    external: ["/chase/*"],
    define: { "process.env.NODE_ENV": '"production"' },
  }
  const server = path.join(source, "render.cjs")
  esbuild.buildSync({
    ...common,
    entryPoints: [path.join(source, "pages/index.js")],
    platform: "node",
    packages: "external",
    outfile: server,
  })
  const body = renderToString(React.createElement(require(server).default))
  const head = Helmet.renderStatic()
  const client = esbuild.buildSync({
    ...common,
    stdin: {
      resolveDir: source,
      loader: "jsx",
      contents: `
    import React from 'react'
    import {hydrateRoot} from 'react-dom/client'
    import Film from './pages/index'
    hydrateRoot(document.getElementById('film'), <Film/>)
  `,
    },
    outdir: out,
    entryNames: "assets/player-[hash]",
    minify: true,
    metafile: true,
  })
  const asset = ext =>
    "/" +
    path.relative(
      out,
      path.resolve(
        Object.keys(client.metafile.outputs).find(f => f.endsWith(ext))
      )
    )
  fs.writeFileSync(
    path.join(out, "index.html"),
    `<!doctype html><html lang="en"><head>${head.meta}${head.title}${
      head.link
    }<link rel="stylesheet" href="${asset(".css")}"><script defer src="${asset(
      ".js"
    )}"></script></head><body><div id="film">${body}</div><noscript><a href="/chase/film.mp4">Play Chase</a></noscript></body></html>`
  )
  fs.writeFileSync(
    path.join(out, "404.html"),
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found</title><a href="/">Return to Chase</a></html>'
  )
} finally {
  fs.rmSync(source, { recursive: true, force: true })
}
