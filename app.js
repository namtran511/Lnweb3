const $ = selector => document.querySelector(selector)
const { sections, articles, editors } = issue
const ids = articles.map((_, i) => i)
const pad = n => String(n + 1).padStart(2, '0')
const inSection = s => ids.filter(i => articles[i].section === s)
const paths = {
  pen: '<path d="m15 3 6 6M3 21l3-12 10-7 6 6-7 10-12 3 7-7"/><circle cx="11" cy="13" r="1.5"/>',
  atlas: '<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5.5 5.5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="M12 21V3m-7 7 7-7 7 7"/>',
  bookmark: '<path d="M5 21.5V4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17.5L12 17Z"/>',
  book: '<path d="M12 6Q8 2.8 2 4.5v15q6-1.7 10 1.4 4-3.1 10-1.4v-15Q16 2.8 12 6v15"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3" stroke-width="2"/>',
  menu: '<path d="M2 5h20M2 12h20M2 19h20"/>',
  right: '<path d="M2 12h19m-7-7 7 7-7 7"/>',
  left: '<path d="M22 12H3m7-7-7 7 7 7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>'
}
function icon(name) {
  return `<svg class="icon ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}
document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon) })

const storage = {
  get(k, fallback) {
    try { return JSON.parse(localStorage.getItem('machvan-01-'+k)) ?? fallback } catch { return fallback }
  },
  set(k, v) {
    try { localStorage.setItem('machvan-01-'+k, JSON.stringify(v)); return true } catch { return false }
  }
}
const saved = new Set(storage.get('saved', []).filter(i => ids.includes(i)))
function saveButton(i, withLabel=false) {
  const label = saved.has(i) ? 'Bỏ lưu bài viết' : 'Lưu bài viết'
  return `<button data-save="${i}" title="${label}" aria-label="${label}" aria-pressed="${saved.has(i)}">${icon('bookmark')}${withLabel?'<span>'+(saved.has(i)?'Đã lưu':'Lưu bài')+'</span>':''}</button>`
}

$('#chapter-grid').innerHTML = sections.map((name, s) =>
  `<button class="chapter reveal" data-section="${s}">
    <span class="picture"><img src="assets/section-${s}.webp" alt=""><span class="tag">${pad(s)}</span></span>
    <span class="chapter-name">${name} ${icon('right')}</span></button>`).join('')


const menu = $('#menu'), toggle = $('#sectionsToggle')
menu.innerHTML = sections.map((name, s) => `<button data-section="${s}"><span>${pad(s)}</span>${name}</button>`).join('')
menu.insertAdjacentHTML('beforeend','<button data-open="map">'+icon('atlas')+' Bản đồ văn chương</button>')
function showMenu(show) {
  toggle.setAttribute('aria-expanded', String(show))
  menu.hidden = !show
}
toggle.onclick = () => showMenu(menu.hidden)
document.addEventListener('focusin', e => { if (!e.target.closest('.menu-area')) showMenu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !menu.hidden) { showMenu(false); toggle.focus() }
})

const modal = $('#panels'), scrollArea = $('#panels .scroll'), bar = $('#panels .toolbar')
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/\s+/g,' ').trim()
let view, previous = [], closeTimer, noticeTimer
function rows(indexes) {
  return indexes.map(i => {
    const a = articles[i]
    const percent = progress(i)
    return `<button class="row${percent>0 && percent<99?' dog-ear':''}" data-read="${i}">
      <span class="index">${pad(i)}</span><span><strong>${a.title}</strong>${a.subtitle ? `<span class="subtitle">${a.subtitle}</span>` : ''}
      <span class="meta">${progressText(i)}</span></span>${icon('right')}</button>`
  }).join('')
}
function contentsByTime() {
  const order = [...ids].sort((a,b) => articles[a].minutes - articles[b].minutes)
  const longest = Math.max(...articles.map(a => a.minutes))
  return order.map(i => {
    const a = articles[i]
    return `<button class="toc-story" data-read="${i}">
      <span class="index">${pad(i)}</span>
      <span class="toc-name">${a.title}</span>
      <span class="toc-time">${a.minutes} phút</span>
      <span class="toc-track" aria-hidden="true"><span style="width:${100*a.minutes/longest}%"></span></span>
    </button>`
  }).join('')
}
function contents(byTime) {
  if (byTime) return contentsByTime()
  return sections.map((name,s) => `<h3 class="group">${name}</h3>${rows(inSection(s))}`).join('')
}
function renderContents() {
  const list = $('#toc-list')
  list.innerHTML = contents(view.byTime)
  if (isReading()) list.querySelector(`[data-read="${currentStory}"]`)?.setAttribute('aria-current','page')
}
function progress(i) {
  return Math.round((storage.get('progress-'+i, null)?.fraction || 0) * 100)
}
function hasFinished(i) {
  return storage.get('finished-'+i, false) || progress(i) >= 99
}
function progressText(i) {
  const pct = progress(i)
  const minutes = articles[i].minutes + ' phút đọc'
  if (hasFinished(i)) return minutes + (pct > 0 && pct < 99 ? ' · Đọc lại '+pct+'%' : ' · Đã đọc')
  return minutes + (pct ? ' · Đã đọc '+pct+'%' : '')
}
function refreshProgress() {
  const resume = $('#resume')
  const last = storage.get('last-article', null)
  const pct = ids.includes(last) ? progress(last) : 0
  resume.hidden = !ids.includes(last) || !pct || pct >= 99
  if (!resume.hidden) {
    resume.innerHTML = `<button data-read="${last}">${icon('bookmark')}<small>Đọc tiếp · ${pct}%</small>
      <span>${articles[last].title}</span>${icon('right')}</button>`
  }
  for (const el of document.querySelectorAll('[data-cta]')) {
    const i = +el.dataset.read
    const percent = progress(i)
    const label = percent > 0 && percent < 99 ? 'Đọc tiếp · '+percent+'%' : hasFinished(i) ? 'Đọc lại' : 'Đọc bài viết'
    el.innerHTML = `${label} ${icon('right')}<span>${articles[i].minutes} phút đọc</span>`
  }
}
function story(i) {
  const a = articles[i]
  const person = i > 3
  const author = ['','Nguyễn Minh Châu','Nguyễn Huy Thiệp','','Nguyễn Ngọc Tư','Phạm Thị Hoài'][i]
  const title = person ? author : a.title
  const decks = {4:'Người viết những phận đời nhỏ bé',5:'Dấu ấn trong văn xuôi Việt Nam đương đại'}
  return `<article class="story reveal">
    <button class="portrait" data-read="${i}" aria-label="${a.title}">
      <img src="assets/doc/image${a.cover}.webp" alt="${author}" fetchpriority="low">
    </button>
    <div class="blurb">
      <div class="article-info"><small>${person ? 'Chân dung' : author}</small>${saveButton(i)}</div>
      <h3><button data-read="${i}">${title}</button></h3>
      ${person ? `<em>${decks[i]}</em>` : ''}
      <p>${a.intro}</p>
      <button class="read-link" data-read="${i}" data-cta></button>
    </div></article>`
}
$('.studies').innerHTML = inSection(1).map(story).join('')
$('.duo').innerHTML = inSection(3).map(story).join('')
document.querySelectorAll('[data-bookmark]').forEach(el => el.innerHTML = saveButton(+el.dataset.bookmark))
refreshProgress()

function snapshot() {
  return {...view, top:scrollArea.scrollTop, query:$('#query')?.value}
}
function openView(type, id, restore) {
  clearTimeout(closeTimer)
  modal.classList.remove('closing')
  if (modal.open && !restore) previous.push(snapshot())
  view = {type,id, shelf:restore?.shelf || 'saved', found:restore?.found || {}}
  let title, body
  switch(type) {
    case 'search':
      title = 'Tìm kiếm'
      body = `<label class="searchbox">${icon('search')}<input id="query" type="search" placeholder="Tên bài, nhà văn, từ khóa…" aria-label="Tìm trong tạp chí"></label><div id="results"></div>`
      break
    case 'guide':
      title = 'Hướng dẫn đọc'
      body = readingGuide()
      break
    case 'map':
      title = 'Bản đồ văn chương'
      view.id = id ?? 0
      body = literaryMap(view.id)
      break
    case 'toc':
      title = 'Mục lục'
      view.byTime = restore?.byTime ?? false
      body = `<div class="toc-order" role="group" aria-label="Sắp xếp mục lục">
        <button data-order="section" aria-pressed="${!view.byTime}">Chuyên mục</button>
        <button data-order="time" aria-pressed="${view.byTime}">Thời gian đọc</button>
      </div><div id="toc-list"></div>`
      break
    case 'section':
      title = sections[id]
      body = `<img class="banner" alt="" src="assets/section-${id}.webp">${rows(inSection(id))}`
      break
    case 'editors':
      title = 'Ban biên tập'
      body = `<p class="editor-line">Diện mạo văn xuôi đương đại Việt Nam</p>
        <div class="people">${editors.map((name,i)=>`<div><span class="index">${pad(i)}</span>${name}</div>`).join('')}</div>
        <p class="credits">Ảnh tư liệu từ bản thảo của nhóm. Tranh bìa, tranh chuyên mục và bộ ký họa được tạo bằng AI. Sơ đồ dùng đường bờ biển từ Natural Earth. Chữ Lora, Be Vietnam Pro, Playwrite VN và IBM Plex Mono.</p>
        <div class="all-credits"><button class="read-link" data-open="archive">Phòng tư liệu ${icon('right')}</button>
          <a class="read-link" href="#closing">Tải bản PDF ${icon('right')}</a></div>`
      break
    case 'saved':
      title = 'Kệ sách của tôi'
      body = '<div id="shelf">'+shelfHTML()+'</div>'
      break
    case 'mobile':
      title = 'Miền văn'
      body = '<div class="links"><a href="#home">Trang chủ</a><a href="#sections">Chuyên mục</a><a href="#letter">Lời ngỏ</a><a href="#articles">Bài viết</a><a href="#journey">Miền sông nước</a><button data-open="map">Bản đồ văn chương</button><button data-open="toc">Mục lục</button><button data-open="archive">Phòng tư liệu</button><a href="assets/mien-van-so-01.pdf" download>Tải bản PDF</a><button data-open="editors">Ban biên tập</button></div>'
      break
    default: return
  }
  modal.dataset.view = type
  bar.innerHTML = (previous.length ? `<button data-back aria-label="Quay lại">${icon('left')}</button>` : '') +
    `<span class="toolbar-title">Miền văn <b>✦</b> Số 01</span><button data-close aria-label="Đóng">${icon('close')}</button>`
  const heading = `<h2 id="dialog-title">${title}</h2>`
  const top = type === 'toc' ? `<div class="toc-top">${heading}
    <a href="assets/mien-van-so-01.pdf" download>Tải bản PDF ${icon('down')}</a></div>` : heading
  scrollArea.innerHTML = `<div class="sheet">${top}${body}</div>`
  if (type === 'toc') renderContents()
  if (!modal.open) modal.showModal()
  if (type === 'search') {
    $('#query').value = restore?.query ?? ''
    $('#query').oninput = () => { view.found = {}; search() }
    search()
    $('#query').focus({preventScroll:true})
  } else scrollArea.focus({preventScroll:true})
  scrollArea.scrollTop = restore?.top ?? 0
}
function closeView(immediate = false) {
  if (!modal.open) return
  clearTimeout(closeTimer)
  modal.classList.add('closing')
  previous = []
  const finish = () => {
    modal.close()
    modal.classList.remove('closing')
    view = null
  }
  if (immediate || reducedMotion.matches) finish()
  else closeTimer = setTimeout(finish,190)
}
modal.oncancel = e => { e.preventDefault(); closeView() }
const toast = $('.toast')
function notice(message) {
  const top = document.querySelector('dialog:modal')
  ;(top || document.body).append(toast)
  toast.textContent = message
  toast.classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(()=>toast.classList.remove('show'),1600)
}
function toggleSaved(i) {
  if (saved.has(i)) saved.delete(i)
  else saved.add(i)
  const ok = storage.set('saved',[...saved])
  document.querySelectorAll(`[data-save="${i}"]`).forEach(el => {
    el.setAttribute('aria-pressed', saved.has(i))
    el.title = saved.has(i) ? 'Bỏ lưu bài viết' : 'Lưu bài viết'
    el.setAttribute('aria-label',el.title)
    const caption = el.querySelector('span')
    if (caption) caption.textContent = saved.has(i)?'Đã lưu':'Lưu bài'
  })
  if (modal.open && view?.type === 'saved') refreshShelf()
  notice(ok ? (saved.has(i) ? 'Đã lưu bài vào Kệ sách' : 'Đã bỏ lưu') : 'Chỉ lưu trong phiên này')
}
document.addEventListener('click', event => {
  const el = event.target.closest('button, a')
  if (!toggle.contains(event.target)) showMenu(false)
  if (el?.matches('#panels .links a,#panels .all-credits a')) return closeView(true)
  if (event.target === modal || el?.matches('#panels [data-close]')) return closeView()
  if (!el) return
  const d = el.dataset
  if ('save' in d) return toggleSaved(+d.save)
  if ('order' in d) {
    view.byTime = d.order === 'time'
    modal.querySelectorAll('[data-order]').forEach(button => button.setAttribute('aria-pressed',button === el))
    renderContents()
    return
  }
  if ('shelf' in d) {
    view.shelf = d.shelf
    refreshShelf()
    modal.querySelector('[data-shelf][aria-pressed=true]').focus({preventScroll:true})
    return
  }
  if (el.closest('dialog:not(#panels)')) return
  if ('back' in d) {
    const last = previous.pop()
    if (last) openView(last.type,last.id,last)
  } else if (d.open === 'archive') {
    closeView(true)
    openArchive()
  } else if (d.open) openView(d.open)
  else if ('section' in d) openView('section', +d.section)
  else if ('read' in d) goRead(+d.read, d.target)
})

// Keep the page behind a story in history, including any open search or issue index.
const issueTitle = document.title
let returningPanel, currentStory
function showStory(i,target) {
  if (modal.open) {
    if (!isReading()) returningPanel = {state:snapshot(), stack:previous.slice()}
    closeView(true)
  }
  document.title = articles[i].title + ' — Miền văn'
  currentStory = i
  storage.set('last-article',i)
  const query = returningPanel?.state.type === 'search' ? returningPanel.state.query : ''
  launchReader(i,target)
  if (query) markSearch(query)
}
function goRead(i,target) {
  if (!ids.includes(i)) return
  if (isReading() && i === currentStory && !target) return closeView(true)
  const method = isReading() ? 'replaceState' : 'pushState'
  const hasParent = !isReading() || !!history.state?.returnHome
  history[method]({returnHome:hasParent},'', '#bai/'+(i+1))
  showStory(i,target)
}
function exitReader() {
  if (history.state?.returnHome) history.back()
  else {
    history.replaceState(null,'',location.pathname + location.search)
    route()
  }
}
function route() {
  const match = /^#bai\/([1-6])$/.exec(location.hash)
  if (match) {
    const i = +match[1] - 1
    if (i !== currentStory) showStory(i)
  } else if (isReading()) {
    closeView(true)
    window.CSS?.highlights?.delete('mv-found')
    closeReader()
    currentStory = undefined
    document.title = issueTitle
    refreshProgress()
    if (returningPanel) {
      const {state,stack} = returningPanel
      returningPanel = null
      previous = stack
      openView(state.type,state.id,state)
    }
  }
}
window.addEventListener('DOMContentLoaded',route)
window.addEventListener('popstate',route)
window.addEventListener('hashchange',route)

const systemMotion = matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion = {
  get matches() { return systemMotion.matches || document.documentElement.hasAttribute('data-still') }
}
document.documentElement.toggleAttribute('data-still',storage.get('still',false))
const cover = $('.hero')
const sectionsTop = $('#sections')
const feature = $('#articles')
function updateNav() {
  const current = feature.getBoundingClientRect().top <= 145 ? 'articles' :
    sectionsTop.getBoundingClientRect().top <= 145 ? 'sections' : 'home'
  toggle.classList.toggle('active', current === 'sections')
  document.querySelectorAll('.masthead nav a').forEach(a => a.classList.toggle('active', a.hash === '#'+current))
  if (current === 'home') cover.style.setProperty('--parallax',Math.max(0,scrollY)*.09+'px')
}
window.addEventListener('scroll', updateNav, {passive:true})
updateNav()
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry=>{
    if (entry.target===cover) {
      cover.querySelector('.skyscape').classList.toggle('idle',!entry.isIntersecting)
      return
    }
    if (!entry.isIntersecting) return
    entry.target.classList.add('in-view')
    observer.unobserve(entry.target)
  }), {rootMargin:'0px 0px 30px 0px'})
  observer.observe(cover)
  document.querySelectorAll('.reveal').forEach(el=>{
    if (el.getBoundingClientRect().top > innerHeight) {
      observer.observe(el)
    }
  })
}
