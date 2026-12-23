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
    return f"""<svg class="cut" aria-hidden="true" viewBox="0 0 790 248" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="alloy" x2=".11" y2="1">
       <stop stop-color="#d7e4e7"/><stop offset=".28" stop-color="#fffef2"/><stop offset=".52" stop-color="#cad7db"/><stop offset=".77" stop-color="#fbf7e9"/><stop offset="1" stop-color="#b4c0c1"/>
      </linearGradient>
      <linearGradient id="copper" x2=".06" y2="1">
       <stop stop-color="#ffce84"/><stop offset=".42" stop-color="#ff982f"/><stop offset=".8" stop-color="#f27419"/><stop offset="1" stop-color="#ffae56"/>
      </linearGradient>
      <g id="words" fill-rule="evenodd">
       <g transform="translate(48,3)">{word('GRANDFATHER')}</g>
       <g transform="translate(3,109) scale(1.68,1.455)">{word('PARADOX')}</g>
      </g>
      <clipPath id="split"><path d="M0 0H790V95H0Z"/></clipPath>
    </defs>
    <text x="-97" y="32" transform="rotate(-90)" textLength="94" lengthAdjust="spacingAndGlyphs" fill="#ffa249" font-weight="700" font-size="40" letter-spacing="4">THE</text>
    <use href="#words" fill="#582e15" transform="translate(0 3)"/>
    <use href="#words" fill="url(#copper)"/>
    <use href="#words" fill="url(#alloy)" clip-path="url(#split)"/>
   </svg>"""
