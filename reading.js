// Short introductions point back to the original paragraph or its engraved plate.
const previews = [
  {
    text:'Sau ngày đất nước thống nhất, nhà văn bắt đầu viết nhiều hơn về những mất mát còn lại sau chiến tranh. Bài viết lần theo các mốc từ 1975 đến 2007, dừng lâu hơn ở thời Đổi mới và sự trở lại của phóng sự.',
    links:[[3,'Đại hội VI'],[6,'Phóng sự thời Đổi mới']]
  },
  {
    text:'Nhĩ từng đi rất xa, cuối đời lại ao ước được đặt chân lên bãi bồi trước cửa nhà. Phùng chụp được một bức ảnh đẹp rồi chứng kiến cảnh bạo lực ngay trên bãi biển ấy. Qua hai lần nhìn lại, Nguyễn Minh Châu đặt ra câu hỏi về những gì con người dễ bỏ sót khi tin vào cái nhìn đầu tiên.',
    links:[[32,'Bãi bồi trong Bến quê'],[35,'Chiếc thuyền ngoài xa']]
  },
  {
    text:'Người con trong Tướng về hưu kể cả một quãng đời gia đình chỉ bằng vài câu ngắn. Trong Không có vua, một bữa ăn cũng đủ làm lộ những bất hòa. Nguyễn Huy Thiệp để người đọc tự nhận ra tính cách nhân vật qua cách họ nói và đối xử với người thân.',
    links:[[20,'Lời kể của người con'],[46,'Bữa cơm trong Không có vua']]
  },
  {
    text:'Truyện kể từ lúc Mây trở về. Phim cho khán giả dự đám cưới của San trước khi Mây cất tiếng gọi đò. Sự thay đổi ấy khiến người xem đón nhận cuộc gặp giữa hai cha con ở bến sông với một nỗi lo mà Mây chưa biết.',
    links:[[8,'Hai cách mở đầu'],[12,'Hai đoạn kết']]
  },
  {
    text:'Qua những chuyến đi theo đàn vịt của chị em Nương, ta thấy một gia đình liên tục phải rời nơi vừa đến. Bài viết tìm hiểu cách Nguyễn Ngọc Tư đưa nhịp sống đồng nước và lời ăn tiếng nói của người Nam Bộ vào truyện.',
    links:[[4,'Không gian Nam Bộ'],[6,'Lời ăn tiếng nói']]
  },
  {
    text:'Một câu chuyện trong nhà có thể bất ngờ đổi giọng như một bài bình luận. Bài viết theo dõi những chỗ chuyển giọng ấy để tìm hiểu tiếng cười giễu nhại trong văn Phạm Thị Hoài.',
    links:[[5,'Giọng giễu nhại'],[6,'Ngôn ngữ kể chuyện']]
  }
]
function readingGuide() {
  return `<dl class="reader-guide">
    <dt>${icon('list')} Mục lục</dt><dd>Chọn tên một phần để đến ngay đoạn muốn đọc. Chọn “Xem cả 6 bài” để mở mục lục tạp chí.</dd>
    <dt><b>Aa</b> Cỡ chữ</dt><dd>Nhấn A+ để phóng to hoặc A− để thu nhỏ. Bạn có thể đổi màu giấy ngay bên dưới.</dd>
    <dt>${icon('bookmark')} Lưu bài</dt><dd>Nhấn “Lưu bài” để thêm vào Kệ sách. Khi mở lại trên trình duyệt này, bạn có thể đọc tiếp từ chỗ đã dừng.</dd>
    <dt>${icon('pen')} Lưu một câu</dt><dd>Nhấn giữ đoạn văn trên điện thoại hoặc bôi đen câu bạn thích trên máy tính. Chọn “Lưu đoạn” hay “Tải ảnh”.</dd>
    <dt>${icon('close')} Đóng</dt><dd>Trở về nơi bạn đã mở bài viết.</dd>
  </dl><button data-close class="read-link">Tiếp tục đọc ${icon('right')}</button>`
}

function bookcase(list) {
  const titles = ['Sau 1975','Nguyễn Minh Châu','Nguyễn Huy Thiệp','Người trở về','Nguyễn Ngọc Tư','Phạm Thị Hoài']
  return `<div class="bookcase" aria-label="Mở sách">${list.map(i=>
    `<button data-read="${i}" aria-label="Đọc ${articles[i].title}" title="${articles[i].title}">
      <span class="binding"><span class="jacket">
        <small>Miền văn · ${pad(i)}</small>
        <img src="assets/section-${articles[i].section}.webp" alt="">
        <span>${titles[i]}</span>
      </span></span>
    </button>`).join('')}</div>`
}

function decorateReading(id,paper,showTips) {
  const preview = previews[id]
  const tips = showTips && !storage.get('guide-seen',false) && !progress(id)
  const intro = paper.querySelector('.rd-intro')
  intro.insertAdjacentHTML('beforeend',`
    <div class="preface">
      ${tips?`<aside class="rd-tip">
        <span>Dùng <b>Mục lục</b> để đến phần muốn đọc. Chọn <b>Cỡ chữ</b> để phóng to.</span>
        <button data-rd="guide">Hướng dẫn</button>
        <button data-got-it aria-label="Đóng gợi ý">${icon('close')}</button>
      </aside>`:''}
      <details class="brief">
        <summary>${icon('book')} Đọc nhanh <span>1 phút</span> ${icon('down')}</summary>
        <p>${preview.text}</p>
        ${preview.links.map(([src,title])=>`<button data-passage="${src}">${title} ${icon('right')}</button>`).join('')}
      </details>
    </div>`)
  if (tips) {
    const note = intro.querySelector('.rd-tip')
    note.querySelector('[data-got-it]').onclick = () => {
      note.remove()
      intro.querySelector('summary').focus({preventScroll:true})
    }
    storage.set('guide-seen',true)
  }
  paper.querySelector('.rd-flower').insertAdjacentHTML('afterend',`
    <div class="rd-end" hidden role="status">
      <span class="done-stamp">Đã đọc · ${pad(id)}</span>
      <div class="postcard">
        <small>Miền văn &nbsp; ◆ &nbsp; Số 01 &nbsp; · &nbsp; 06 / 06</small>
        <h3>Cảm ơn bạn đã đọc cùng Miền văn.</h3>
        <p>Bạn đã đi hết sáu bài viết. Khi gấp số báo này lại, bạn còn nghe thấy giọng ai?</p>
        <em>Ban biên tập Miền văn</em>
      </div>
    </div>`)
  // The vignette is optional. It never changes source offsets or the quoted text.
  for (const art of paper.querySelectorAll('.ink-plate')) {
    const plate = art.dataset.plate
    const visual = art.querySelector('.etch')
    const ornament = document.createElement('span')
    ornament.className = 'vignette'
    visual.before(ornament)
    ornament.append(visual)
    let scene = ''
    if (id===1 && plate==='35') {
      scene = '<i class="sea-haze"></i><i class="finder"></i><i class="aperture"></i>'
      ornament.addEventListener('animationstart',e=>{
        if (e.animationName!=='shutter' || modal.open || !isReading()) return
        const box = art.getBoundingClientRect()
        if (box.bottom>70 && box.top<innerHeight) window.soundCue?.('shutter')
      })
      art.insertAdjacentHTML('beforeend','<button class="beyond" data-passage="36">Điều gì ở ngoài khung ảnh? '+icon('right')+'</button>')
    } else if (id===2) {
      scene = '<i class="proof">'+(plate==='36'?'Tướng về hưu':'Không có vua')+'</i>'
    } else if (id===3) {
      scene = '<i class="reel-edge"></i>'
    } else if (id===4) {
      scene = `<svg class="delta" viewBox="0 0 500 240" fill="none">
        <g stroke="#48301c" stroke-width="1.6" stroke-linecap="round" class="egrets">
          <path d="M40 46q6-7 13 1q4-9 12-7M70 39q6-6 9 0q3-6 9-6M31 32q5-5 10 1q4-8 10-6"/>
        </g>
        <g class="hyacinth" stroke-width="1" stroke="#554727">
          <path fill="#7b8748" d="M85 199q-19-1-17-10t15 3q-9-20 2-18t2 19q12-21 19-12t-19 17q14-5 18 0Z"/>
          <path d="M86 198l10-30"/>
          <path stroke="#785574" fill="#a7839b" d="M93 181q-13-14 1-9q-2-15 5-9l-1 6q12-1 0 7q8-2-5 5Z"/>
          <path d="M64 202h47m-38 4h28m9-2h10"/>
        </g>
      </svg><i class="rain"></i>`
    } else if (id===5) {
      scene = '<i class="type-page">Thiên sứ</i><i class="city-window"></i>'
    }
    ornament.insertAdjacentHTML('beforeend','<span aria-hidden="true">'+scene+'</span>')
  }
}

// A temporary highlight marks the first visible line of the resumed paragraph.
function markReturn(area,block) {
  if (!block || reducedMotion.matches || !area.clientHeight) return
  if (!block.matches('p')) block = Array.from(area.querySelectorAll('.rd-body > p')).find(p=>p.offsetTop>=area.scrollTop)
  if (!block) return
  const rect = block.getBoundingClientRect()
  const line = parseFloat(getComputedStyle(block).lineHeight)
  const y = area.getBoundingClientRect().top
  const top = Math.max(0,Math.ceil((y-rect.top-2)/line)*line)
  if (top>=rect.height) return
  block.style.setProperty('--resume-top',top+'px')
  block.classList.add('resume-here')
}
