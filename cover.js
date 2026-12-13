// The cover follows the visitor's clock, with a persistent manual override.
;(() => {
  const picker = $('#light')
  const periods = ['morning','day','evening','night']
  const choice = storage.get('light','auto')
  picker.value = periods.includes(choice) ? choice : 'auto'
  function setLight() {
    const hour = new Date().getHours()
    const auto = hour<5 || hour>=19 ? 'night' : hour<9 ? 'morning' : hour<16 ? 'day' : 'evening'
    const period = picker.value==='auto' ? auto : picker.value
    cover.dataset.light = period
    $('#light-name').textContent = picker.querySelector('[value="'+period+'"]').textContent
    picker.title = picker.selectedOptions[0].textContent + ' · Đổi ánh sáng bìa'
  }
  picker.onchange = () => {storage.set('light',picker.value);setLight()}
  setLight()
  setInterval(setLight, 60000)
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) setLight()})

  const pause = $('.motion')
  function motionLabel() {
    pause.hidden = systemMotion.matches
    const label = reducedMotion.matches ? 'Bật hiệu ứng' : 'Tạm dừng hiệu ứng'
    pause.title = label
    pause.setAttribute('aria-label',label)
    pause.classList.toggle('stopped',reducedMotion.matches)
  }
  pause.onclick = () => {
    const still = document.documentElement.toggleAttribute('data-still')
    storage.set('still',still)
    motionLabel()
    notice(still?'Đã tạm dừng hiệu ứng':'Đã bật hiệu ứng')
  }
  systemMotion.addEventListener('change',motionLabel)
  motionLabel()
  const lights = [[81,63],[90,73],[73,51],[83,48],[76,70],[61,57],[89,57],[54,71],[77,56],[94,67],[68,61],[86,76]]
  $('.fireflies').innerHTML = lights.map(([x,y],i)=>
    `<i style="left:${x}%;top:${y}%;animation-delay:-${i*1.7}s;animation-duration:${7+i%5}s"></i>`).join('')

  const post = $('.post'), seal = $('.envelope'), letter = $('#welcome')
  function openLetter(open) {
    post.classList.toggle('delivered',open)
    seal.setAttribute('aria-expanded',open)
    seal.inert = open
    letter.hidden = !open
    const target = open ? $('#welcome h2') : seal
    target.focus({preventScroll:true})
    const {top,bottom} = post.getBoundingClientRect()
    if (top < $('.masthead').offsetHeight || bottom>innerHeight)
      post.scrollIntoView({block:'center'})
    window.soundCue?.('page')
  }
  seal.onclick = () => openLetter(true)
  $('.refold').onclick = () => openLetter(false)
  document.addEventListener('click',event=>{
    if (event.target.closest('a[href="#letter"]') && letter.hidden) openLetter(true)
  })
})()
