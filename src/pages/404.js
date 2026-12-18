import React from "react"
import { Helmet } from "react-helmet"
export default function NotFoundPage() {
  return <main style={{height:"100vh",display:"grid",placeItems:"center",background:"#101216"}}>
    <Helmet title="Page not found — Edwin Luo"><style>{"body{margin:0}"}</style></Helmet>
    <a style={{color:"#fff4dc",font:"18px system-ui"}} href="/">Return to Chase</a>
  </main>
}
