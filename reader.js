/* Miền văn — bàn đọc của số 01. The original manuscripts stay in issue.js. */
;(() => {
  const reader = document.createElement('dialog')
  reader.id = 'reader'
  reader.setAttribute('aria-labelledby', 'rd-title')
  document.body.append(reader)
  const find = selector => reader.querySelector(selector)
  const all = selector => [...reader.querySelectorAll(selector)]
  const reduced = reducedMotion
  const narrow = matchMedia('(max-width: 1099px)')
  const phone = matchMedia('(max-width: 700px)')
  const smallFilm = matchMedia('(max-width: 600px)')
  const shareIcon = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/></svg>'

  // Keys refer to top-level blocks in each manuscript, before typesetting.
  const outlines = [
    {2:'1975 · Hậu chiến',3:'1986 · Đổi mới',5:'1987 · Văn nghệ',7:'2007 · Hội nhập',8:'Cuộc thi Lửa mới'},
    {0:'Đặt vấn đề',8:'Cảm quan nghệ thuật',11:'Cơ sở hình thành',16:'Hai truyện ngắn',17:'Con người',29:'Thế giới',40:'Cái đẹp và hiện thực',50:'Nghệ thuật',58:'Kết luận',62:'Tài liệu tham khảo'},
    {0:'Đặt vấn đề',5:'Cơ sở khảo sát',10:'Nghệ thuật trần thuật',18:'Ngôn ngữ và giọng điệu',27:'Kết cấu',33:'Xây dựng nhân vật',43:'Hành động và lời nói',48:'Các hệ giá trị',53:'Ý nghĩa cách tân',58:'Kết luận',62:'Tài liệu tham khảo'},
    {3:'Chuyện của Mây',4:'Người trở về',8:'Hai cách mở đầu',10:'Kí ức chiến tranh',12:'Hai đoạn kết'},
    {2:'Hành trình sáng tác',4:'Không gian Nam Bộ',5:'Những phận đời',6:'Lời ăn tiếng nói',9:'Giọng kể'},
    {2:'Giọng văn',3:'Thế giới nhân vật',5:'Nghệ thuật giễu nhại',6:'Ngôn ngữ',7:'Chất trí tuệ',9:'Tài liệu tham khảo'}
  ]
  const extracts = [
    [],
    [[31,'Nhĩ từng đi khắp nơi nhưng không thể đặt chân đến bãi bồi ngay trước cửa nhà.'],
      [47,'Bức ảnh vẫn đẹp, nhưng vẻ đẹp ấy giờ đây không còn là một hình ảnh khép kín, tách rời đời sống.']],
    [[20,'Tôi đi làm, lấy vợ, sinh con. Mẹ tôi già đi. Cha tôi vẫn đi biền biệt','Nguyễn Huy Thiệp, Tướng về hưu'],
      [42,'Cả hai truyện đều khước từ mô hình nhân vật lí tưởng có sẵn, để con người hiện lên với những mâu thuẫn khó giải quyết.']],
    [],
    [[7,'Những gì không biết chúng tôi thử. Những gì không hiểu, chúng tôi chất thành khối trong lòng','Nguyễn Ngọc Tư, Cánh đồng bất tận']],
    [[7,'Phạm Thị Hoài sáng tạo ra hình thức truyện ngắn - tiểu luận.','Lã Nguyên']]
  ]

  let id, area, anchors, blocks, timer, observer, size, activePanel, lastSection, lastProgress
  function toolbar() {
    return `<div class="rd-bar">
      <button class="rd-logo" data-rd="exit" aria-label="Quay lại Miền văn"><img src="assets/mark.svg" alt="">Miền văn</button>
      <div class="rd-status"><span>Bài ${pad(id)} / ${String(articles.length).padStart(2,'0')}</span><span id="rd-time"></span></div>
      <div class="rd-tools">
        <button data-rd="outline" aria-expanded="false" aria-controls="rd-outline" aria-label="Mục lục bài viết" title="Mục lục bài viết">${icon('list')}<span>Mục lục</span></button>
        <button data-rd="style" aria-expanded="false" aria-label="Cỡ chữ và màu giấy" title="Cỡ chữ và màu giấy" aria-controls="rd-style"><b>Aa</b><span>Cỡ chữ</span></button>
        ${saveButton(id,true)}
        <button data-rd="more" aria-expanded="false" aria-controls="rd-more"><b>···</b><span>Thêm</span></button>
        <button data-rd="exit" aria-label="Đóng bài viết" title="Đóng bài viết">${icon('close')}<span>Đóng</span></button>
      </div>
      <div class="rd-track"><div></div></div>
    </div>
    <button class="rd-ribbon" data-rd="ribbon" title="Chuyển mục trong bài" aria-label="Chuyển mục trong bài" aria-controls="rd-outline"></button>
    <div id="rd-more" class="rd-menu" hidden>
      <div class="rd-kicker">Bài ${pad(id)} · <span id="rd-remaining"></span></div>
      <button data-rd="share">${shareIcon} Chia sẻ bài viết</button>
      ${window.soundButton?.(true) || ''}
      <button data-rd="guide">${icon('book')} Hướng dẫn đọc</button>
    </div>
    <div id="rd-style" class="rd-menu" hidden>
      <div class="rd-kicker">Cỡ chữ</div>
      <div class="rd-sizes"><button data-scale="-1" aria-label="Giảm cỡ chữ">A−</button><output></output><button data-scale="1" aria-label="Tăng cỡ chữ">A+</button></div>
      <div class="rd-kicker">Màu giấy</div>
      <div class="rd-themes"><button data-paper="ivory">Ngà</button><button data-paper="white">Trắng</button><button data-paper="lamp">Đèn vàng</button><button data-paper="night">Đêm</button></div>
    </div>`
  }

  function comparison() {
    const comparison = document.createElement('section')
    comparison.className = 'rd-compare'
    comparison.setAttribute('aria-label','Hai cách mở đầu')
    comparison.innerHTML = `<div class="rd-kicker">Hai cách mở đầu</div>
      <div class="rd-choices"><button data-side="0">Trang văn</button><button data-side="1">Màn ảnh</button></div>
      <div class="rd-pair">
        <div><h4>Trang văn</h4><p>Mây trở về đúng ngày San cưới vợ.</p></div>
        <div><h4>Màn ảnh</h4><p>Khán giả dự đám cưới trước, rồi mới theo người cha ra bến đò gặp Mây.</p></div>
      </div>`
    for (const [index, photo] of [15,12].entries()) {
      const figure = find(`figure[data-photo="${photo}"]`)
      const old = figure.parentElement
      figure.dataset.src = old.dataset.src
      comparison.querySelector('.rd-pair').children[index].querySelector('p').before(figure)
      old.remove()
    }
    return comparison
  }
  function chooseScene(n) {
    all('.rd-pair > div').forEach((el,index) => { el.hidden = smallFilm.matches && index !== n })
    all('.rd-choices button').forEach((el,index) => el.setAttribute('aria-pressed', index === n))
  }
  smallFilm.addEventListener('change', () => chooseScene(Number(find('[data-side][aria-pressed=true]')?.dataset.side || 0)))

  function typeset(showTips) {
    const a = articles[id]
    const paper = find('.reading')
    const isProfile = a.section === 3
    const title = isProfile ? a.title.split(' – ')[0] : a.title
      .replace(/văn xuôi|Việt Nam|nghệ thuật|truyện ngắn|Nguyễn Huy Thiệp|sau 1975|vẻ đẹp|lí tưởng|đời thường|trang văn|màn ảnh/g, phrase => '<span class="rd-nowrap">'+phrase+'</span>')
    const deck = isProfile ? a.title.slice(title.length+3) : (a.subtitle || a.intro)
    const leadPhoto = [3,6,1,5,2,11][id]
    const prev = id > 0 ? `<button data-article="${id-1}">${icon('left')} Bài trước</button>` : ''
    const next = id < articles.length-1 ? `<button data-article="${id+1}">Bài sau ${icon('right')}</button>` : ''
    const gesture = prev && next ? 'Vuốt sang trái hoặc phải để chuyển bài' :
      next ? 'Vuốt sang trái để đọc bài sau' : 'Vuốt sang phải để đọc bài trước'
    paper.innerHTML = `<div class="rd-intro ${id===3?'rd-film':id===0?'rd-report':'rd-portrait'}">
      <div class="rd-deck">
        <div class="rd-kicker">${sections[a.section]}</div>
        <h2 id="rd-title">${title}</h2>
        <p>${deck}</p>
        <div class="rd-duration">${a.minutes} phút đọc</div>
      </div>
    </div>
    <div class="rd-body">${a.body}</div>
    <div class="rd-flower" aria-hidden="true">❦</div>
    <div class="rd-turn">${prev}<button data-rd="contents">Xem cả 6 bài</button>${next}</div>
    <span class="rd-gesture">${gesture}</span>`
    const source = [...find('.rd-body').children]
    source.forEach((block,index) => { block.dataset.src = index })
    const figure = find(`figure[data-photo="${leadPhoto}"]`)
    const container = figure.parentElement
    if (id === 3) {
      figure.querySelector('figcaption').insertAdjacentHTML('beforeend',
        '<span class="film-credit">Ảnh phim <em>Người trở về</em> (2015)</span>')
    }
    find('.rd-intro').append(figure)
    if (!container.childElementCount) {
      figure.dataset.src = container.dataset.src
      container.remove()
    }
    for (const fig of all('figure')) {
      const img = fig.querySelector('img')
      const button = document.createElement('button')
      button.dataset.photoId = fig.dataset.photo
      button.setAttribute('aria-label','Xem tư liệu về '+img.alt)
      img.replaceWith(button)
      button.append(img)
    }
    const yearTags = {2:'1975',3:'1986',5:'1987',7:'2007'}
    anchors = [{el: find('.rd-intro'), name:'Đầu bài'}]
    for (const [index,name] of Object.entries(outlines[id])) {
      let el = source[index]
      if (!el) continue
      if (id === 3 && index==='8') {
        const panel = comparison()
        el.before(panel)
        el = panel
        chooseScene(0)
      } else if (el.matches('p')) {
        const heading = document.createElement('h3')
        if (id === 0 && yearTags[index]) {
          heading.dataset.year = yearTags[index]
          heading.className = 'rd-year'
          heading.textContent = yearTags[index]
        } else heading.textContent = name
        el.before(heading)
        el = heading
      }
      if (el.textContent.trim()==='Tài liệu tham khảo') el.classList.add('rd-refs')
      anchors.push({el,name})
    }
    for (const [index,quote,attribution] of extracts[id]) {
      if (!source[index]?.textContent.includes(quote)) continue
      source[index].insertAdjacentHTML('beforebegin',`<blockquote aria-hidden="true">“${quote}”${attribution?`<cite>${attribution}</cite>`:''}</blockquote>`)
    }
    find('#rd-outline').innerHTML = `<button data-rd="contents">${icon('book')} Xem cả 6 bài</button><div class="rd-kicker">Trong bài</div>${anchors.map(({name},i) => `<button data-jump="${i}">${name}</button>`).join('')}`
    window.decorateStory?.(id,paper,source)
    decorateReading(id,paper,showTips)
    blocks = [find('.rd-intro'), ...find('.rd-body').children]
  }
  function setPanel(panel) {
    activePanel = panel
    const ribbon = find('.rd-ribbon')
    ribbon.title = narrow.matches ? 'Chuyển mục trong bài' : 'Về đầu mục đang đọc'
    ribbon.setAttribute('aria-label',ribbon.title)
    for (const key of ['outline','style','more']) {
      find('#rd-'+key).hidden = key !== panel && (key !== 'outline' || narrow.matches)
      find('[data-rd="'+key+'"]').setAttribute('aria-expanded', key === panel)
    }
  }
  narrow.addEventListener('change', () => { if (reader.open) setPanel(null) })
  function setTheme(theme) {
    reader.dataset.theme = theme
    all('[data-paper]').forEach(b => b.setAttribute('aria-pressed', b.dataset.paper === theme))
  }
  function setSize(value) {
    size = Math.max(16, Math.min(26, Number(value) || 19))
    reader.style.setProperty('--rd-size',size+'px')
    find('.rd-sizes output').textContent = size+' px'
    find('[data-scale="-1"]').disabled = size===16
    find('[data-scale="1"]').disabled = size===26
  }
  // Position is relative to the paragraph, so a type-size change does not lose the thread.
  function topOf(el) {
    return el.getBoundingClientRect().top-area.getBoundingClientRect().top+area.scrollTop
  }
  function sourceAt(index,withPlate=false) {
    if (withPlate) {
      const plate = all('[data-plate]').find(el=>el.dataset.plate===String(index))
      if (plate) return plate
    }
    const el = all('.reading [data-src]').find(node => node.dataset.src === String(index))
    if (el?.closest('.rd-pair')) chooseScene(el.dataset.photo==='12' ? 1 : 0)
    return el
  }
  function jumpToSource(index,withPlate=false) {
    if (!reader.open) return false
    const el = sourceAt(index,withPlate)
    if (!el) return false
    setPanel(null)
    area.focus({preventScroll:true})
    area.scrollTop = el.closest('.rd-intro') ? 0 : topOf(el.closest('.rd-compare') || el)-28
    follow()
    return true
  }
  function capture() {
    const fraction = Math.min(1, Math.max(0, area.scrollTop/Math.max(1,area.scrollHeight-area.clientHeight)))
    const block = Math.max(0,blocks.findLastIndex(b => b.offsetHeight && topOf(b) <= area.scrollTop+2))
    const ratio = (area.scrollTop-topOf(blocks[block]))/Math.max(1,blocks[block].offsetHeight)
    return {fraction,block,ratio,source:blocks[block].dataset.src}
  }
  function restore(place) {
    if (!place?.fraction) {area.scrollTop = 0;return}
    const el = (place.source && blocks.find(b => b.dataset.src === place.source)) || blocks[place.block]
    const max = area.scrollHeight-area.clientHeight
    area.scrollTop = el && Number.isFinite(place.ratio) && place.fraction<.999 ?
      topOf(el)+el.offsetHeight*place.ratio : max*place.fraction
  }
  function remember() {
    clearTimeout(timer)
    if (reader.open) storage.set('progress-'+id,capture())
  }
  function follow() {
    const length = Math.max(1,area.scrollHeight-area.clientHeight)
    const position = Math.max(0, Math.min(1, area.scrollTop/length))
    const p = length - area.scrollTop < 2 ? 100 : Math.floor(position*100)
    area.classList.toggle('rd-can-swipe',phone.matches && length-area.scrollTop<=area.clientHeight*.32)
    find('.rd-track div').style.transform = 'scaleX('+position+')'
    find('.rd-ribbon').style.setProperty('--rd-fraction',position)
    if (lastProgress !== p) {
      // Keep the first completion on the shelf even when starting a reread.
      if (p >= 99 && lastProgress < 99) storage.set('finished-'+id,true)
      if (p===100 && lastProgress<100) {
        const end = find('.rd-end')
        if (end.hidden) {
          end.hidden = false
          if (ids.every(hasFinished)) end.classList.add('whole-issue')
          area.scrollTop += area.scrollHeight-area.clientHeight-length
        }
      }
      const remaining = Math.ceil((1-position)*articles[id].minutes)
      find('#rd-time').textContent = p===100 ? 'Đã đọc xong' : (p ? p+'% · Còn '+remaining : remaining)+' phút'+(p?'':' đọc')
      find('#rd-remaining').textContent = find('#rd-time').textContent
      lastProgress = p
    }
    const active = Math.max(0,anchors.findLastIndex(({el}) => topOf(el) <= area.scrollTop+Math.min(115,area.clientHeight*.2)))
    if (lastSection !== active) {
      find('[data-jump][aria-current]')?.removeAttribute('aria-current')
      const item = find('[data-jump="'+active+'"]')
      item.setAttribute('aria-current','location')
      if (!narrow.matches) {
        const list = item.parentElement
        if (item.offsetTop < list.scrollTop || item.offsetTop+item.offsetHeight > list.scrollTop+list.clientHeight)
          list.scrollTop = item.offsetTop-list.clientHeight/2
      }
      lastSection = active
    }
  }

  function launchReader(index,target) {
    const turn = reader.open ? (index > id ? 'next' : 'prev') : ''
    if (reader.open) remember()
    id = index
    clearTimeout(timer)
    observer?.disconnect()
    lastSection = lastProgress = -1
    reader.dataset.story = id
    if (find('.toast')) document.body.append(find('.toast'))
    reader.innerHTML = toolbar()+'<aside id="rd-outline" class="rd-menu" aria-label="Mục lục bài viết"></aside><div class="rd-scroll" tabindex="0"><article class="reading"></article></div>'
    if ((turn || returningPanel?.state.type==='saved') && !reduced.matches) {
      const fold = document.createElement('div')
      fold.className = 'rd-fold '+(turn || 'next')
      fold.addEventListener('animationend', () => fold.remove(), {once:true})
      fold.addEventListener('animationcancel', () => fold.remove(), {once:true})
      reader.append(fold)
    }
    area = find('.rd-scroll')
    typeset(!target || target==='start')
    setPanel(null)
    setSize(storage.get('font',19))
    setTheme(storage.get('paper','ivory'))
    if (!reader.open) reader.showModal()
    area.focus({preventScroll:true})
    const activeArea = area
    const destination = target?.match?.(/^photo(\d+)$/)?.[1]
    const sourceIndex = target?.match?.(/^(?:src|plate)(\d+)$/)?.[1]
    if (id===3 && destination==='12') chooseScene(1)
    const focus = sourceIndex ? sourceAt(sourceIndex,target.startsWith('plate')) :
      destination ? all('figure').find(el => el.dataset.photo===destination) :
      all('[data-year]').find(el => el.dataset.year===target)
    const saved = storage.get('progress-'+id,{})
    function arrange() {
      if (focus) {
        const isCover = focus.closest('.rd-intro')
        area.scrollTop = isCover ? 0 : topOf(focus.closest('.rd-compare') || focus)-28
      } else if (!target && saved?.fraction > 0 && Math.round(saved.fraction*100) < 99) {
        restore(saved)
        markReturn(area,blocks[saved.block])
      }
      else area.scrollTop = 0
      follow()
    }
    arrange()
    // Late font metrics and uncached plates can shift a chapter by several
    // screens. Re-anchor once, unless the reader has already moved on.
    const initial = area.scrollTop
    const pending = all('.reading img').filter(img => !img.complete && img.loading!=='lazy').map(img => img.decode())
    if (pending.length || document.fonts.status==='loading') {
      Promise.allSettled([document.fonts.ready,...pending]).then(() => {
        if (reader.open && area===activeArea && Math.abs(area.scrollTop-initial)<3) {
          arrange()
          window.refreshPhotoNotes?.(destination)
        }
      })
    }
    area.addEventListener('toggle',() => {
      if (area===activeArea && reader.open) follow()
    },true)
    area.addEventListener('scroll',() => {
      if (area!==activeArea || !reader.open) return
      follow()
      clearTimeout(timer)
      timer = setTimeout(remember,160)
    },{passive:true})
    if ('IntersectionObserver' in window && !reduced.matches) {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          entry.target.classList.add('rd-show')
          observer.unobserve(entry.target)
        }
      }, {root:area,threshold:.06})
      all('.rd-body blockquote,.rd-body .figures,.rd-year,.ink-plate,.rd-compare,.rd-intro figure').forEach(el => observer.observe(el))
    }
    window.refreshPhotoNotes?.(destination)
    window.dispatchEvent(new CustomEvent('story-open',{detail:{id,target}}))
  }
  function closeReader() {
    if (!reader.open) return
    remember()
    observer?.disconnect()
    if (find('.toast')) document.body.append(find('.toast'))
    reader.close()
    reader.replaceChildren()
  }
  function dismissPanel() {
    const previous = activePanel
    setPanel(null)
    find('[data-rd="'+previous+'"]')?.focus({preventScroll:true})
  }
  // Leave ordinary reading, selection, pinch zoom and edge gestures alone.
  let swipe
  reader.addEventListener('touchstart',event => {
    swipe = null
    const left = area.scrollHeight-area.scrollTop-area.clientHeight
    if (!phone.matches || activePanel || event.touches.length!==1 ||
        left>area.clientHeight*.32 || !area.contains(event.target) ||
        event.target.closest('a,button,input,select,textarea') || !window.getSelection().isCollapsed) return
    const {clientX:x,clientY:y} = event.touches[0]
    if (x>24 && x<innerWidth-24) swipe = {x,y,at:event.timeStamp,page:area}
  },{passive:true})
  reader.addEventListener('touchcancel',() => {swipe=null},{passive:true})
  reader.addEventListener('touchend',event => {
    const start = swipe
    swipe = null
    if (!start || start.page!==area || event.touches.length || event.timeStamp-start.at>560 ||
        !window.getSelection().isCollapsed) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX-start.x
    if (Math.abs(dx)<Math.max(54,innerWidth*.17) || Math.abs(dx)<2*Math.abs(touch.clientY-start.y)) return
    const destination = id + (dx<0 ? 1 : -1)
    if (articles[destination]) goRead(destination)
  },{passive:true})
  reader.addEventListener('cancel', e => {
    e.preventDefault()
    if (find('.q-tray')) return
    if (activePanel) dismissPanel()
    else exitReader()
  })
  reader.addEventListener('click', async e => {
    const el = e.target.closest('button')
    const d = el?.dataset || {}
    const command = d.rd
    if (activePanel && !e.target.closest('#rd-'+activePanel) && command!==activePanel) setPanel(null)
    if (command==='exit') exitReader()
    else if (command==='ribbon') {
      if (!narrow.matches) return find('[data-jump][aria-current]')?.click()
      setPanel('outline')
      const current = find('[data-jump][aria-current]')
      if (current && !current.closest('[hidden]')) {
        const list = current.parentElement
        list.scrollTop = current.offsetTop-list.clientHeight/2
        current.focus({preventScroll:true})
      }
    }
    else if (command==='contents') {
      remember()
      setPanel(null)
      openView('toc')
    }
    else if (command==='guide') {
      setPanel(null)
      openView(command)
    }
    else if (command==='outline' || command==='style' || command==='more') {
      setPanel(command===activePanel ? null : command)
      if (activePanel) find('#rd-'+activePanel+' button:not(:disabled)')?.focus({preventScroll:true})
    } else if (command==='share') {
      dismissPanel()
      const url = location.href
      try {
        if (navigator.share) await navigator.share({title:articles[id].title,url})
        else {
          await navigator.clipboard.writeText(url)
          notice('Đã sao chép liên kết bài viết')
        }
      } catch (error) {
        if (error.name!=='AbortError') window.prompt('Sao chép liên kết bài viết',url)
      }
    } else if ('jump' in d) {
      setPanel(null)
      const target = Number(d.jump)
      area.focus({preventScroll:true})
      area.scrollTo({top:target ? topOf(anchors[target].el)-24 : 0, behavior:reduced.matches?'auto':'smooth'})
    } else if ('passage' in d) {
      jumpToSource(+d.passage,true)
    } else if ('scale' in d) {
      const place = capture()
      setSize(size+Number(d.scale))
      if (!reduced.matches) find('.rd-body').animate?.([{opacity:.72},{opacity:1}],{duration:200})
      restore(place)
      follow()
      storage.set('font',size)
    } else if ('paper' in d) {
      setTheme(d.paper)
      storage.set('paper',d.paper)
    } else if ('side' in d) chooseScene(Number(d.side))
    else if ('article' in d) goRead(Number(d.article))
  })
  window.addEventListener('resize',() => {
    if (!reader.open) return
    follow()
  })
  window.addEventListener('pagehide',remember)
  document.addEventListener('visibilitychange',() => {if(document.hidden) remember()})
  Object.assign(window,{launchReader,closeReader,jumpToSource,isReading:()=>reader.open})
})()
