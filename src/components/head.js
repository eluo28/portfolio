import React from "react"
import { Helmet } from "react-helmet"

const bio = "Four friends, one runaway poker chip. Chase by Edwin Luo."

export default function Head() {
  return (
    <Helmet htmlAttributes={{ lang: "en" }}>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="preload" as="image" href="/chase/opening.webp" />
      <link
        rel="icon"
        href="/favicon.ico?v=el1"
        sizes="16x16 32x32 48x48 64x64"
      />
      <link
        rel="icon"
        type="image/svg+xml"
        href="/favicon.svg?v=el1"
        sizes="any"
      />
      <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=el1" />
      <title>Chase by Edwin Luo</title>
      <meta name="description" content={bio} />
      <meta name="theme-color" content="#ffffff" />
      <meta property="og:title" content="Chase by Edwin Luo" />
      <meta property="og:description" content={bio} />
      <meta property="og:type" content="website" />
      <meta
        property="og:image"
        content="https://edwinluo.com/chase/opening.jpg"
      />
    </Helmet>
  )
}
