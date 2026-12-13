// Số 01 · reading desk and editorial plates. Only the manuscript is searchable.
if (window.soundButton) $('.utilities').insertAdjacentHTML('afterbegin', soundButton())

function shelfHTML() {
  const tabs = {
    saved:['Đã lưu',[...saved],'Nhấn dấu trang trên bài viết để lưu vào kệ.'],
    reading:['Đang đọc',ids.filter(i=>progress(i)>0 && progress(i)<99),'Các bài đọc dở sẽ hiện ở đây.'],
    read:['Đã đọc',ids.filter(hasFinished),'Các bài đã đọc xong sẽ hiện ở đây.'],
    quotes:['Trích dẫn',[], '']
  }
  const [,list,empty] = tabs[view.shelf]
  const buttons = Object.entries(tabs).map(([key,[name,items]]) => {
    const n = key==='quotes' ? window.quoteCount?.() : items.length
    return `<button data-shelf="${key}" aria-pressed="${key===view.shelf}">${name}${n?' <span>'+n+'</span>':''}</button>`
  }).join('')
  const result = view.shelf==='quotes' ? window.quotesHTML?.() :
    list.length ? list.map(i=>`<div class="saved-row">${rows([i])}${saveButton(i)}</div>`).join('') :
    `<div class="empty">${icon('book')}<p>${empty}</p><button class="read-link" data-open="toc">Mở mục lục ${icon('right')}</button></div>`
  return `<div class="shelf-tabs" role="group" aria-label="Kệ sách">${buttons}</div>${result || ''}
    <p class="shelf-local">Lưu trên trình duyệt này</p>`
}
function refreshShelf() {
  if (!modal.open || view.type!=='saved') return
  const top = scrollArea.scrollTop
  $('#shelf').innerHTML = shelfHTML()
  scrollArea.scrollTop = top
}

// All text is taken from the local issue. Normalize Vietnamese diacritics
// for matching, retain original offsets, capitalization and punctuation for display.
const manuscriptIndex = articles.map((article,i)=>{
  const template = document.createElement('template')
  template.innerHTML = article.body
  const fields = [...template.content.children].map((node,position)=>{
    const photo = node.querySelector('figure')
    const raw = node.textContent.replace(/\s+/g,' ').trim().normalize('NFC')
    return {raw,plain:normalize(raw),target:photo?'photo'+photo.dataset.photo:'src'+position}
  })
  const header = [article.title, article.subtitle, article.intro, sections[article.section]]
    .filter(Boolean).map(raw=>({raw,plain:normalize(raw),target:'start'}))
  return {i,fields,header}
})
function markedText(text,q) {
  const span = document.createElement('span')
  const plain = normalize(text)
  let start = 0, at
  while (q && (at=plain.indexOf(q,start)) !== -1) {
    span.append(text.slice(start,at))
    const mark = document.createElement('mark')
    mark.textContent = text.slice(at,at+q.length)
    span.append(mark)
    start = at+q.length
  }
  span.append(text.slice(start))
  return span.innerHTML
}
function search() {
  const q = normalize($('#query').value)
  const results = $('#results')
  if (!q) {
    results.innerHTML = '<div class="results-label">Trong số này</div>'+rows(ids)
    return
  }
  const matches = []
  for (const {i,fields,header} of manuscriptIndex) {
    let hits = fields.filter(part=>part.plain.includes(q))
    hits.sort((a,b)=>Number(a.target.startsWith('photo'))-Number(b.target.startsWith('photo')))
    if (!hits.length) hits = header.filter(part=>part.plain.includes(q))
    if (!hits.length) continue
    const pos = (view.found[i] || 0) % hits.length
    const {raw,plain,target} = hits[pos]
    const at = plain.indexOf(q)
    const from = at>69 ? raw.lastIndexOf(' ',at-52)+1 : 0
    const to = raw.indexOf(' ',at+q.length+98)
    const snippet = (from?'… ':'')+raw.slice(from,to<0?undefined:to)+(to<0?'':'…')
    matches.push(`<div class="search-hit">
      <button class="row" data-read="${i}" data-target="${target}"><span>
        <strong>${markedText(articles[i].title,q)}</strong>
        <span class="match-copy">${markedText(snippet,q)}</span></span>${icon('right')}</button>
      ${hits.length>1 ? `<div class="hit-nav">
        <button data-hit="${i}" data-offset="${hits.length-1}" aria-label="Đoạn trước">${icon('left')}</button>
        <span>Đoạn ${pos+1} / ${hits.length}</span>
        <button data-hit="${i}" data-offset="1" aria-label="Đoạn tiếp theo">${icon('right')}</button></div>`:''}
    </div>`)
  }
  results.innerHTML = `<div class="results-label" role="status">${matches.length} bài viết</div>`+
    (matches.join('') || '<p class="empty">Không tìm thấy bài viết. Hãy thử tên nhà văn hoặc tác phẩm khác.</p>')
}
modal.addEventListener('click',e=>{
  const button = e.target.closest('[data-hit]')
  if (!button) return
  const {hit,offset} = button.dataset
  const current = button.closest('.search-hit').offsetTop - scrollArea.scrollTop
  view.found[hit] = (view.found[hit]||0)+Number(offset)
  search()
  const next = modal.querySelector(`[data-hit="${hit}"][data-offset="${offset}"]`)
  scrollArea.scrollTop = next.closest('.search-hit').offsetTop-current
  next.focus({preventScroll:true})
})
function markSearch(query) {
  if (!window.CSS?.highlights || !window.Highlight) return
  const phrase = normalize(query)
  if (!phrase) return
  const ink = new Highlight()
  // Ranges cross italic and plain inline text, leaving copied text and saved notes intact.
  for (const line of document.querySelectorAll('#reader :is(.rd-deck,#rd-title,.rd-body) :is(p,h2,h3,h4,figcaption)')) {
    if (!normalize(line.textContent).includes(phrase)) continue
    const walker = document.createTreeWalker(line,NodeFilter.SHOW_TEXT)
    const offsets = []
    let flat = ''
    while(walker.nextNode()) {
      const node = walker.currentNode
      for (let k=0;k<node.length;k++) {
        const letter = node.data[k]
        if (/\s/.test(letter) && flat.endsWith(' ')) continue
        const unit = /\s/.test(letter) ? ' ' : normalize(letter)
        if (unit) {offsets.push([node,k]); flat+=unit}
      }
    }
    for(let at=flat.indexOf(phrase);at>=0;at=flat.indexOf(phrase,at+phrase.length)) {
      const r = new Range()
      r.setStart(...offsets[at])
      const [end,k] = offsets[at+phrase.length-1]
      r.setEnd(end,k+1)
      ink.add(r)
    }
  }
  CSS.highlights.set('mv-found',ink)
}

const handPrints = [
  {title:'Bến quê', alt:'Khung cửa bên nhành bằng lăng nhìn ra bãi bồi', author:'Nguyễn Minh Châu',i:1,src:32},
  {title:'Chiếc thuyền ngoài xa',alt:'Thuyền đánh cá trên mặt biển mờ sương',author:'Nguyễn Minh Châu',i:1,src:35},
  {title:'Tướng về hưu', alt:'Chiếc mũ, cặp kính và lá thư trên bàn gỗ', i:2,src:36},
  {title:'Không có vua', alt:'Mâm cơm giữa nhà', i:2,src:46},
  {title:'Người ở bến sông Châu',alt:'Hàng râm bụt bên bến đò',author:'Sương Nguyệt Minh', i:3,src:3},
  {title:'Cánh đồng bất tận', alt:'Chiếc xuồng bên đàn vịt trên cánh đồng ngập nước',author:'Nguyễn Ngọc Tư', i:4,src:4},
  {title:'Phạm Thị Hoài',alt:'Chiếc máy đánh chữ và những trang bản thảo',i:5,src:6},
  {title:'Văn xuôi sau 1975',alt:'Những cuốn sách cũ và bút máy',i:0,src:9}
]
const routePlates = [0,1,4,5]
function engraving(n) {
  // White margins between vignettes vary slightly on the original engraved sheet.
  const [first,last]=[[0,332],[341,647],[650,954],[963,1254]][Math.floor(n/2)]
  const style = `--px:${n%2*100}%;--py:${first/(1254-last+first)*100}%;--sy:${1254/(last-first)*100}%;--ph:${last-first}`
  return `<span class="etch" role="img" aria-label="${handPrints[n].alt}" style="${style}"></span>`
}
$('.river-stops').innerHTML = routePlates.map((n,j)=>{
  const entry = handPrints[n]
  return `<button class="river-stop" data-river="${j}">${engraving(n)}<span class="station"><i>${pad(j)}</i></span>
    <span class="stop-title">${entry.title}</span><span class="stop-author">${entry.author}</span></button>`
}).join('')
function decorateStory(id,paper,source) {
  window.decorateQuotes?.(id,paper,source)
  if (!window.quoteCount?.()) {
    const tip = document.createElement('span')
    tip.className = 'rd-hint'
    tip.textContent = matchMedia('(pointer:coarse)').matches ? 'Nhấn giữ một đoạn để lưu vào Kệ sách.' : 'Bôi đen một câu để lưu vào Kệ sách.'
    paper.querySelector('.rd-deck').append(tip)
  }
  handPrints.forEach(({i,src,title},n)=>{
    if (i!==id) return
    const station = routePlates.indexOf(n)
    const plate = document.createElement('div')
    plate.className = 'ink-plate'
    plate.dataset.plate = src
    plate.innerHTML = `${engraving(n)}<div class="ink-caption">Minh họa bằng AI &nbsp;·&nbsp; <em>${title}</em></div>`
    source[src].before(plate)
    if (station<0) return
    const after = station===3 ? 'Về hành trình' : handPrints[routePlates[station+1]].title
    source[src].insertAdjacentHTML('afterend',`<div class="river-link">
      <span>Miền sông nước &nbsp;·&nbsp; ${pad(station)} / 04</span>
      <button data-river="${station+1}">${after} ${icon('right')}</button></div>`)
  })
}
document.addEventListener('click',event=>{
  const el = event.target.closest('[data-river]')
  if (!el) return
  const station = +el.dataset.river
  if (station===routePlates.length) {
    returningPanel = null
    $('#reader').addEventListener('close',()=>$('#journey').scrollIntoView(),{once:true})
    exitReader()
    return
  }
  const {i,src} = handPrints[routePlates[station]]
  if (isReading() && currentStory===i) {
    window.soundCue?.('page')
    jumpToSource(src,true)
  } else goRead(i,'plate'+src)
})

// The book's front board pivots around the spine, then hands off to the live index.
const book = $('.open-book')
book.addEventListener('pointermove',e=>{
  if (reducedMotion.matches || e.pointerType==='touch' || book.matches('.opened')) return
  const b=book.getBoundingClientRect()
  book.style.setProperty('--lean',((e.clientX-b.left)/b.width-.5)*19+'deg')
  book.style.setProperty('--rise',(.5-(e.clientY-b.top)/b.height)*15+'deg')
})
book.onpointerleave=()=>{
  book.style.removeProperty('--lean')
  book.style.removeProperty('--rise')
}
book.onclick=()=>{
  if (book.matches('.opened')) return
  book.classList.add('opened')
  window.soundCue?.('page')
  setTimeout(()=>{
    if (!document.querySelector('dialog[open]')) openView('toc')
    setTimeout(()=>book.classList.remove('opened'),250)
  },reducedMotion.matches?0:660)
}

$('.open-label').onclick=()=>book.click()
const reel = $('.film .frame')
reel.insertAdjacentHTML('beforeend','<span class="film-stock" aria-hidden="true"></span>')
if ('IntersectionObserver' in window) {
  const cinema = new IntersectionObserver(([entry])=>reel.classList.toggle('in-film',entry.isIntersecting))
  cinema.observe(reel)
}
for (const link of document.querySelectorAll('.read-link,.colophon a:not(.logo),.colophon button,.open-label,.signature,.interlude button,#menu button')) {
  link.classList.add('ink-link')
  link.addEventListener('pointermove',e=>{
    if (reducedMotion.matches || e.pointerType==='touch') return
    const box = link.getBoundingClientRect()
    link.style.setProperty('--travel',Math.min(100,6+100*(e.clientX-box.left)/box.width)+'%')
  })
  link.onpointerleave=()=>link.style.removeProperty('--travel')
}
