const art = (strings: TemplateStringsArray) =>
  String.raw(strings).replace(/^\n/, '').replace(/\n\s*$/, '')

export type MaegiMood = 'default' | 'happy' | 'cheer' | 'sad' | 'serious'

const EYES: Record<MaegiMood, [string, string]> = {
  default: ['o', 'o'],
  happy: ['^', '^'],
  cheer: ['>', '<'],
  sad: ['T', 'T'],
  serious: ['-', '-'],
}

export function maegiArt(mood: MaegiMood) {
  const [l, r] = EYES[mood]
  return [
    '   \\_|_/',
    '  .-"""-.',
    ' /_______\\',
    ` | ${l}   ${r} |`,
    '  \\  V  /',
    ' /|     |\\',
    '(_|_____|_)',
    '   ^^ ^^',
  ].join('\n')
}

export const BUTTON_PRESS = art`
        _
       | |
       | |
    _  | |_ _
   | |_| | | |
   |         |
    \       /
  ___\_____/___
 /             \
/_______________\
|_______________|
`

export const HAND_BALL = art`
  O        O
 /|\_ o  _/|\
 / \      / \
`

export const HAND_TICKET = art`
  O  ____   O
 /|\|TIX|_/|\
 / \|___| / \
`

export const SEASONS = [
  { season: '봄', face: '\\(^o^)/', line: '봄데' },
  { season: '여름', face: '(-_-)', line: '음..' },
  { season: '가을', face: '(T_T)', line: '내년에' },
  { season: '겨울', face: '(o_o)?', line: '표는?' },
]

export const ONE_PERSON = art`
  O
 /|\
 / \
`

export const TWO_PEOPLE = art`
  O    O
 /|\  /|\
 / \  / \
`

export const FIELD = art`
     2B
     /\
    /  \
3B /    \ 1B
   \    /
    \  /
     \/
    HOME
`

export const HAPPY_FACE = art`
 \  \   |   /  /
  \  \  |  /  /
 --  .-------.  --
---  | ^   ^ |  ---
 --  | \___/ |  --
     '-------'
  /  /  |  \  \
 /  /   |   \  \
`

export const CHEERING = art`
 \O/   \O/   \O/
  |     |     |
 / \   / \   / \
`

export const ID_CARD = art`
+------------------+
|  ==========      |
|                  |
|  (o_o)  =======  |
|  /| |\  =====    |
|         =======  |
+------------------+
`

export const PHONE_CALL = art`
  O                O
 /|\[]  ~ ~ ~  []/|\
 / \              / \
`

export const BAG_STAGES = [
  art`
   \_|_/
   |   |
   |___|
`,
  art`
   \_|_/
  /     \
 |       |
  \_____/
`,
  art`
    \_|_/
  .'     '.
 /         \
|           |
 \         /
  '._____.'
`,
]

export const SCOREBOARD_EDGE = '=*=*=*=*=*=*=*=*=*=*=*=*='
