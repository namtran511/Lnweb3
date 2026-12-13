// All cues are synthesized locally. No audio context exists until the reader presses Play.
;(() => {
  const Audio = window.AudioContext || window.webkitAudioContext
  const tracks = {river:'Nước sông', birds:'Chim xa', page:'Lật trang', pen:'Bút trên giấy', shutter:'Màn trập', crickets:'Dế đêm'}
  const levels = Object.keys(tracks)
  const prefs = storage.get('sound', {}) || {}
  const selected = Object.fromEntries(levels.map(k => [k, prefs[k] !== false]))
  let volume = Number.isFinite(prefs.volume) ? Math.min(100, Math.max(0, prefs.volume)) : 35
  let mix, trigger

  // Band-limited noise supplies the river bed, paper and nib. The short
  // transients above it follow their own random schedules, not a repeating tape.
  function createMix() {
    const context = new Audio()
    const master = context.createGain()
    const channels = {}
    const timers = new Set()
    master.gain.value = 0
    master.connect(context.destination)
    for (const key of levels) {
      channels[key] = context.createGain()
      channels[key].gain.value = selected[key] ? 1 : 0
      channels[key].connect(master)
    }
    const rand = (lo,hi) => lo + Math.random()*(hi-lo)
    const noise = context.createBuffer(1, Math.round(context.sampleRate*3.4), context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let n=0;n<samples.length;n++) samples[n] = rand(-1,1)

    function later(fn, delay) {
      const timer = setTimeout(() => {timers.delete(timer); fn()}, delay*1000)
      timers.add(timer)
    }
    function stereo(channel,pan) {
      if (!context.createStereoPanner || !pan) return channels[channel]
      const node = context.createStereoPanner()
      node.pan.value = pan
      node.connect(channels[channel])
      return node
    }
    function rustle(hz,q,rate=1) {
      const source = context.createBufferSource()
      source.buffer = noise
      source.playbackRate.value = rate
      source.loop = true
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = hz
      filter.Q.value = q
      source.connect(filter)
      return {source,filter}
    }
    function envelope(start,length,level,attack) {
      const node = context.createGain()
      node.gain.setValueAtTime(0,start)
      node.gain.linearRampToValueAtTime(level,start+length*attack)
      node.gain.exponentialRampToValueAtTime(.00005,start+length)
      return node
    }
    function brush(channel,start,length,hz,to,level,pan,attack=.3,q=.85) {
      const {source,filter} = rustle(hz,q)
      filter.frequency.setValueAtTime(hz,start)
      filter.frequency.exponentialRampToValueAtTime(to,start+length)
      filter.connect(envelope(start,length,level,attack)).connect(stereo(channel,pan))
      source.start(start,rand(0,3))
      source.stop(start+length)
    }
    function whistle(channel,start,len,level,pan,from,peak,to,attack) {
      const bird = context.createOscillator()
      bird.frequency.setValueAtTime(from,start)
      bird.frequency.exponentialRampToValueAtTime(peak,start+len*.54)
      bird.frequency.exponentialRampToValueAtTime(to,start+len)
      bird.connect(envelope(start,len,level,attack)).connect(stereo(channel,pan))
      bird.start(start)
      bird.stop(start+len)
    }
    // Low swells and fine spray, gently varying on different time scales.
    function current(hz,level,rate,pan) {
      const {source,filter} = rustle(hz,.84,rand(.94,1.04))
      const gain = context.createGain()
      gain.gain.value = level
      const wave = context.createOscillator()
      const depth = context.createGain()
      wave.frequency.value = rate
      depth.gain.value = level*.26
      wave.connect(depth).connect(gain.gain)
      filter.connect(gain).connect(stereo('river',pan))
      wave.start()
      source.start(0,rand(0,3))
    }
    current(235,.42,.136,-.2)
    current(620,.28,.092,.42)
    current(1420,.15,.23,-.52)
    current(3300,.054,.174,.24)
    function lap() {
      if (selected.river) {
        const when = context.currentTime + .04
        const pan = rand(-.7,.7)
        brush('river',when,rand(.75,1.48),340,1250,.36,pan,.26)
        brush('river',when+.14,.86,1950,460,.18,pan,.36)
        // Short rising resonances of air bubbles in the receding water.
        for (let n=0;n<12;n++) {
          const hz = rand(335,1240)
          whistle('river',when+rand(.13,.84),rand(.016,.065),rand(.014,.049),pan,hz,hz*1.13,hz*1.3,.08)
        }
      }
      later(lap,rand(1.35,4.5))
    }
    function birdsong() {
      const when = context.currentTime + .025
      const pan = rand(-.8,.8), hz = rand(1550,2160)
      const notes = Math.random()<.5 ? [
        [0,.14,1,.9,1.26],[.135,.105,1.3,1.19,1.08],[.31,.24,1.13,1.46,1.15]
      ] : [
        [0,.18,.82,1.2,1.25],[.24,.23,1.2,1,.68]
      ]
      for (const [at,dur,from,high,to] of notes) {
        const v = rand(.042,.069)
        whistle('birds',when+at,dur,v,pan,hz*from,hz*high,hz*to,.3)
        whistle('birds',when+at+.083,dur*1.24,v*.15,-pan,hz*from,hz*high,hz*to,.38)
      }
    }
    function flock() {
      if (selected.birds && cover.dataset.light!=='night') birdsong()
      later(flock,rand(13,32))
    }
    function page() {
      const t = context.currentTime+.008
      brush('page',t,.09,1650,3600,.25,.35,.18)
      brush('page',t+.035,.36,720,4500,.62,0,.36)
      brush('page',t+.18,.26,2100,430,.43,-.45,.23)
      brush('page',t+.29,.17,510,185,.65,-.4,.11)
    }
    function pen() {
      const t = context.currentTime+.008
      for (const at of [0,.078,.143,.26]) {
        const freq = rand(1900,3000)
        brush('pen',t+at,rand(.06,.13),freq,freq*.64,rand(.28,.4),-.1+at,.23,1.8)
        brush('pen',t+at,.085,660,520,.25,0,.16,1.15)
      }
    }
    function shutter() {
      const t = context.currentTime+.012
      brush('shutter',t,.06,1900,720,.43,0,.1)
      brush('shutter',t+.075,.11,3100,540,.5,.1,.07)
    }
    function cricket() {
      const pan = rand(-.7,.7), start = context.currentTime+.01
      for (let n=0;n<4;n++)
        whistle('crickets',start+n*.047,.031,.024,pan,3820,4010,3950,.23)
    }
    function evening() {
      if (selected.crickets && cover.dataset.light==='night') cricket()
      later(evening,rand(3,8))
    }
    const accents = {birds:birdsong,page,pen,shutter,crickets:cricket}
    function update() {
      master.gain.setTargetAtTime(.85*volume/100,context.currentTime,.06)
      for (const key of levels)
        channels[key].gain.setTargetAtTime(selected[key] ? 1 : 0, context.currentTime,.035)
    }
    function close(immediate) {
      timers.forEach(clearTimeout)
      if (immediate) context.close()
      else {
        master.gain.setTargetAtTime(0,context.currentTime,.028)
        setTimeout(() => context.close(),170)
      }
    }
    update()
    later(lap,.32)
    later(flock,1.5)
    later(evening,.6)
    return {context,close,update,cue:key => accents[key]?.()}
  }

  const speaker = '<path d="M3 9h4l5-4v14l-5-4H3z"/>'
  const marks = {
    muted:speaker+'<path d="M16.5 9.5l5 5m0-5l-5 5"/>',
    on:speaker+'<path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>',
    play:'<path fill="currentColor" d="M7 4.5L19 12 7 19.5z"/>',
    pause:'<path stroke-width="4" d="M8.5 5.5v13m7-13v13"/>',
    river:'<path d="M2 8q2 2 5 0t5 0t5 0t5 0M2 13q2 2 5 0t5 0t5 0t5 0M2 18q2 2 5 0t5 0t5 0t5 0"/>',
    birds:'<path d="M2 10q6-1 10 6q2-7 10-9M9 5q3 0 5 3q1-3 5-4"/>',
    page:'<path d="M12 6Q8 3 2 5v14q6-2 10 1q4-3 10-1V5q-6-2-10 1v14"/>',
    pen:'<path d="m14 4 6 6M3 21l3-12L16 2l6 6-7 10-12 3 7-7"/><circle cx="11" cy="13" r="1.5"/>',
    crickets:'<path d="M3 17l5-9 5 9m-8-3 12-3 3 5H9m8-5 1-5m-1 6 5-4"/>',
    shutter:'<rect x="2" y="6" width="20" height="14" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M8 6V3h8v3"/>',
    exit:'<path d="M5 5l14 14M5 19 19 5"/>'
  }
  function glyph(key) {
    return `<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">${marks[key]}</svg>`
  }
  const panel = document.createElement('dialog')
  panel.id = 'sound-panel'
  panel.setAttribute('aria-labelledby','sound-title')
  panel.innerHTML = `
    <div class="snd-heading"><h2 id="sound-title">Âm thanh</h2>
      <button data-snd-close type="button" aria-label="Đóng bảng âm thanh">${glyph('exit')}</button>
    </div>
    <button type="button" class="snd-play" autofocus></button>
    <label class="snd-level"><span>Âm lượng</span><output for="snd-volume"></output>
      <input type="range" id="snd-volume" aria-label="Âm lượng" min="0" max="100" step="1" value="${volume}">
    </label>
    <div class="snd-list">${levels.map(key => `<label>${glyph(key)}${tracks[key]}<input type="checkbox" data-track="${key}" ${selected[key]?'checked':''}></label>`).join('')}</div>
    <p class="snd-feedback" role="status" hidden></p>`
  document.body.append(panel)
  const play = panel.querySelector('.snd-play')
  const level = panel.querySelector('#snd-volume')
  const message = panel.querySelector('.snd-feedback')
  const active = () => Boolean(mix && volume)
  const label = () => active() ? 'Âm thanh đang bật' : 'Âm thanh đang tắt'
  window.soundButton = (withLabel=false) => `<button class="sound-button${active()?' snd-enabled':''}" type="button" data-sound-toggle title="${label()}" aria-label="${label()}" aria-haspopup="dialog" aria-controls="sound-panel" aria-expanded="false">${glyph(active()?'on':'muted')}${withLabel?'<span>'+label()+'</span>':'<span class="compact-label">Âm thanh</span>'}</button>`
  function refresh() {
    document.querySelectorAll('[data-sound-toggle]').forEach(button => {
      button.querySelector('svg').outerHTML = glyph(active()?'on':'muted')
      const text = button.querySelector('span:not(.compact-label)')
      if (text) text.textContent = label()
      button.title = label()
      button.setAttribute('aria-label',label())
      button.classList.toggle('snd-enabled',active())
    })
    panel.querySelector('output').textContent = volume+'%'
    level.value = volume
    play.innerHTML = mix ? glyph('pause')+'Tạm dừng' : glyph('play')+'Bật âm thanh'
    play.disabled = !levels.some(k => selected[k])
    if (play.disabled) play.textContent = 'Chọn ít nhất một âm thanh'
  }
  function stop(now=false) {
    mix?.close(now)
    mix = undefined
    refresh()
  }
  function remember() {
    storage.set('sound',{volume,...selected})
    mix?.update()
    refresh()
  }
  play.onclick = async () => {
    if (mix) return stop()
    message.hidden = true
    try {
      if (!volume) volume = 35
      const current = mix = createMix()
      refresh()
      await current.context.resume()
      if (current !== mix) return
      if (!selected.river && !selected.birds) mix.cue(levels.find(k=>selected[k]))
    } catch {
      stop(true)
      message.textContent = 'Trình duyệt chưa phát được âm thanh. Hãy thử lại trong một thẻ mới.'
      message.hidden = false
    }
  }
  level.oninput = () => {volume = Number(level.value); remember()}
  panel.onchange = event => {
    const key = event.target.dataset.track
    if (!key) return
    selected[key] = event.target.checked
    if (!levels.some(k => selected[k])) stop()
    remember()
    if (selected[key]) mix?.cue(key)
  }
  function place() {
    const box = trigger.getBoundingClientRect()
    const inset = innerWidth < 500 ? (innerWidth-panel.offsetWidth)/2 : innerWidth-box.right
    panel.style.right = Math.max(12,Math.min(inset, innerWidth-panel.offsetWidth-12))+'px'
    panel.style.top = Math.max(8,Math.min(box.bottom+12, innerHeight-panel.offsetHeight-10))+'px'
  }
  panel.querySelector('[data-snd-close]').onclick = () => panel.close()
  panel.onclick = event => {
    if (event.target === panel) {
      const box = panel.getBoundingClientRect()
      if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) panel.close()
    }
  }
  panel.onclose = () => trigger?.setAttribute('aria-expanded','false')
  document.addEventListener('click', event => {
    const toggle = event.target.closest('[data-sound-toggle]')
    if (!toggle) return
    trigger = toggle
    trigger.setAttribute('aria-expanded','true')
    panel.dataset.theme = trigger.closest('#reader')?.dataset.theme || 'ivory'
    refresh()
    panel.showModal()
    panel.scrollTop = 0
    place()
  })
  window.addEventListener('resize',()=>{if(panel.open) place()})
  window.addEventListener('popstate',()=>panel.close())
  document.addEventListener('visibilitychange',()=>{if(document.hidden && mix) stop(true)})
  window.addEventListener('pagehide',()=>{if(mix) stop(true)})
  const previous = {}
  function cue(type) {
    if (!active() || !selected[type] || document.hidden) return
    const now = performance.now()
    if (now - (previous[type] ?? -1000) < 430) return
    previous[type] = now
    mix.cue(type)
  }
  window.soundCue = cue
  window.addEventListener('story-open', () => cue('page'))
  document.addEventListener('click',event => {
    if (event.target.closest('[data-save]')) cue('pen')
    if (event.target.closest('[data-open=toc],[data-section],[data-rd=contents],[data-ar=next],[data-ar=prev],[data-jump]')) cue('page')
  })
  document.addEventListener('input', event => {if(event.target.id==='query') cue('pen')})
})()
