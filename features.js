// November sample totals from the KPI dashboard, in KRW.
(() => {
  const rows = [
    ['신규 유입', '릴스 A', 444000, 384000],
    ['신규 유입', '피드 B', 364000, 606000],
    ['장바구니 리타기팅', '배너 A', 244000, 972000],
    ['브랜드 검색', '검색 문구 A', 276000, 664000],
    ['브랜드 검색', '검색 문구 B', 208000, 394000]
  ]
  const buttons = document.querySelectorAll('.compare button')
  const panel = document.querySelector('#comparison')
  const percent = value => value.toFixed(2) + '%'
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let chart
  function clearChart() {
    chart?.revert()
    chart = null
  }
  function animateChart() {
    clearChart()
    if (reduced.matches || !window.gsap || !window.ScrollTrigger) return
    chart = gsap.context(() => {
      // The computed width stays intact; animate only the visible fraction.
      gsap.timeline({scrollTrigger: {
        trigger: panel, start: 'top 88%', toggleActions: 'play none none reset'
      }})
        .from(panel.querySelectorAll('i'), {
          scaleX: 0, duration: 1.05, stagger: .12, ease: 'power2.out'
        })
        .from(panel.querySelector('p'), {opacity: 0, y: 8, duration: .4}, '-=.38')
    }, panel)
    ScrollTrigger.refresh()
  }
  reduced.addEventListener('change', animateChart)
  function render(mode) {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === mode))
    const groups = new Map()
    for (const row of rows) {
      const key = row[mode]
      const totals = groups.get(key) || { cost: 0, revenue: 0 }
      totals.cost += row[2]
      totals.revenue += row[3]
      groups.set(key, totals)
    }
    const scores = Array.from(groups, ([label, values]) => ({
      label, score: values.revenue / values.cost * 100
    })).sort((a, b) => b.score - a.score)
    clearChart()
    panel.replaceChildren()
    for (const { label, score } of scores) {
      const row = document.createElement('div')
      row.innerHTML = '<span>' + label + '</span><b>' + percent(score) + '</b><div><i></i></div>'
      row.querySelector('i').style.width = score / scores[0].score * 100 + '%'
      panel.append(row)
    }
    const note = document.createElement('p')
    note.textContent = mode
      ? '신규 유입 캠페인에서 피드 B의 ROAS는 릴스 A보다 약 80%p 높아요.'
      : '장바구니 리타기팅은 광고비 1원당 약 3.98원의 전환매출을 냈어요.'
    panel.append(note)
    animateChart()
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => render(i)))
  render(0)
})()
