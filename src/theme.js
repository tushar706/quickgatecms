export const T = {
  bg:       '#0d1117',
  surface:  '#161b22',
  surface2: '#1c2128',
  surface3: '#21262d',
  border:   '#30363d',
  accent:   '#2f81f7',
  accentBg: '#1c2d42',
  green:    '#3fb950',
  greenBg:  '#1a2e1a',
  yellow:   '#d29922',
  yellowBg: '#2d2208',
  red:      '#f85149',
  redBg:    '#2d1414',
  purple:   '#a371f7',
  purpleBg: '#1e1a2e',
  text:     '#e6edf3',
  muted:    '#7d8590',
  heading:  '#f0f6fc',
}

export const statusStyle = (s) => ({
  Published: { bg: T.greenBg,  text: T.green,  dot: T.green  },
  Draft:     { bg: T.surface3, text: T.muted,  dot: T.muted  },
  Review:    { bg: T.yellowBg, text: T.yellow, dot: T.yellow },
}[s] || { bg: T.surface3, text: T.muted, dot: T.muted })
