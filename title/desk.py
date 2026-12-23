"""Draw the machined instrument binnacle and the three spring-return controls."""
from math import cos, sin, pi

def desk():
    return '''<svg id="binnacle" viewBox="0 0 1600 290" preserveAspectRatio="none" aria-hidden="true">
    <defs>
    <linearGradient id="titanium" x1="0" x2="0" y1="0" y2="1">
    <stop stop-color="#7facae"/><stop offset=".08" stop-color="#37545b"/><stop offset=".28" stop-color="#0f252e"/>
    <stop offset=".62" stop-color="#293e47"/><stop offset="1" stop-color="#07161b"/></linearGradient>
    <linearGradient id="chrome" x2=".84" y2=".54"><stop stop-color="#111e26"/><stop offset=".15" stop-color="#bdd7d9"/><stop offset=".21" stop-color="#6b9199"/><stop offset=".46" stop-color="#182e36"/><stop offset=".61" stop-color="#425760"/><stop offset=".8" stop-color="#98a6a2"/><stop offset=".88" stop-color="#ead4b2"/><stop offset="1" stop-color="#202d34"/></linearGradient>
    <linearGradient id="sideglint"><stop stop-color="#ea7214" stop-opacity=".38"/><stop offset=".18" stop-color="#142129" stop-opacity=".09"/><stop offset=".36" stop-color="#46ddf7" stop-opacity=".19"/><stop offset=".48" stop-color="#02181a" stop-opacity=".4"/><stop offset=".54" stop-color="#02181a" stop-opacity=".4"/><stop offset=".65" stop-color="#46ddf7" stop-opacity=".19"/><stop offset=".9" stop-color="#142129" stop-opacity=".09"/><stop offset="1" stop-color="#ea7214" stop-opacity=".35"/></linearGradient>
    <radialGradient id="well"><stop stop-color="#284048"/><stop offset=".7" stop-color="#112730"/><stop offset="1" stop-color="#021118"/></radialGradient>
    <radialGradient id="glassFace" cx=".48" cy=".32" r=".69">
     <stop stop-color="#f78a26"/><stop offset=".42" stop-color="#b84409"/><stop offset=".83" stop-color="#501900"/><stop offset=".95" stop-color="#b5490f"/><stop offset="1" stop-color="#ffcc64"/>
    </radialGradient>
    <linearGradient id="reflect" x2="0" y2="1"><stop stop-color="white" stop-opacity=".4"/><stop offset="1" stop-color="#bbb" stop-opacity="0"/></linearGradient>
    <path id="shell" d="M-16 32L264 63Q404 80 509 70L669 57Q800 42 931 57L1091 70Q1196 80 1336 63L1616 32V332H-16Z"/>
    <g id="wing">
     <path d="M-4 64L298 97Q375 106 475 99L552 91" stroke="#060e13" stroke-width="24"/>
     <path d="M-4 63L298 96Q375 105 475 98L552 90" stroke="url(#chrome)" stroke-width="13"/>
     <path d="M-4 63L298 96Q375 105 475 98L552 90" stroke="#8ce6ec" stroke-width="4"/>
     <path d="M-16 100L270 130Q325 137 317 164L282 292H-16" fill="#09141a" stroke="#485a5b" stroke-width="3"/>
     <path d="M95 63L122 64L156 83L126 100L95 95Z" fill="url(#chrome)" stroke="#050d10" stroke-width="5"/>
     <path d="M1 185H300M1 191H300M1 197H300M1 203H300M1 209H300" stroke="#17272d" stroke-width="3"/>
    </g>
    </defs>
    <use href="#shell" fill="#08141b" stroke="#061015" stroke-width="19"/>
    <use href="#shell" fill="url(#titanium)" stroke="url(#chrome)" stroke-width="9"/>
    <use href="#shell" fill="url(#sideglint)"/>
    <use href="#wing"/><use href="#wing" transform="translate(1600) scale(-1 1)"/>
    <path d="M496 295L410 98Q409 71 450 66L653 52Q681 48 714 26Q800 -8 886 26Q919 48 947 52L1150 66Q1191 71 1190 98L1104 295" fill="#0c1b21" stroke="#061015" stroke-width="9"/>
    <path d="M496 295L410 98Q409 71 450 66L653 52Q681 48 714 26Q800 -8 886 26Q919 48 947 52L1150 66Q1191 71 1190 98L1104 295" stroke="url(#chrome)" stroke-width="5" fill="url(#well)"/>
    <path d="M480 83L652 71M948 71L1120 83" stroke="#618a93" stroke-width="3"/>
    </svg>'''

def key(boss=False):
    ticks=[]
    for i in range(60):
        ang=i*pi/30
        r=79 if i%5==0 else 82
        ticks.append(f'<path d="M{r*cos(ang):.1f} {r*sin(ang):.1f}L{86*cos(ang):.1f} {86*sin(ang):.1f}"/>')
    bolts=''.join(f'<g transform="rotate({a}) translate(0,-93)"><circle r="3.6" fill="#14252b"/><path d="M-2 -1L2 1" stroke="#81969c" stroke-width="1.2"/></g>' for a in range(0,360,45))
    fill='glassFace' if boss else 'well'
    return f'''<svg class="drum" viewBox="-104 -104 208 208" aria-hidden="true">
     <circle r="101" fill="#030c10" stroke="#779296" stroke-width="1"/>
     <circle r="97" fill="url(#chrome)"/><circle r="89" stroke="#293d47" stroke-width="2" fill="url(#well)"/>
     {bolts}
     <g class="escapement" stroke="currentColor" stroke-width="1.65">{''.join(ticks)}</g>
     <circle r="71" fill="none" stroke="currentColor" opacity=".45" stroke-width="8"/>
     <circle r="71" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="134 15"/>
     <circle r="62" fill="url(#chrome)" stroke="#03121b" stroke-width="5"/>
     <circle r="56" fill="url(#{fill})" stroke="#1b272a" stroke-width="4"/>
     <path d="M-51 0 A51 51 0 0 1 51 0 Q3 -28 -51 0" fill="url(#reflect)"/>
    </svg>'''
