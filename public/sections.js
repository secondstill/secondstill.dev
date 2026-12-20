// Native details remain fully usable without scripts.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  for (const row of document.querySelectorAll('main details')) {
    const trigger = row.querySelector(':scope > summary')
    const body = row.querySelector(':scope > .story')
    if (!trigger || !body || !row.animate) continue
    let animation, expanding
    function finish() {
      row.open = expanding
      animation?.cancel()
      animation = null
      row.style.removeProperty('overflow')
    }
    trigger.addEventListener('click', event => {
      if (event.target.closest('a,button,input') || document.documentElement.classList.contains("quiet") || reduced.matches) return
      event.preventDefault()
      const start = row.getBoundingClientRect().height
      expanding = animation ? !expanding : !row.open
      animation?.cancel()
      row.open = true
      row.style.overflow = 'hidden'
      const end = row.offsetHeight
      const closed = trigger.getBoundingClientRect().height + parseFloat(getComputedStyle(row).borderTopWidth)
      animation = row.animate([{height:start+'px'},{height:(expanding ? end : closed)+'px'}],
        {duration:expanding ? 300 : 210, easing:'cubic-bezier(.22,.75,.24,1)',fill:'both'})
      const active = animation
      active.onfinish = () => { if (animation === active) finish() }
    })
    reduced.addEventListener('change', () => { if (animation) finish() })
  }
})()
