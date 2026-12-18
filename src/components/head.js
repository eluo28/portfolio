import React from "react"
import { Helmet } from "react-helmet"

const bio = "Four friends, one runaway poker chip. Chase by Edwin Luo."

export default function Head() {
  return (
    <Helmet htmlAttributes={{ lang: "en" }}>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="preload" as="image" href="/chase/opening.webp" />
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
