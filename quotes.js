/* Miền văn — citations and readers' marginalia, stored on this device. */
;(() => {
  const storeKey = 'quotes'
  const data = storage.get(storeKey, [])
  const valid = q => q && Number.isInteger(q.id) && articles[q.id] && Number.isInteger(q.src) &&
    Number.isInteger(q.start) && typeof q.text === 'string' && q.text.trim()
  const shelf = Array.isArray(data) ? data.filter(valid) : []
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const same = (a,b) => a.id === b.id && a.src === b.src && a.start === b.start && a.text === b.text
  const isSaved = q => shelf.some(item => same(q,item))
  const photoIcon = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'
  let story, paper, extracts, picked, press
  const extras = {
    0: {src:3, stamp:'12 / 1986', text:'Đại hội VI của Đảng (tháng 12/1986) đề ra đường lối Đổi mới toàn diện, với tinh thần đổi mới tư duy và nhìn thẳng vào sự thật.'},
    3: {src:11, text:'Nỗi đau của người sống đôi khi kéo dài dai dẳng qua năm tháng, bởi họ phải tiếp tục tồn tại trong một thế giới đã thiếu vắng người thân yêu.'}
  }
  const sourceTitle = q => articles[q.id].title
  const reader = () => document.querySelector('#reader')
  function actions(q, compact = false) {
    const saved = isSaved(q)
    const label = saved ? 'Bỏ lưu trích dẫn' : 'Lưu trích dẫn'
    return `<span class="q-actions">
      <button type="button" data-q="save" aria-label="${label}" title="${label}" aria-pressed="${saved}">${icon('bookmark')}${saved ? 'Đã lưu' : compact ? 'Lưu đoạn' : 'Lưu trích dẫn'}</button>
      <button type="button" data-q="png" title="Tải ảnh trích dẫn" aria-label="Tải ảnh trích dẫn">${photoIcon}Tải ảnh</button>
    </span>`
  }

  window.decorateQuotes = (id, article, source) => {
    if (article.dataset.quoted) return
    article.dataset.quoted = 'true'
    story = id
    paper = article
    extracts = []
    dismiss()
    const extra = extras[id]
    if (extra && source[extra.src]?.textContent.includes(extra.text)) {
      const el = document.createElement('blockquote')
      el.textContent = extra.text
      if (extra.stamp) el.dataset.stamp = extra.stamp
      source[extra.src].after(el)
    }
    for (const el of paper.querySelectorAll('.rd-body > blockquote')) {
      const credit = el.querySelector('cite')?.textContent || ''
      const text = el.firstChild.textContent.trim().replace(/^“|”$/g,'')
      const src = source.findIndex(p => p.matches('p') && p.textContent.includes(text))
      if (src === -1) continue
      const stamp = el.dataset.stamp
      const kind = stamp ? 'date' : credit ? 'literary' : 'note'
      const q = {id, src, start:source[src].textContent.indexOf(text), text, credit, stamp, kind}
      el.dataset.excerpt = extracts.length
      extracts.push(q)
      el.removeAttribute('aria-hidden')
      el.classList.add('q-card','q-'+kind)
      el.innerHTML = `
        ${kind==='date' ? `<span class="q-stamp">${stamp}</span>` : ''}
        ${kind==='note' ? '<span class="q-label">Lời bình</span>' : ''}
        <span class="q-text">${kind==='literary' ? '“'+esc(text)+'”' : esc(text)}</span>
        ${credit ? `<cite>${esc(credit)}</cite>` : ''}${actions(q)}`
    }
    refreshHighlights()
  }

  // Ranges can span italic titles and other inline elements. Neither saving
  // nor restoring them changes the original nodes used by the reader.
  function locate(q, paragraph) {
    const content = paragraph.textContent
    const start = content.startsWith(q.text,q.start) ? q.start : content.indexOf(q.text)
    if (start < 0) return
    const end = start + q.text.length
    const nodes = document.createTreeWalker(paragraph,NodeFilter.SHOW_TEXT)
    const range = new Range()
    let node, offset = 0
    while ((node = nodes.nextNode())) {
      if (start >= offset && start < offset + node.length) range.setStart(node,start-offset)
      if (end <= offset + node.length) {
        range.setEnd(node,end-offset)
        return range
      }
      offset += node.length
    }
  }
  function paragraph(src) {
    return paper?.querySelector(`.rd-body > p[data-src="${src}"]`)
  }
  function refreshHighlights() {
    if (!paper) return
    const ranges = []
    paper.querySelectorAll('.q-marked').forEach(p => p.classList.remove('q-marked'))
    for (const q of shelf) {
      if (q.id !== story) continue
      const p = paragraph(q.src)
      if (!p) continue
      const hit = locate(q,p)
      if (!hit) continue
      if (CSS.highlights) ranges.push(hit)
      else p.classList.add('q-marked')
    }
    if (CSS.highlights) CSS.highlights.set('mv-ink',new Highlight(...ranges))
  }
  function toggle(q) {
    const index = shelf.findIndex(item => same(q,item))
    if (index !== -1) shelf.splice(index,1)
    else {
      shelf.unshift(q)
      window.soundCue?.('pen')
    }
    const ok = storage.set(storeKey,shelf)
    notice(!ok ? 'Chỉ lưu trong phiên này' : index !== -1 ? 'Đã bỏ lưu trích dẫn' : 'Đã lưu vào Kệ sách')
    paper?.querySelectorAll('[data-excerpt]').forEach(el => {
      const item = extracts[el.dataset.excerpt]
      if (same(item,q)) {
        const btn = el.querySelector('[data-q="save"]')
        const saved = isSaved(q)
        btn.title = saved ? 'Bỏ lưu trích dẫn' : 'Lưu trích dẫn'
        btn.setAttribute('aria-label',btn.title)
        btn.setAttribute('aria-pressed',saved)
        btn.innerHTML = icon('bookmark')+(saved ? 'Đã lưu' : 'Lưu trích dẫn')
      }
    })
    refreshHighlights()
  }

  window.quoteCount = () => shelf.length
  window.quotesHTML = () => shelf.length ? shelf.map((q,index) =>
    `<div class="q-item" data-quote-index="${index}">
      <button data-q="jump">
        <span>“${esc(q.text)}”</span>
        ${q.credit ? `<cite>${esc(q.credit)}</cite>` : ''}
        <small>${esc(sourceTitle(q))} ${icon('right')}</small>
      </button>
      <div class="q-actions">
        <button data-q="jump">${icon('book')}Đọc lại</button>
        <button data-q="png">${photoIcon}Tải ảnh</button>
        <button data-q="remove">${icon('close')}Bỏ lưu</button>
      </div>
    </div>`).join('') :
    `<div class="empty">${icon('bookmark')}<p>Chưa có trích dẫn nào.</p>Chọn “Lưu trích dẫn” dưới một lời bình, bôi đen câu yêu thích hoặc nhấn giữ một đoạn văn để lưu vào đây.</div>`

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-q]')
    if (!button) return
    const card = button.closest('[data-excerpt]')
    const row = button.closest('[data-quote-index]')
    const q = row ? shelf[row.dataset.quoteIndex] : card ? extracts[card.dataset.excerpt] : picked
    if (!q) return
    if (!card && !row) {
      dismiss()
      window.getSelection().removeAllRanges()
    }
    switch (button.dataset.q) {
      case 'remove':
        toggle(q)
        window.refreshShelf()
        break
      case 'save':
        toggle(q)
        break
      case 'png':
        saveArt(q).catch(() => notice('Không thể tạo ảnh. Vui lòng thử lại.'))
        break
      case 'jump':
        if (reader().open && story === q.id) {
          closeView(true)
          window.jumpToSource(q.src)
        } else goRead(q.id,'src'+q.src)
        // A selected sentence may be well below the top of a long paragraph.
        const p = paragraph(q.src)
        const range = p && locate(q,p)
        const box = range?.getBoundingClientRect()
        if (box && box.bottom > innerHeight - 20 && box.top > innerHeight * .3) {
          p.closest('.rd-scroll').scrollTop += box.top - innerHeight * .24
        }
        break
    }
  })

  // Let people keep a sentence they select or a paragraph they press and hold.
  const tray = document.createElement('div')
  tray.className = 'q-tray'
  tray.setAttribute('role','group')
  tray.setAttribute('aria-label','Lưu đoạn văn')
  tray.onpointerdown = e => e.preventDefault()
  function dismiss() {
    clearTimeout(press?.timer)
    press = null
    picked = null
    tray.remove()
    paper?.querySelector('.q-pending')?.classList.remove('q-pending')
  }
  function offer(p, text, start) {
    if (!text || !reader().open || !p.isConnected) return
    const src = +p.dataset.src
    const exact = extracts.find(item => item.src === src && item.text === text)
    picked = exact || {id:story, src, text, start, kind:'passage'}
    tray.innerHTML = actions(picked,true)+`<button data-q="cancel" aria-label="Đóng">${icon('close')}</button>`
    reader().append(tray)
  }
  function offerSelection() {
    const selection = window.getSelection()
    if (!reader()?.open || !selection.rangeCount || selection.isCollapsed) return
    const range = selection.getRangeAt(0)
    const start = range.startContainer
    const p = (start.nodeType === Node.TEXT_NODE ? start.parentElement : start).closest('#reader .rd-body > p[data-src]')
    if (!p || !p.contains(range.endContainer)) return
    const before = new Range()
    before.selectNodeContents(p)
    before.setEnd(start,range.startOffset)
    const raw = range.toString()
    offer(p,raw.trim(),before.toString().length + raw.length - raw.trimStart().length)
  }
  document.addEventListener('pointerdown', e => {
    if (tray.contains(e.target)) return
    dismiss()
    if (e.pointerType !== 'touch' || e.target.closest('a,button')) return
    const p = e.target.closest('#reader .rd-body > p[data-src]')
    if (!p) return
    press = {x:e.clientX,y:e.clientY,timer:setTimeout(() => {
      p.classList.add('q-pending')
      offer(p,p.textContent.trim(),p.textContent.length-p.textContent.trimStart().length)
    },460)}
  },{passive:true})
  document.addEventListener('pointermove', e => {
    if (press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>10) dismiss()
  },{passive:true})
  document.addEventListener('pointercancel',() => {if (press && !picked) dismiss()})
  document.addEventListener('pointerup', event => {
    clearTimeout(press?.timer)
    press = null
    if (!picked && !tray.contains(event.target)) offerSelection()
  })
  document.addEventListener('keyup', event => {
    if (event.key === 'Escape' && picked) dismiss()
    else if (event.shiftKey) offerSelection()
  })
  window.addEventListener('story-open', () => {
    reader().querySelector('.rd-scroll').addEventListener('scroll', () => {
      if (picked || press) dismiss()
    },{passive:true})
  })
  document.addEventListener('close', e => {
    if (e.target.id === 'reader' && !e.target.open) {
      dismiss()
      CSS.highlights?.delete('mv-ink')
      paper = null
    }
  },true)

  // Draw the keepsake locally at print resolution. The source line and credit
  // stay with the text, including when the reader chooses a full paragraph.
  async function saveArt(q) {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    const pen = canvas.getContext('2d')
    const hand = q.kind === 'note', typed = q.kind === 'date'
    const bodyFont = size => typed ? `${size}px "IBM Plex Mono", monospace` :
      hand ? `${size}px "Playwrite VN", cursive` : `italic 500 ${size}px Lora, serif`
    const face = '600 56px Lora, serif'
    const creditFont = '500 31px Lora, serif'
    const caption = '400 28px "Be Vietnam Pro", sans-serif'
    const credit = q.credit || q.stamp
    const words = typed || hand ? q.text : '“'+q.text+'”'
    const sample = sourceTitle(q)+' Miền văn Số 01 '+(credit || '')
    await Promise.all([
      document.fonts.load(bodyFont(42),words),
      ...[face,creditFont,caption].map(f => document.fonts.load(f,sample))
    ])
    function wrap(text, font, width) {
      pen.font = font
      const result = []
      let line = ''
      for (const word of text.trim().split(/\s+/)) {
        const next = line ? line+' '+word : word
        if (pen.measureText(next).width <= width) line = next
        else {
          if (line) result.push(line)
          line = ''
          for (const ch of word) {
            if (pen.measureText(line+ch).width > width) { result.push(line); line = '' }
            line += ch
          }
        }
      }
      if (line) result.push(line)
      return result
    }
    const spacing = hand ? 1.95 : 1.49
    let size = typed ? 43 : hand ? 44 : 65
    let lines = wrap(words,bodyFont(size),924)
    while (lines.length*spacing*size > 750 && size > 30) {
      size -= 2
      lines = wrap(words,bodyFont(size),924)
    }
    const title = wrap(sourceTitle(q),caption,912)
    // Short extracts look best with balanced lines, especially in handwriting.
    if (lines.length > 1 && lines.length < 8) {
      for (let width = 895; width >= 480; width -= 24) {
        const candidate = wrap(words,bodyFont(size),width)
        if (candidate.length > lines.length) break
        lines = candidate
      }
    }
    const lineHeight = Math.round(spacing*size)
    const textHeight = lineHeight*lines.length + (credit ? 85 : 0)
    canvas.height = Math.max(1200,textHeight+550+title.length*42)
    const h = canvas.height
    const surface = pen.createLinearGradient(0,0,1200,h)
    surface.addColorStop(0,'#f8ebd0')
    surface.addColorStop(.44,'#fff8e8')
    surface.addColorStop(1,'#efe0c4')
    pen.fillStyle = surface
    pen.fillRect(0,0,1200,h)
    pen.strokeStyle = '#aa8b66'
    pen.lineWidth = 2
    pen.strokeRect(42,42,1116,h-84)
    pen.lineWidth = 1
    pen.strokeRect(51,51,1098,h-102)
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    const rust = '#903f2e'
    function text(value,y,font,color) {
      pen.font = font
      pen.fillStyle = color
      pen.fillText(value,600,y,964)
    }
    function rule(y) {
      pen.fillStyle = '#99784e'
      for (const side of [-1,1]) {
        pen.save()
        pen.translate(600,y)
        pen.scale(side,1)
        pen.fillRect(18,0,442,1.6)
        pen.beginPath()
        pen.moveTo(24,0)
        pen.bezierCurveTo(36,-16,50,-15,58,-14)
        pen.quadraticCurveTo(50,-5,24,0)
        pen.moveTo(24,0)
        pen.bezierCurveTo(36,16,50,15,58,14)
        pen.quadraticCurveTo(50,5,24,0)
        pen.fill()
        pen.restore()
      }
      pen.save()
      pen.translate(600,y)
      pen.rotate(Math.PI/4)
      pen.fillStyle = rust
      pen.fillRect(-7,-7,14,14)
      pen.restore()
    }
    text('Miền văn',145,face,'#412b1d')
    rule(222)
    const bottom = h-175-title.length*42
    const start = (222+bottom-textHeight+lineHeight)/2
    lines.forEach((line,i) => text(line,start+i*lineHeight,bodyFont(size),typed?'#3f281d':'#394531'))
    if (credit) text(credit,start+(lines.length-.5)*lineHeight+54,creditFont,rust)
    rule(bottom)
    text('SỐ 01    ·    BÀI '+pad(q.id),bottom+53,'500 23px "Be Vietnam Pro", sans-serif',rust)
    title.forEach((line,i) => text(line,bottom+112+i*42,caption,'#4f3726'))
    const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/png'))
    const link = document.createElement('a')
    link.download = `mien-van-bai-${pad(q.id)}-doan-${q.src+1}.png`
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href),30000)
  }
})()
