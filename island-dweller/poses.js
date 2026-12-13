// flat: for close-ups with no outline to burst out of, keep the art inside its button, this wide.
// How each fighter's art sits in a fight. face/focus: [x, y, width] as a share of the art. dir: which way the art leans. w, top, cx: size and place in the scene (1000 = screen height).
export const POSE = {
  luffy1: { face: [.465, .11, .19], focus: [.2, .44, .42], dir: 'l', w: 860, top: 78, cx: .48 },
  sanji1: { face: [.55, .22, .42], focus: [.5, .33, .5], dir: 'l', w: 780, top: 84, cx: .57 },
  dragon1: { face: [.475, .27, .2], focus: [.52, .48, .5], dir: 'l', w: 1080, top: 10, cx: .5 },
  garp1: { face: [.31, .34, .26], focus: [.68, .8, .5], dir: 'l', w: 860, top: 110, cx: .5 },
  koby1: { face: [.52, .46, .27], focus: [.75, .48, .24], dir: 'r', w: 1350, top: -560, cx: .5 },
  smoker1: { face: [.445, .34, .17], focus: [.77, .58, .36], dir: 'r', w: 940, top: 60, cx: .56 },
  nami1: { face: [.29, .24, .46], focus: [.82, .3, .36], dir: 'r', w: 740, top: 110, cx: .47 },
  zoro1: { face: [.5, .155, .22], focus: [.5, .3, .42], dir: 'r', w: 820, top: 90, cx: .5 },
  mihawk1: { face: [.48, .205, .3], focus: [.5, .74, .6], dir: 'r' },
  arlong1: { face: [.5, .19, .2], focus: [.6, .68, .6], dir: 'l' },
  kuro1: { face: [.6, .125, .17], focus: [.24, .57, .4], dir: 'l' },
  buggy1: { face: [.55, .34, .3], focus: [.42, .45, .55], dir: 'l' },
  krieg1: { face: [.66, .26, .32], focus: [.35, .62, .6], dir: 'l' },
  ace1: { face: [.34, .28, .28], focus: [.4, .45, .6], dir: 'r' },
  robin1: { face: [.5, .42, .6], focus: [.55, .34, .75], dir: 'l', flat: .78 },
  crocodile1: { face: [.5, .31, .32], focus: [.62, .5, .62], dir: 'l' },
  chopper1: { face: [.48, .48, .75], focus: [.48, .5, .85], dir: 'l', flat: .72 },
  vivi1: { face: [.56, .24, .25], focus: [.45, .4, .6], dir: 'l' },
  enel1: { face: [.58, .28, .2], focus: [.62, .36, .55], dir: 'r' },
  amaru1: { face: [.5, .34, .3], focus: [.5, .45, .7], dir: 'l' },
  luffy2: { face: [.5, .28, .24], focus: [.45, .35, .6], dir: 'l' },
  sogeking1: { face: [.5, .22, .2], focus: [.55, .45, .5], dir: 'l' },
  usopp1: { face: [.4, .27, .62], focus: [.64, .55, .5], dir: 'l', w: 650, top: 96, cx: .5 }
}
