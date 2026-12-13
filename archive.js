// Miền văn — Phòng tư liệu. Keep the photographs in manuscript order.
;(() => {
  const topics = {
    'Dấu mốc': [3, 7],
    'Chân dung': [1, 2, 6, 11],
    'Sách và tranh': [4, 8, 9, 10, 13, 14, 15, 16],
    'Điện ảnh': [5, 12]
  }
  const catalogue = articles.flatMap((article, articleId) => {
    const template = document.createElement('template')
    template.innerHTML = article.body
    return Array.from(template.content.querySelectorAll('figure[data-photo]'), figure => {
      const id = Number(figure.dataset.photo)
      const [title, note, source, url] = photoNotes[id]
      const {alt, src} = figure.querySelector('img')
      const topic = Object.keys(topics).find(name => topics[name].includes(id))
      return {id, articleId, title, note, source, url, topic, alt, src}
    })
  })
  const photo = id => catalogue.find(entry => entry.id === Number(id))
  const expandIcon = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>'
  const citation = item => `<a class="ar-source" href="${item.url}" target="_blank" rel="noopener noreferrer">${item.source} ${icon('right')}</a>`
  const dialog = document.createElement('dialog')
  dialog.id = 'mv-archive'
  document.body.append(dialog)
  const find = selector => dialog.querySelector(selector)
  const closeButton = '<button data-ar="close" aria-label="Đóng tư liệu">' + icon('close') + '</button>'
  const topicsList = ['Tất cả', ...Object.keys(topics)]
  let group, selection, single, gridTop, zoomLevel

  function show(view, label) {
    dialog.dataset.view = view
    dialog.setAttribute('aria-label', label)
    if (!dialog.open) dialog.showModal()
    find('.ar-top button').focus({preventScroll:true})
  }

  function showGrid(topic = topicsList[0], restore = false) {
    single = false
    group = catalogue.filter(item => item.topic === topic || topic === topicsList[0])
    dialog.innerHTML = `
      <div class="ar-top">
        <span class="ar-brand"><img src="assets/mark.svg" alt="">Miền văn</span>
        <h2>Phòng tư liệu</h2>${closeButton}
      </div>
      <div class="ar-filter">
        <div role="group" aria-label="Lọc tư liệu">${topicsList.map(name =>
          `<button data-topic="${name}" aria-pressed="${name === topic}">${name}</button>`
        ).join('')}</div>
        <select aria-label="Lọc tư liệu">${topicsList.map(name =>
          `<option ${name === topic ? 'selected' : ''}>${name}</option>`
        ).join('')}</select>
        <span role="status">${group.length} tư liệu</span>
      </div>
      <div class="ar-grid">${group.map(item =>
        `<button data-entry="${item.id}">
          <span class="ar-print ${item.topic === 'Sách và tranh' || item.id === 12 ? 'ar-book' : ''}">
            <img src="${item.src}" alt="" loading="lazy">
          </span>
          <span class="ar-label"><i>${pad(catalogue.indexOf(item))}</i>${item.title}</span>
        </button>`
      ).join('')}</div>`
    show('grid', 'Phòng tư liệu')
    if (restore) {
      find('.ar-grid').scrollTop = gridTop
      find(`[data-entry="${selection.id}"]`)?.focus({preventScroll:true})
    }
  }

  function showPhoto(item, fromReader = false) {
    selection = item
    single = fromReader
    const page = single ? '' : `
      <div class="ar-step">
        <button data-ar="prev" aria-label="Tư liệu trước">${icon('left')}</button>
        <span>${pad(group.indexOf(item))} / ${pad(group.length-1)}</span>
        <button data-ar="next" aria-label="Tư liệu tiếp theo">${icon('right')}</button>
      </div>`
    dialog.innerHTML = `
      <div class="ar-top">
        ${single ? '<span class="ar-brand">Tư liệu đọc thêm</span>' :
          `<button class="ar-return" data-ar="grid">${icon('left')} Phòng tư liệu</button>`}
        ${page}${closeButton}
      </div>
      <div class="ar-detail">
        <button class="ar-enlarge" data-ar="zoom" aria-label="Phóng to ảnh">
          <img src="${item.src}" alt="${item.alt}">
          <span>${expandIcon}</span>
        </button>
        <div class="ar-copy" aria-live="polite">
          <small>${item.topic}</small>
          <h2>${item.title}</h2>
          <p>${item.note}</p>
          <div class="ar-cite">Nguồn tư liệu &nbsp; ${citation(item)}</div>
          ${single ? '' : `<button data-ar="read">Xem trong bài ${icon('right')}</button>`}
        </div>
      </div>`
    show(single ? 'note' : 'detail', item.title)
  }

  function next(direction) {
    const index = (group.indexOf(selection) + direction + group.length) % group.length
    showPhoto(group[index])
    find(direction === 1 ? '[data-ar="next"]' : '[data-ar="prev"]').focus({preventScroll:true})
  }

  function enlarge() {
    dialog.innerHTML = `
      <div class="ar-top">
        <button class="ar-return" data-ar="shrink">${icon('left')} Trở lại</button>
        <div class="ar-step">
          <button data-ar="minus" aria-label="Thu nhỏ">−</button>
          <span role="status"></span>
          <button data-ar="plus" aria-label="Phóng to">+</button>
        </div>${closeButton}
      </div>
      <div class="ar-stage" tabindex="0" aria-label="Ảnh phóng to">
        <img src="${selection.src}" alt="${selection.alt}" draggable="false">
      </div>`
    show('zoom', selection.title)
    zoomLevel = 1
    const image = find('.ar-stage img')
    const stage = find('.ar-stage')
    stage.onpointerdown = event => {
      if (event.pointerType !== 'mouse' || event.button !== 0 || zoomLevel === 1) return
      const startX = stage.scrollLeft + event.clientX
      const startY = stage.scrollTop + event.clientY
      stage.setPointerCapture(event.pointerId)
      stage.onpointermove = pointer => stage.scrollTo(startX - pointer.clientX, startY - pointer.clientY)
    }
    stage.onlostpointercapture = () => { stage.onpointermove = null }
    image.onload = () => scale(0)
    if (image.complete) scale(0)
  }

  function scale(delta) {
    const stage = find('.ar-stage')
    if (!stage) return
    const image = stage.querySelector('img')
    if (!image.naturalWidth) return
    const old = zoomLevel
    zoomLevel = Math.max(1, Math.min(4, old + delta))
    const width = Math.min(stage.clientWidth, stage.clientHeight * image.naturalWidth / image.naturalHeight)
    // Keep the same area in view when zooming a scrolled photograph.
    const x = (stage.scrollLeft + stage.clientWidth / 2 - image.offsetLeft) / image.offsetWidth
    const y = (stage.scrollTop + stage.clientHeight / 2 - image.offsetTop) / image.offsetHeight
    stage.classList.toggle('is-zoomed', zoomLevel > 1)
    image.style.width = width * zoomLevel + 'px'
    stage.scrollLeft = image.offsetWidth * x - stage.clientWidth / 2
    stage.scrollTop = image.offsetHeight * y - stage.clientHeight / 2
    find('[data-ar="minus"]').disabled = zoomLevel === 1
    find('[data-ar="plus"]').disabled = zoomLevel === 4
    find('.ar-step span').textContent = Math.round(zoomLevel * 100) + '%'
  }

  function stepBack() {
    if (dialog.dataset.view === 'zoom') {
      showPhoto(selection, single)
      find('.ar-enlarge').focus({preventScroll:true})
    } else if (dialog.dataset.view === 'detail') {
      showGrid(group.length === catalogue.length ? topicsList[0] : selection.topic, true)
    } else dialog.close()
  }

  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    stepBack()
  })
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect()
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
      return
    }
    const button = event.target.closest('button')
    if (!button) return
    const {ar, entry, topic} = button.dataset
    if (entry) {
      gridTop = find('.ar-grid').scrollTop
      return showPhoto(photo(entry))
    }
    if (topic) {
      showGrid(topic)
      find('[aria-pressed="true"]').focus({preventScroll:true})
    }
    switch (ar) {
      case 'zoom': enlarge(); break
      case 'shrink':
      case 'grid': stepBack(); break
      case 'plus': scale(.5); break
      case 'minus': scale(-.5); break
      case 'close': dialog.close(); break
      case 'next': next(1); break
      case 'prev': next(-1); break
      case 'read':
        dialog.close()
        goRead(selection.articleId, 'photo' + selection.id)
    }
  })
  dialog.addEventListener('change', event => {
    if (event.target.matches('select')) {
      showGrid(event.target.value)
      find('select').focus({preventScroll:true})
    }
  })
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (dialog.dataset.view === 'zoom') {
      if (event.key === '+' || event.key === '=') scale(.5)
      if (event.key === '-') scale(-.5)
    } else if (dialog.dataset.view === 'detail') {
      if (event.key === 'ArrowLeft') next(-1)
      if (event.key === 'ArrowRight') next(1)
    }
  })
  window.addEventListener('resize', () => {
    if (dialog.open && dialog.dataset.view === 'zoom') scale(0)
  })
  window.openArchive = id => {
    group = catalogue
    gridTop = 0
    if (photo(id)) showPhoto(photo(id))
    else showGrid()
  }

  // The reader gives each image a dedicated note. On wide screens a marginal
  // note also follows the visible photograph, leaving the text unobstructed.
  const margin = document.createElement('aside')
  margin.className = 'ar-margin'
  margin.hidden = true
  const wide = matchMedia('(min-width: 1180px) and (min-height: 560px)')
  let observer
  const visible = new Set()
  function annotate(button) {
    const item = photo(button?.dataset.photoId)
    if (!item) {
      margin.hidden = true
      return
    }
    if (!margin.hidden && margin.dataset.entry === button.dataset.photoId) return
    margin.dataset.entry = item.id
    margin.hidden = false
    margin.innerHTML = `<div><small>Tư liệu · ${pad(catalogue.indexOf(item))}</small>
      <h3>${item.title}</h3><p>${item.note}</p>${citation(item)}</div>`
  }
  window.refreshPhotoNotes = destination => {
    observer?.disconnect()
    visible.clear()
    margin.hidden = true
    const reader = document.querySelector('#reader[open]')
    if (!reader || !wide.matches || !('IntersectionObserver' in window)) return
    reader.append(margin)
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      }
      const options = [...visible]
      const linked = options.find(el => el.dataset.photoId === destination)
      annotate(linked || options.find(el => el.matches(':hover,:focus-visible')) || options[0])
      if (linked) destination = undefined
    }, {rootMargin:'-18% 0px -12% 0px'})
    reader.querySelectorAll('[data-photo-id]').forEach(el => observer.observe(el))
  }
  wide.addEventListener('change', window.refreshPhotoNotes)
  document.querySelector('#reader')?.addEventListener('close', window.refreshPhotoNotes)
  window.addEventListener('popstate', () => { if (dialog.open) dialog.close() })
  document.addEventListener('pointerover', event => {
    const el = event.target.closest('#reader [data-photo-id]')
    if (el && wide.matches && event.pointerType !== 'touch') annotate(el)
  })
  document.addEventListener('focusin', event => {
    const el = event.target.closest('#reader [data-photo-id]')
    if (el && wide.matches) annotate(el)
  })
  document.addEventListener('click', event => {
    const el = event.target.closest('[data-photo-id]')
    if (!el || !photo(el.dataset.photoId)) return
    if (el.closest('#reader')) showPhoto(photo(el.dataset.photoId), true)
    else window.openArchive(el.dataset.photoId)
  })
})()
