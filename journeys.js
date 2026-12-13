// Stops point to existing photographs, manuscript blocks or illustrations.
const places = [
  {name:'Tây Bắc', x:52, y:47, side:'left', image:1, story:2, target:'photo1',
    title:'Những năm đứng lớp', author:'Nguyễn Huy Thiệp',
    text:'Trước khi viết văn, Nguyễn Huy Thiệp từng dạy học ở Tây Bắc. Ông trở lại miền núi ấy trong chùm truyện Những ngọn gió Hua Tát.'},
  {name:'Hà Nội', x:97, y:66, side:'right', image:7, story:0, target:'1986',
    title:'Tháng 12 năm 1986', author:'Những dấu mốc sau 1975',
    text:'Đại hội VI diễn ra tại Hà Nội. Tinh thần nhìn thẳng vào sự thật đã đi vào những trang phóng sự thời Đổi mới ra sao?'},
  {name:'Nghệ An', x:92, y:111, side:'left', image:6, story:1, target:'photo6',
    title:'Từ quê nhà Quỳnh Lưu', author:'Nguyễn Minh Châu',
    text:'Quỳnh Lưu, Nghệ An là quê của Nguyễn Minh Châu. Trong Bến quê, ông để Nhĩ ngắm bãi bồi bên kia sông từ khung cửa căn phòng mình.'},
  {name:'Cà Mau', x:78, y:340, side:'right', image:2, story:4, target:'plate4',
    title:'Đồng nước Đầm Dơi', author:'Nguyễn Ngọc Tư',
    text:'Nguyễn Ngọc Tư sinh tại Đầm Dơi, Cà Mau. Theo chiếc xuồng của chị em Nương, người đọc đi qua những cánh đồng và nghe tiếng nói miền Tây.'}
]
function placeNote(n) {
  const p = places[n]
  return `<img src="assets/doc/image${p.image}.webp" alt="${photoNotes[p.image][0]}">
    <small>${p.name} · ${p.author}</small><h3>${p.title}</h3><p>${p.text}</p>
    <button class="read-link" data-read="${p.story}" data-target="${p.target}">Đọc trong bài ${icon('right')}</button>`
}
function literaryMap(n) {
  return `<p class="map-intro">Chọn một địa danh để tìm bài viết và tư liệu.</p>
  <div class="atlas">
    <div class="atlas-sheet">
      <svg viewBox="0 0 330 374" fill="none" stroke="#92704c" stroke-width=".95" aria-hidden="true">
        <defs>
          <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <rect width="4" height="4" fill="#ddbf8b" stroke="none"/><path d="M0 0v4" stroke="#c59f68"/>
          </pattern>
        </defs>
        <!-- Generalised coastline from Natural Earth 1:50m (public domain). -->
        <path fill="url(#hatch)" d="M59,312 60,315 59,318 58,320 57,315 55,313 58,311ZM145,56 142,56 140,58 138,59 136,60 133,61 132,63 132,65 128,69 126,68 124,68 121,69 119,68 117,67 118,72 119,74 114,78 115,81 113,84 111,86 106,91 103,91 98,100 98,103 97,105 97,107 96,111 94,112 94,114 96,119 98,122 100,125 103,129 105,131 107,131 111,135 113,138 113,143 110,142 113,144 118,151 122,154 127,158 128,162 132,164 136,168 140,171 142,173 142,175 145,175 147,175 148,177 150,179 152,180 152,182 155,185 156,188 159,192 161,194 162,196 164,197 166,201 167,205 168,210 170,212 170,216 171,220 172,222 173,225 173,227 175,232 174,234 173,232 174,238 174,241 174,245 176,251 177,253 177,258 178,261 176,259 175,257 173,260 175,266 173,265 173,273 174,275 173,277 173,275 172,277 172,280 172,282 171,284 169,284 168,287 168,290 164,290 161,293 158,294 155,297 152,299 150,299 148,300 146,304 143,304 136,308 134,309 132,310 130,311 128,310 126,309 124,306 123,310 122,312 120,311 118,308 115,310 117,310 119,312 119,314 116,314 113,314 115,315 118,316 119,318 117,321 116,323 114,324 112,322 105,315 106,317 113,325 114,327 115,329 113,331 110,331 106,328 100,321 98,320 104,328 105,330 107,332 106,334 91,341 89,344 87,348 84,350 83,352 78,353 75,353 78,349 76,348 76,339 77,330 78,325 80,324 82,323 82,321 81,319 79,318 77,318 76,316 74,316 71,316 71,314 69,313 67,311 69,310 73,308 76,309 78,307 80,305 81,302 80,300 84,300 86,301 89,299 93,298 95,298 97,298 99,301 101,300 104,302 106,302 105,299 106,297 104,296 100,292 99,289 99,286 98,284 100,283 102,280 104,280 107,281 109,282 111,282 111,277 113,275 116,275 119,273 122,273 125,270 127,268 129,268 131,267 133,269 135,266 136,262 136,258 135,255 135,253 134,251 136,246 137,241 136,236 134,233 133,229 132,227 132,221 134,218 135,216 136,214 135,212 135,210 136,208 135,206 136,204 138,201 138,198 136,196 134,195 131,193 130,191 128,188 128,186 132,184 133,182 131,181 129,179 126,176 124,175 122,174 121,171 119,171 117,172 116,170 114,168 114,164 114,162 112,160 109,156 102,150 100,147 97,145 95,143 94,140 93,138 91,135 90,133 87,132 84,129 83,127 82,125 82,123 83,121 80,120 74,118 71,117 69,115 60,109 58,108 56,107 57,105 59,104 59,102 58,99 61,98 64,98 70,99 74,96 76,94 77,92 78,90 78,87 76,86 73,86 73,84 72,82 69,81 67,81 67,79 69,78 71,77 70,75 68,74 66,72 62,69 60,69 55,71 53,72 52,74 50,74 48,74 46,73 41,71 38,70 33,63 33,61 34,57 35,54 35,52 33,51 32,49 31,51 29,52 28,50 27,48 25,45 21,40 18,38 17,36 19,34 21,32 22,30 23,28 25,27 27,28 30,30 32,31 35,34 38,33 39,31 42,28 44,27 46,31 48,30 49,28 56,32 58,31 58,29 59,27 61,26 63,26 65,28 70,26 72,26 74,25 76,24 76,21 76,19 78,18 80,17 84,15 86,14 88,14 90,16 92,19 95,21 97,22 99,23 101,23 104,22 106,23 107,25 109,25 112,24 114,24 116,24 119,27 117,30 115,31 114,33 114,35 114,37 116,38 117,41 116,44 118,44 121,46 123,46 124,48 128,51 130,51 132,53 134,53 138,53 141,52 144,55ZM116,351 114,350 116,349 116,351ZM128,311 126,313 127,311ZM121,72 119,71 119,69 121,71ZM137,63 134,65 134,62 136,62ZM135,69 133,70 135,69 135,67 135,69ZM125,73 122,72 125,71 125,73Z"/>
        <path stroke="#677668" stroke-width="1.3" d="M54 35q6 11 26 20t28 21M49 54q21 6 32 4M84 306l16 14m-21-12 13 17m-16-13 8 16"/>
        <path d="M32 46l6-9 4 7 5-6 8 9M66 38l6-11 6 10m62 167 7-13 8 11 5-6 5 7M237 169l3 2m7-7 3 1m-19 6 2 2m10 5 2-2m40 107-3 3m11-14-3 1m-29 16 3 2m-8 12-2 1m13-5 3 1m-2 8 1 2m-18 11-3 3m-17 1 3 3" stroke-width="2"/>
        <g fill="#776045" stroke="none" font-family="Lora,serif" font-style="italic" font-size="12">
          <text x="204" y="195">QĐ. Hoàng Sa</text><text x="214" y="269">QĐ. Trường Sa</text>
          <text x="224" y="126" transform="rotate(23 224 126)" letter-spacing="2">Biển Đông</text>
        </g>
        <g transform="translate(44 223)">
          <circle r="19"/><circle r="23" stroke-dasharray="1 3"/>
          <path d="M0-30L5-5 25 0 5 5 0 30-5 5-25 0-5-5Z" fill="#ae7845"/>
          <path d="M0-30L5-5 0 0 25 0 5 5 0 0 0 30-5 5 0 0-25 0-5-5 0 0Z" fill="#fbefd7"/>
          <text x="-4" y="-34" font-family="Lora" fill="#603b28">B</text>
        </g>
      </svg>
      ${places.map((p,i)=>`<button data-place="${i}" aria-pressed="${n===i}" style="left:${p.x/330*100}%;top:${p.y/374*100}%" class="${p.side}"><span>${p.name}</span></button>`).join('')}
      <span class="atlas-caption">Sơ đồ minh họa</span>
    </div>
    <div class="map-note" aria-live="polite">${placeNote(n)}</div>
  </div>`
}

modal.addEventListener('click',event=>{
  const btn = event.target.closest('[data-place]')
  if (!btn) return
  view.id = Number(btn.dataset.place)
  for (const pin of modal.querySelectorAll('[data-place]')) pin.setAttribute('aria-pressed',pin===btn)
  $('.map-note').innerHTML = placeNote(view.id)
  window.soundCue?.('pen')
  if (matchMedia('(max-width:600px)').matches) $('.map-note').scrollIntoView({block:'nearest'})
})
