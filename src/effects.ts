import { Pixels, seeded } from './pixel.ts'

let audio: AudioContext | undefined
let bus: GainNode | undefined
export function ring(enabled: boolean, notes: number[] = []) {
  if (!enabled) {
    if (bus) bus.gain.value = 0
    return
  }
  if (!window.AudioContext || navigator.userActivation?.hasBeenActive === false) return
  try {
    if (!audio) {
      audio = new AudioContext({ sampleRate: 44100 })
      bus = audio.createGain()
      bus.connect(audio.destination)
    }
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    bus!.gain.value = 0.6
    const ctx = audio
    notes.forEach((hz, i) => {
      const start = ctx.currentTime + i * 0.075
      const osc = ctx.createOscillator(),
        env = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = hz
      env.gain.setValueAtTime(0, start)
      env.gain.linearRampToValueAtTime(0.12, start + 0.01)
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.27)
      osc.connect(env).connect(bus!)
      osc.onended = () => {
        osc.disconnect()
        env.disconnect()
      }
      osc.start(start)
      osc.stop(start + 0.29)
    })
  } catch {
    /* The game remains playable if browser audio is blocked. */
  }
}

export function grass(i: number) {
  const p = new Pixels(40, 40)
  const r = seeded(i * 5371 + 227)
  const shade = '#367e365e',
    bright = '#efff9177'
  for (let j = 0; j < 22; j++)
    p.rect(r() * 37 + 1, r() * 34 + 2, 1 + Math.floor(r() * 3), 1, j % 2 ? shade : bright)
  for (let j = 0; j < 3; j++) {
    const x = Math.floor(r() * 29) + 4,
      y = Math.floor(r() * 29) + 4
    p.stamp(x, y, ['..g.', 'g.gl', '.ggg'], { g: shade, l: bright })
    if (i % 3 === 0 && j === 0) {
      p.stamp(x, y, ['.w..', 'wyw.', '.wg.', 'gg..'], { w: '#fffdb1', y: '#eeae2c', g: shade })
      p.rect(x + 4, y - 1, 2, 2, '#fff897')
    }
  }
  return p.url()
}
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const pops = new WeakMap<Element, Animation>()
export function bounce(cell: HTMLElement, merged: boolean) {
  if (reduceMotion()) return
  const img = cell.querySelector('img')!
  pops.get(img)?.cancel()
  pops.set(
    img,
    img.animate(
      [
        { transform: 'scale(.6)' },
        { transform: 'scale(1.16) translateY(-4%)', offset: 0.6 },
        { transform: 'scale(1)' },
      ],
      { duration: merged ? 280 : 200, easing: 'ease-out' },
    ),
  )
  if (!merged) return
  for (let j = 0; j < 10; j++) {
    const star = document.createElement('b'),
      a = (j * Math.PI) / 5
    star.style.cssText =
      'position:absolute;pointer-events:none;width:7%;height:7%;background:' +
      (j % 2 ? '#fffccc' : '#ffd52d') +
      ';z-index:4'
    cell.append(star)
    const anim = star.animate(
      [
        { transform: 'scale(.4)' },
        { opacity: 1, offset: 0.5 },
        { transform: `translate(${810 * Math.cos(a)}%,${810 * Math.sin(a)}%) scale(.7)`, opacity: 0 },
      ],
      { duration: 415, easing: 'ease-out' },
    )
    anim.onfinish = anim.oncancel = () => star.remove()
  }
}
