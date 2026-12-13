// Trang cuối dùng chung bản thảo và nguồn tư liệu với trang đọc.
;(() => {
  const page = document.querySelector('#closing')
  const online = 'https://namtran511.github.io/lnweb/'
  const bibliography = []
  const photos = []
  let count = 0
  articles.forEach((article, index) => {
    const draft = document.createElement('template')
    draft.innerHTML = article.body
    for (const figure of draft.content.querySelectorAll('figure[data-photo]')) {
      const [title, , source, url] = photoNotes[figure.dataset.photo]
      photos.push(`<li><a href="${url}" target="_blank" rel="noopener noreferrer">
        <span>${title}</span><span>${source} ↗</span></a></li>`)
    }
    const blocks = [...draft.content.children]
    const start = blocks.findIndex(el => el.matches('h3') && el.textContent.trim() === 'Tài liệu tham khảo')
    if (start < 0) return
    const entries = blocks.slice(start+1)
    count += entries.length
    bibliography.push(`<section>
      <h4><button data-read="${index}" data-target="src${start}">${article.title} ${icon('right')}</button></h4>
      ${entries.map(el => el.outerHTML).join('')}
    </section>`)
  })

  page.setAttribute('aria-labelledby', 'closing-title')
  page.innerHTML = `
    <div class="wrap">
      <div class="end-letter">
        <h2 id="closing-title">Lời kết</h2>
        <p>Cuối truyện <em>Người ở bến sông Châu</em>, những người lính công binh đang xây cầu bỗng dừng tay. Họ nghe Mây ru bé Cún.</p>
        <p>Khi gấp số báo này lại, bạn còn nghe thấy giọng ai?</p>
        <div class="end-sign">
          <span>Cảm ơn bạn đã đọc cùng Miền văn.</span>
          <div class="seal" aria-hidden="true"><span>Miền</span><span>văn</span></div>
        </div>
      </div>
      <div class="end-columns">
        <section>
          <h3>Ban biên tập</h3>
          <ul class="end-names">${editors.map(name => `<li>${name}</li>`).join('')}</ul>
        </section>
        <section>
          <h3>Ấn bản điện tử</h3>
          <dl>
            <dt>Hình ảnh</dt>
            <dd>Ảnh tư liệu trích từ bản thảo của nhóm. Tranh bìa, tranh chuyên mục và bộ ký họa được tạo bằng AI.</dd>
            <dt>Thiết kế web</dt>
            <dd>Codex hỗ trợ dàn trang và lập trình.</dd>
            <dt>Phông chữ</dt>
            <dd>
              <a href="assets/fonts/lora-license.txt" target="_blank" rel="noopener">Lora</a>,
              <a href="assets/fonts/bevietnampro-license.txt" target="_blank" rel="noopener">Be Vietnam Pro</a>,
              <a href="assets/fonts/playwritevn-license.txt" target="_blank" rel="noopener">Playwrite VN</a> và
              <a href="assets/fonts/ibmplexmono-license.txt" target="_blank" rel="noopener">IBM Plex Mono</a>.
            </dd>
          </dl>
        </section>
      </div>
      <details>
        <summary>Tài liệu tham khảo <span>${count} mục</span></summary>
        <div class="end-bibliography">${bibliography.join('')}</div>
      </details>
      <details>
        <summary>Nguồn tư liệu đọc thêm <span>${photos.length} mục</span></summary>
        <ol class="end-sources">${photos.join('')}</ol>
      </details>
      <div class="end-editions">
        <a href="${online}" class="end-online" target="_blank" rel="noopener">
          <img src="assets/official-qr.svg" width="123" height="123" alt="Mã QR của tạp chí Miền văn">
          <span>Đọc trực tuyến<span>namtran511.github.io/lnweb/ ↗</span></span>
        </a>
        <a href="assets/mien-van-so-01.pdf" class="end-download" download>
          <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
          Tải bản PDF · Số 01
        </a>
      </div>
    </div>`
})()
