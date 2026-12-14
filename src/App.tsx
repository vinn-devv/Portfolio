import { useEffect, useRef, useState } from 'react'

type Skill = [string, string, string]

const skills: Skill[] = [
  ['HT', 'HTML5', 'Frontend'], ['CS', 'CSS3', 'Frontend'], ['JS', 'JavaScript', 'Frontend'],
  ['TS', 'TypeScript', 'Frontend'], ['Re', 'React', 'Frontend'], ['Tw', 'Tailwind CSS', 'Frontend'],
  ['RN', 'React Native', 'Mobile'], ['Ex', 'Expo', 'Mobile'], ['PH', 'PHP', 'Backend'],
  ['No', 'Node.js', 'Backend'], ['My', 'MySQL', 'Database'], ['Pg', 'PostgreSQL', 'Database'],
  ['Sq', 'SQLite', 'Database'], ['PS', 'PowerShell', 'Shell'], ['Gi', 'Git', 'Tools'],
  ['GH', 'GitHub', 'Tools'], ['VS', 'VS Code', 'Tools'], ['As', 'Android Studio', 'Tools'],
]

const projects = [
  { name: 'Inventra', description: 'Inventory management system built with PHP and MySQL.', tags: ['PHP', 'MySQL'], repo: 'https://github.com/vinn-devv/inventra' },
  { name: 'Neo', description: 'Browser-based flashcard and quiz app with spaced repetition.', tags: ['JavaScript', 'HTML', 'CSS'], repo: 'https://github.com/vinn-devv/neo', demo: 'https://vinn-devv.github.io/neo/neo.html' },
  { name: 'Weather App', description: 'City search with current weather and forecast.', tags: ['JavaScript', 'HTML', 'CSS'], repo: 'https://github.com/vinn-devv/Weather-App' },
]

function SkillTrack({ items, reverse = false }: { items: Skill[]; reverse?: boolean }) {
  const doubled = [...items, ...items]
  return <div className={`ll ${reverse ? 'reverse' : ''}`}><div className="tr"><ul>{doubled.map(([short, name, group], index) => <li className="lg" key={name + index}><b>{short}</b><span>{name}<small>{group}</small></span></li>)}</ul></div></div>
}

function Portrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const image = new Image()
    image.onload = () => {
      const size = 1080
      canvas.width = canvas.height = size
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) return
      context.drawImage(image, 0, 0, size, size)
      const frame = context.getImageData(0, 0, size, size)
      const pixels = frame.data
      const visited = new Uint8Array(size * size)
      const queue = new Int32Array(size * size)
      let head = 0, tail = 0
      const add = (index: number) => {
        if (index < 0 || index >= visited.length || visited[index]) return
        visited[index] = 1
        const offset = index * 4
        const red = pixels[offset], green = pixels[offset + 1], blue = pixels[offset + 2]
        if (red > 224 && green > 224 && blue > 224 && Math.max(red, green, blue) - Math.min(red, green, blue) < 32) queue[tail++] = index
      }
      for (let n = 0; n < size; n++) { add(n); add((size - 1) * size + n); add(n * size); add(n * size + size - 1) }
      while (head < tail) {
        const index = queue[head++], x = index % size
        pixels[index * 4 + 3] = 0
        if (x) add(index - 1)
        if (x < size - 1) add(index + 1)
        if (index >= size) add(index - size)
        if (index < size * (size - 1)) add(index + size)
      }
      // Feather the first antialiased pixels against the removed white backdrop.
      for (let index = 0; index < size * size; index++) {
        const offset = index * 4
        if (pixels[offset + 3] === 0) continue
        const x = index % size
        const edge = (x > 0 && pixels[offset - 4 + 3] === 0)
          || (x < size - 1 && pixels[offset + 4 + 3] === 0)
          || (index >= size && pixels[offset - size * 4 + 3] === 0)
          || (index < size * (size - 1) && pixels[offset + size * 4 + 3] === 0)
        if (!edge) continue
        const red = pixels[offset], green = pixels[offset + 1], blue = pixels[offset + 2]
        const darkest = Math.min(red, green, blue)
        if (darkest < 155 || Math.max(red, green, blue) - darkest > 42) continue
        const alpha = Math.max(0.12, Math.min(1, (255 - darkest) / 105))
        pixels[offset] = Math.max(0, Math.min(255, (red - 255 * (1 - alpha)) / alpha))
        pixels[offset + 1] = Math.max(0, Math.min(255, (green - 255 * (1 - alpha)) / alpha))
        pixels[offset + 2] = Math.max(0, Math.min(255, (blue - 255 * (1 - alpha)) / alpha))
        pixels[offset + 3] = Math.round(alpha * 255)
      }
      context.putImageData(frame, 0, 0)
    }
    image.src = '/renzo-portrait.jpg'
  }, [])
  return <canvas ref={canvasRef} className="portrait" role="img" aria-label="Portrait of Renzo Cabaya" />
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [wipe, setWipe] = useState<'light' | 'dark' | null>(null)
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* Storage may be unavailable. */ }
  }, [theme])

  const toggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2, y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    setWipe(next)
    document.documentElement.dataset.transition = 'true'
    if (next === 'dark') setTheme(next)
    requestAnimationFrame(() => {
      const layer = document.getElementById('theme-wipe')
      if (!layer) return
      const animation = layer.animate([
        { clipPath: `circle(${next === 'light' ? 0 : radius}px at ${x}px ${y}px)` },
        { clipPath: `circle(${next === 'light' ? radius : 0}px at ${x}px ${y}px)` },
      ], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 780, easing: 'cubic-bezier(.7,0,.2,1)' })
      animation.onfinish = () => {
        if (next === 'light') setTheme(next)
        delete document.documentElement.dataset.transition
        setWipe(null)
      }
    })
  }

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.rv')
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('in', entry.isIntersecting)), { threshold: 0.12, rootMargin: '-6% 0px -6% 0px' })
    elements.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const bar = document.getElementById('bar')
    let frame = 0
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        const height = document.documentElement.scrollHeight - window.innerHeight
        if (bar) bar.style.transform = `scaleX(${height > 0 ? window.scrollY / height : 0})`
        frame = 0
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => { window.removeEventListener('scroll', update); cancelAnimationFrame(frame) }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return <>
    {wipe && <div id="theme-wipe" className={`theme-wipe ${wipe}`} aria-hidden="true" />}
    <div id="bar" />
    <nav><div className="nav">
      <a href="#home" className="logo" onClick={closeMenu}>RC<span> / PORTFOLIO</span></a>
      <div className="nav-actions" style={{ display: "flex", gap: 10, alignItems: "center" }}><div className={`links ${menuOpen ? 'open' : ''}`} id="links">
        <a href="#home" onClick={closeMenu}>Home</a><a href="#skills" onClick={closeMenu}>Skills</a><a href="#projects" onClick={closeMenu}>Portfolio</a><a href="#contact" onClick={closeMenu}>Contact</a>
        <button className="btn-i" aria-label="Toggle light and dark mode" onClick={toggleTheme}>
          <svg className="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg className="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        </button>
      </div><button className="btn-i" id="menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 8h16M4 16h16"/></svg></button></div>
    </div></nav>
    <main>
      <section id="home" className="hero"><div className="hero-photo rv"><div className="portrait-glow"/><Portrait/><h1>Hi, I’m Renzo Cabaya</h1></div>
        <div className="specialties"><div>Web Developer</div><div>UI / UX Designer</div><div>Frontend Developer</div></div>
        <p className="hero-bio">An IT student and developer passionate about crafting clean, useful digital experiences for web and mobile.</p>
      </section>
      <section id="skills"><div className="sh rv"><div><p className="mono">01 / SKILLS</p><h2>Technical skills</h2></div><p className="mono">18 TECHNOLOGIES</p></div><div id="loops" className="rv"><SkillTrack items={skills.slice(0, 9)} /><SkillTrack items={skills.slice(9)} reverse /></div></section>
      <section id="projects"><div className="sh rv"><div><p className="mono">02 / PROJECTS</p><h2>Selected projects</h2></div><p className="mono">GITHUB / VINN-DEVV</p></div>
        <article className="card feat rv"><div className="txt"><p className="mono">FEATURED</p><h3>Gastador</h3><p>Android-first, local-first allowance and expense tracker for Filipino college students. Tracks available-to-spend balance, expenses, categories, history and insights, with on-device receipt scanning.</p><div className="chips" style={{ marginTop: 18 }}><span>React Native</span><span>Expo</span><span>TypeScript</span><span>Expo Router</span><span>SQLite</span></div><div className="row"><a className="b p" href="https://github.com/vinn-devv/gastador" target="_blank" rel="noopener noreferrer">View repository ↗</a></div></div><div className="vis" aria-hidden="true" /></article>
        <div className="grid pj">{projects.map(project => <article className="card rv" key={project.name}><h3>{project.name}</h3><p>{project.description}</p><div className="chips">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="row"><a className="lnk" href={project.repo} target="_blank" rel="noopener noreferrer">Repository ↗</a>{project.demo && <a className="lnk" href={project.demo} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}</div></article>)}</div>
      </section>
      <section id="contact" className="contact"><div className="cg"><div><p className="mono rv">03 / CONTACT</p><h2 className="rv">Let’s connect.</h2><p className="lead rv">Open to internships and conversations with other developers.</p></div><div className="rv"><a className="c" href="mailto:rens.gitlab@gmail.com">rens.gitlab@gmail.com<span>↗</span></a><a className="c" href="https://github.com/vinn-devv" target="_blank" rel="noopener noreferrer">GitHub<span>↗</span></a><a className="c" href="https://www.linkedin.com/in/renzo-dev/" target="_blank" rel="noopener noreferrer">LinkedIn<span>↗</span></a></div></div></section>
    </main>
    <footer className="mono"><span>© 2026 Renzo</span><span>Built with React, TypeScript and CSS</span></footer>
  </>
}
