interface Controls {
  source: (at: number) => boolean
  valid: (from: number, to: number) => boolean
  select: (i: number) => void
  lift: (i: number) => void
  drop: (from: number, to: number) => void
  cancel: () => void
}

// Capture only a single pointer. Native button clicks handle taps and keyboard activation.
export function bindBoard(board: HTMLElement, cells: HTMLButtonElement[], controls: Controls) {
  let drag: { id: number; x: number; y: number; from: number; ghost?: HTMLImageElement } | undefined
  let target = -1
  function clear() {
    if (!drag) return
    const { id, from, ghost } = drag
    drag = undefined
    if (board.hasPointerCapture(id)) board.releasePointerCapture(id)
    cells[from].classList.remove('dragging')
    ghost?.remove()
    cells[target]?.classList.remove('target', 'bad')
    target = -1
  }
  function abort() {
    if (drag) {
      clear()
      controls.cancel()
    }
  }
  const locate = (node: Element | null) => cells.indexOf(node?.closest('.cell') as HTMLButtonElement)
  function index(e: PointerEvent) {
    return locate(document.elementFromPoint(e.clientX, e.clientY))
  }
  board.addEventListener('pointerdown', (e) => {
    if (drag || !e.isPrimary || e.button !== 0) return
    const from = locate(e.target as Element)
    if (from < 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from }
    board.setPointerCapture(e.pointerId)
  })
  board.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const { from, x, y } = drag
    if (!drag.ghost && Math.hypot(x - e.clientX, y - e.clientY) > 7 && controls.source(from)) {
      const cell = cells[from]
      const ghost = cell.querySelector('img')!.cloneNode() as HTMLImageElement
      drag.ghost = ghost
      ghost.className = 'ghost'
      ghost.style.width = cell.clientWidth + 'px'
      document.body.append(ghost)
      cell.classList.add('dragging')
      controls.lift(from)
    }
    if (!drag.ghost) return
    drag.ghost.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`
    const i = index(e)
    if (i !== target) {
      cells[target]?.classList.remove('target', 'bad')
      target = i
      if (i !== from && i >= 0) {
        cells[i].classList.add('target')
        cells[i].classList.toggle('bad', !controls.valid(from, i))
      }
    }
  })
  board.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const { from, ghost } = drag
    const to = index(e)
    clear()
    if (to < 0 || (ghost && from === to)) controls.cancel()
    else if (from === to) controls.select(from)
    else if (ghost) controls.drop(from, to)
  })
  board.addEventListener('pointercancel', abort)
  board.addEventListener('lostpointercapture', abort)
  window.addEventListener('blur', abort)
  board.addEventListener('click', (e) => {
    const i = locate(e.target as Element)
    if (!e.detail && i >= 0 && !drag) controls.select(i)
  })
  board.addEventListener('keydown', (e) => {
    const i = locate(e.target as Element)
    const step: Record<string, number> = {
      ArrowLeft: i % 5 ? -1 : 0,
      ArrowRight: i % 5 < 4 ? 1 : 0,
      ArrowUp: -5,
      ArrowDown: 5,
    }
    if (i >= 0 && e.key in step) {
      e.preventDefault()
      cells[i + step[e.key]]?.focus()
    }
  })
  return abort
}
