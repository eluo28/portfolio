import React from "react"

// Trace the original brush lettering, including the final underline.
const title = [
  [140, 390, "M94 57C145 -20 55 20 24 91Q4 146 113 76"],
  [530, 235, "M151 3L97 105Q179 19 149 81Q137 115 180 76"],
  [755, 190, "M214 62C201 31 145 117 186 90L222 51Q181 123 239 75"],
  [940, 160, "M264 68C302 26 192 70 247 78Q276 94 207 101"],
  [1095, 170, "M274 81C362 51 293 30 277 75Q263 118 349 65"],
  [1310, 190, "M56 133Q166 105 321 115"],
]

// Pen contours for the signature. Each stroke starts at the previous pen lift.
const signature = [
  [1550, 110, "M13 6Q6 21 4 31C14 15 25 20 9 32L6 33"],
  [1660, 126, "M25 20Q18 40 34 21Q29 45 17 43"],
  [1820, 110, "M70 7Q52 7 52 12Q37 42 64 29"],
  [1930, 40, "M49 20L64 17"],
  [1970, 108, "M80 22C73 16 62 40 76 30L88 6Q78 30 81 32"],
  [2078, 100, "M92 20Q87 41 100 21Q97 41 109 20"],
  [2178, 46, "M116 21L113 31"],
  [2224, 22, "M118 13L119 12"],
  [2246, 90, "M126 20L123 31Q140 11 135 27Q134 32 137 32"],
  [2370, 108, "M166 5Q143 42 169 29"],
  [2478, 92, "M179 19Q169 42 188 20Q183 32 187 32"],
  [2570, 105, "M202 20C194 16 187 39 199 31Q208 20 201 20"],
]

function strokes(lines) {
  return lines.map(([delay, duration, d]) => (
    <path
      key={delay}
      pathLength="1"
      d={d}
      style={{
        animationDelay: delay + "ms",
        animationDuration: duration + "ms",
      }}
    />
  ))
}

export default function ChaseLettering() {
  return (
    <>
      <h1 aria-label="Chase">
        <svg className="lettering" viewBox="0 0 360 164" aria-hidden="true">
          <defs>
            <mask
              id="title-trace"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="360"
              height="164"
            >
              <g
                className="pen"
                transform="rotate(-6 175 70)"
                fill="none"
                stroke="white"
                strokeWidth="27"
              >
                {strokes(title)}
              </g>
            </mask>
          </defs>
          <g mask="url(#title-trace)">
            <defs>
              <filter
                id="brush-grain"
                x="-10%"
                y="-10%"
                width="120%"
                height="120%"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency=".31"
                  numOctaves="3"
                  result="grain"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="grain"
                  scale="2.5"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            </defs>
            <g
              fill="#31292a"
              filter="url(#brush-grain)"
              transform="rotate(-6 175 70)"
            >
              <path d="M95 54C117 19 106 12 83 26C58 41 27 81 29 100Q31 120 109 78C66 113 25 132 16 111C6 87 50 33 84 16C117 -1 127 27 95 54Z" />
              <path d="M145 6Q156 3 153 11L115 80C157 37 175 42 157 76Q144 101 177 78C152 108 128 110 145 75L151 62Q135 66 103 104L93 102Q111 66 145 6Z" />
              <path
                fillRule="evenodd"
                d="M215 57Q202 38 176 68C151 100 171 111 200 85Q198 116 235 78Q203 101 217 70L227 52L218 50ZM211 63Q209 52 191 68Q158 105 198 78Z"
              />
              <path d="M265 65Q279 38 247 57C213 78 272 72 259 90Q247 106 213 101L210 96Q261 91 241 82C218 74 230 57 251 48C277 35 291 46 265 65Z" />
              <path
                fillRule="evenodd"
                d="M280 81Q279 103 344 68C293 112 252 105 273 68C299 26 346 52 297 75ZM285 73Q314 63 308 56Q299 54 285 73Z"
              />
              <g stroke="#302526" fill="none" strokeWidth="1.3">
                <path d="M11 101Q16 63 81 16M21 83Q34 54 74 30M32 120Q55 122 98 91M98 56Q130 20 105 13M91 104L130 32M108 93Q137 56 152 55M145 85L152 71M164 92Q163 79 187 58M203 88L223 57M239 84L256 90M217 104Q248 105 259 94M271 76Q279 54 303 48M295 97L329 83" />
                <path
                  d="M60 131Q164 106 316 114Q183 110 95 126M164 122L261 116"
                  strokeWidth="1.7"
                />
              </g>
            </g>
          </g>
        </svg>
      </h1>
      <svg
        className="lettering signature"
        role="img"
        aria-label="by Edwin Luo"
        viewBox="0 0 210 48"
      >
        <g
          className="pen"
          fill="none"
          stroke="#342525"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {strokes(signature)}
        </g>
      </svg>
    </>
  )
}
