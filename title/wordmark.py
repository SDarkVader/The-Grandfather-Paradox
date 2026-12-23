"""Cut the game wordmark from one set of rail-section outlines."""
forms = dict(
 G="M12 0H46L58 12V32H41V17H17V75H41V59H30V43H58V80L46 92H12L0 80V12Z",
 R="M0 0H46L58 12V46L46 58L59 92H40L28 59H17V92H0ZM17 17V42H41V17Z",
 A="M15 0H43L59 92H41L38 73H20L17 92H-1ZM28 17L22 57H36L30 17Z",
 N="M0 0H18L42 54L40 0H58V92H40L16 38L18 92H0Z",
 D="M0 0H43L58 15V77L43 92H0ZM17 17V75H37L41 71V21L37 17Z",
 F="M0 0H56V17H17V40H49V57H17V92H0Z",
 T="M0 0H58V17H38V92H20V17H0Z",
 H="M0 0H17V38H41V0H58V92H41V55H17V92H0Z",
 E="M0 0H56V17H17V38H50V54H17V75H56V92H0Z",
 P="M0 0H46L58 12V51L46 63H17V92H0ZM17 17V46H41V17Z",
 O="M29 0Q58 0 58 29V63Q58 92 29 92Q0 92 0 63V29Q0 0 29 0ZM29 16Q17 16 17 29V63Q17 76 29 76Q41 76 41 63V29Q41 16 29 16Z",
 X="M-1 0H18L59 92H40ZM40 0H59L37 43L28 24ZM21 49L30 68L18 92H-1Z"
)

def word(text):
    return ''.join(f'<path transform="translate({68*i} 0)" d="{forms[c]}"/>' for i,c in enumerate(text))

def plate():
    # The pair of trains on the viaduct close in until the brake catches.
    ticks=''.join(f'<path transform="rotate({i*6})" d="M0 -49v{8 if i%5==0 else 3}" stroke-width="{3 if i%5==0 else 1.35}"/>' for i in range(60))
    bridge=''.join(f'<path transform="translate({10+i*70},0)" d="M0 310V270h70v40h-5v-5a30 30 0 0 0-60 0v5Z"/>' for i in range(11))
    windows=''.join(f'<path d="M{10+i*11} 251h7v6h-7z"/>' for i in range(10))
    return f"""<svg class="cut" aria-hidden="true" viewBox="0 0 790 314" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="alloy" x2=".11" y2="1">
       <stop stop-color="#d7e4e7"/><stop offset=".28" stop-color="#fffef2"/><stop offset=".52" stop-color="#cad7db"/><stop offset=".77" stop-color="#fbf7e9"/><stop offset="1" stop-color="#b4c0c1"/>
      </linearGradient>
      <linearGradient id="copper" x2=".06" y2="1">
       <stop stop-color="#ffce84"/><stop offset=".42" stop-color="#ff982f"/><stop offset=".8" stop-color="#f27419"/><stop offset="1" stop-color="#ffae56"/>
      </linearGradient>
      <linearGradient id="scaffold" x2="0" y2="1">
       <stop stop-color="#fbdfae"/><stop offset="1" stop-color="#eca454" stop-opacity="0"/>
      </linearGradient>
      <g id="words" fill-rule="evenodd">
       <g transform="translate(48,3)">{word('GRANDFATHER')}</g>
       <g transform="translate(3,109) scale(1.58,1.42)">{word('PARAD')}</g>
       <g transform="translate(685,109) scale(1.68,1.42)">{word('X')}</g>
      </g>
      <clipPath id="split"><path d="M0 0H790V95H0Z"/></clipPath>
      <g id="express">
       <path d="M0 249h119l16 14v4H0Z" fill="currentColor"/>
       <g fill="#14272b">{windows}<path d="M118 251h2l9 8h-11Z"/></g>
       <path d="M5 262h107" stroke="#18212b" stroke-width="2"/>
       <circle cx="133" cy="263" r="3.5" fill="#fff"/>
      </g>
      <clipPath id="span"><path d="M10 245h770v23H10Z"/></clipPath>
    </defs>
    <text x="-97" y="32" transform="rotate(-90)" textLength="94" lengthAdjust="spacingAndGlyphs" fill="#ffa249" font-weight="700" font-size="40" letter-spacing="4">THE</text>
    <use href="#words" fill="#582e15" transform="translate(0 3)"/>
    <use href="#words" fill="url(#copper)"/>
    <use href="#words" fill="url(#alloy)" clip-path="url(#split)"/>
    <g transform="translate(605 174)">
     <circle r="67" fill="url(#copper)"/><circle r="55" fill="#06191e"/>
     <circle r="52" fill="none" stroke="#778d8b" stroke-width="2"/>
     <g stroke="#e6f8ef">{ticks}</g>
     <path d="M31 4L0 0L41 9" fill="none" stroke="#f8edda" stroke-width="6"/>
     <g class="second"><path d="M0 12V-47" stroke="#fe8525" stroke-width="3"/>
     <path d="M-4 -40L0 -50L4 -40Z" fill="#ffd397"/></g>
     <circle r="5" fill="#fa9332" stroke="#fff7d7" stroke-width="2"/>
    </g>
    <g fill="url(#scaffold)">{bridge}</g>
    <path d="M11 270H779" stroke="#ffd291" stroke-width="3"/>
    <g clip-path="url(#span)">
     <g class="approach" color="#a9e6e4"><use href="#express"/></g>
     <g transform="translate(790 0) scale(-1 1)" color="#ff9438"><g class="approach oncoming"><use href="#express"/></g></g>
    </g>
   </svg>"""
