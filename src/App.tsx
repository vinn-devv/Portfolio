import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type Skill = [string, string, string];
type Theme = "light" | "dark";

const skills: Skill[] = [
  ["HTML5", "Frontend", "html5"],
  ["CSS3", "Frontend", "css"],
  ["JavaScript", "Frontend", "javascript"],
  ["TypeScript", "Frontend", "typescript"],
  ["React", "Frontend", "react"],
  ["Tailwind CSS", "Frontend", "tailwindcss"],
  ["React Native", "Mobile", "react"],
  ["Expo", "Mobile", "expo"],
  ["PHP", "Backend", "php"],
  ["Node.js", "Backend", "nodedotjs"],
  ["MySQL", "Database", "mysql"],
  ["PostgreSQL", "Database", "postgresql"],
  ["SQLite", "Database", "sqlite"],
  ["PowerShell", "Shell", "powershell"],
  ["Git", "Tools", "git"],
  ["GitHub", "Tools", "github"],
  ["VS Code", "Tools", "visualstudiocode"],
  ["Android Studio", "Tools", "androidstudio"],
];

function SkillItems({ items }: { items: Skill[] }) {
  return (
    <ul>
      {items.map(([name, group, icon]) => (
        <li className="lg" key={name}>
          <img
            className="skill-icon"
            src={
              name === "PowerShell"
                ? "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/powershell/powershell-original.svg"
                : name === "VS Code"
                  ? "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg"
                  : `https://cdn.simpleicons.org/${icon}`
            }
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
          <span>
            {name}
            <small>{group}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

function SkillTrack({
  items,
  reverse = false,
}: {
  items: Skill[];
  reverse?: boolean;
}) {
  return (
    <div className={`ll ${reverse ? "reverse" : ""}`}>
      <div className="tr">
        <SkillItems items={items} />
        <div aria-hidden="true" style={{ display: "contents" }}>
          <SkillItems items={items} />
        </div>
      </div>
    </div>
  );
}

const projects = [
  {
    name: "Inventra",
    description: "Inventory management system built with PHP and MySQL.",
    tags: ["PHP", "MySQL"],
    repo: "https://github.com/vinn-devv/inventra",
  },
  {
    name: "Neo",
    description: "Browser-based flashcard and quiz app with spaced repetition.",
    tags: ["JavaScript", "HTML", "CSS"],
    repo: "https://github.com/vinn-devv/neo",
    demo: "https://vinn-devv.github.io/neo/neo.html",
  },
  {
    name: "Weather App",
    description: "City search with current weather and forecast.",
    tags: ["JavaScript", "HTML", "CSS"],
    repo: "https://github.com/vinn-devv/Weather-App",
  },
];

type Certificate = {
  image: string;
  alt: string;
  title: string;
  date: string;
};

function DepthCarousel({ items }: { items: Certificate[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [items.length, paused]);

  const offsetFor = (index: number) => {
    const raw = index - activeIndex;
    if (raw > items.length / 2) return raw - items.length;
    if (raw < -items.length / 2) return raw + items.length;
    return raw;
  };

  return (
    <div
      className="depth-carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      aria-label="Certificate carousel"
    >
      <div className="depth-carousel-stage">
        {items.map((item, index) => {
          const offset = offsetFor(index);
          const distance = Math.abs(offset);
          return (
            <button
              className={`certificate-card ${offset === 0 ? "active" : ""}`}
              key={item.title}
              type="button"
              aria-label={`Show ${item.title} certificate`}
              aria-current={offset === 0 ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
              style={{
                transform: `translateX(${offset * 24}%) translateZ(${-distance * 220}px) rotateY(${offset * -22}deg) scale(${1 - distance * 0.08})`,
                zIndex: items.length - distance,
                opacity: distance > 1 ? 0 : 1,
                filter: distance > 0 ? "blur(1px)" : "none",
                pointerEvents: distance > 1 ? "none" : "auto",
              }}
            >
              <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
              <span className="certificate-card-caption">
                <strong>{item.title}</strong>
                <small>{item.date}</small>
              </span>
            </button>
          );
        })}
      </div>
      <div className="certificate-controls">
        <button
          type="button"
          className="certificate-arrow"
          aria-label="Previous certificate"
          onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
        >
          ←
        </button>
        <div className="certificate-dots" aria-label="Choose certificate">
          {items.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className={index === activeIndex ? "selected" : ""}
              aria-label={`Show ${item.title}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="certificate-arrow"
          aria-label="Next certificate"
          onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
        >
          →
        </button>
      </div>
    </div>
  );
}

function readTheme(): Theme {
  try {
    return localStorage.getItem("theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const themeRef = useRef<Theme>(theme);
  const transitionQueue = useRef<
    { target: Theme; x: number; y: number }[]
  >([]);
  const transitionRunning = useRef(false);

  const runNextThemeTransition = () => {
    if (transitionRunning.current) return;

    const request = transitionQueue.current.shift();
    if (!request) return;

    const { target, x, y } = request;
    const root = document.documentElement;
    const applyTheme = () => {
      themeRef.current = target;
      flushSync(() => setTheme(target));
    };

    if (
      typeof document.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      applyTheme();
      runNextThemeTransition();
      return;
    }

    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const toLight = target === "light";
    transitionRunning.current = true;
    themeRef.current = target;
    root.classList.remove("vt-to-light", "vt-to-dark");
    root.classList.add(toLight ? "vt-to-light" : "vt-to-dark");
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-radius", `${radius}px`);

    let transition: ViewTransition;
    try {
      transition = document.startViewTransition(applyTheme);
    } catch {
      applyTheme();
      root.classList.remove("vt-to-light", "vt-to-dark");
      root.style.removeProperty("--vt-x");
      root.style.removeProperty("--vt-y");
      root.style.removeProperty("--vt-radius");
      transitionRunning.current = false;
      runNextThemeTransition();
      return;
    }

    const cleanup = () => {
      root.classList.remove("vt-to-light", "vt-to-dark");
      root.style.removeProperty("--vt-x");
      root.style.removeProperty("--vt-y");
      root.style.removeProperty("--vt-radius");
      transitionRunning.current = false;
      runNextThemeTransition();
    };

    transition.ready
      .then(() => transition.finished)
      .then(cleanup)
      .catch(cleanup);
  };

  const toggleTheme = (event: React.PointerEvent<HTMLButtonElement>) => {
    // Handle each physical press immediately, even while a view transition is active.
    event.preventDefault();
    const button = event.currentTarget.getBoundingClientRect();
    const lastQueuedTarget =
      transitionQueue.current.at(-1)?.target ?? themeRef.current;
    const target: Theme = lastQueuedTarget === "dark" ? "light" : "dark";

    // Keep only the latest requested state. A burst of clicks should not create
    // a long backlog of outdated theme animations.
    transitionQueue.current.length = 0;
    transitionQueue.current.push({
      target,
      x: button.left + button.width / 2,
      y: button.top + button.height / 2,
    });
    runNextThemeTransition();
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) =>
          entry.target.classList.toggle("in", entry.isIntersecting),
        ),
      { threshold: 0.12, rootMargin: "-6% 0px -6% 0px" },
    );
    document
      .querySelectorAll<HTMLElement>(".rv")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const bar = document.getElementById("bar");
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const height =
          document.documentElement.scrollHeight - window.innerHeight;
        if (bar)
          bar.style.transform = `scaleX(${height > 0 ? window.scrollY / height : 0})`;
        frame = 0;
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div id="bar" />
      <nav>
        <div className="nav">
          <div
            className="nav-actions"
            style={{ display: "flex", gap: 10, alignItems: "center" }}
          >
            <div className="links" id="links">
              <a href="#home">Home</a>
              <a href="#skills">Skills</a>
              <a href="#projects">Portfolio</a>
              <a href="#certifications">Certifications</a>
              <a href="#contact">Contact</a>
              <button
                type="button"
                className="btn-i"
                aria-label="Toggle light and dark mode"
                onPointerDown={toggleTheme}
              >
                <svg
                  className="sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                </svg>
                <svg
                  className="moon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main>
        <section id="home" className="hero">
          <div className="hero-copy rv">
            <h1 className="hero-title">Hi, I’m Renzo Cabaya</h1>
            <div className="specialties">
              <div>Full Stack Developer</div>
              <div>Mobile App Developer</div>
              <div>Aspiring Software Engineer</div>
            </div>
            <p className="hero-bio">
              An IT student and developer building clean, useful experiences
              across web and mobile, with a goal of becoming a software engineer.
            </p>
          </div>
          <div className="hero-photo rv">
            <div className="portrait-glow" />
            <img
              className="portrait"
              src="/renzo-portrait.webp"
              width={1224}
              height={1224}
              alt="Portrait of Renzo Cabaya"
              decoding="async"
            />
          </div>
        </section>
        <section id="skills">
          <div className="sh rv">
            <div>
              <p className="mono">01 / SKILLS</p>
              <h2>Technical skills</h2>
            </div>
            <p className="mono">18 TECHNOLOGIES</p>
          </div>
          <div id="loops" className="rv">
            <SkillTrack items={skills.slice(0, 9)} />
            <SkillTrack items={skills.slice(9)} reverse />
          </div>
        </section>
        <section id="projects">
          <div className="sh rv">
            <div>
              <p className="mono">02 / PROJECTS</p>
              <h2>Selected projects</h2>
            </div>
            <p className="mono">GITHUB / VINN-DEVV</p>
          </div>
          <article className="card feat rv">
            <div className="txt">
              <p className="mono">FEATURED</p>
              <h3>Gastador</h3>
              <p>
                Android-first, local-first allowance and expense tracker for
                Filipino college students. Tracks available-to-spend balance,
                expenses, categories, history and insights, with on-device
                receipt scanning.
              </p>
              <div className="chips" style={{ marginTop: 18 }}>
                <span>React Native</span>
                <span>Expo</span>
                <span>TypeScript</span>
                <span>Expo Router</span>
                <span>SQLite</span>
              </div>
              <div className="row">
                <a
                  className="b p"
                  href="https://github.com/vinn-devv/gastador"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View repository ↗
                </a>
              </div>
            </div>
            <div className="vis" aria-hidden="true" />
          </article>
          <div className="grid pj">
            {projects.map((project) => (
              <article className="card rv" key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="chips">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="row">
                  <a
                    className="lnk"
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Repository ↗
                  </a>
                  {project.demo && (
                    <a
                      className="lnk"
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live demo ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="certifications" className="certifications">
          <div className="sh rv">
            <div>
              <p className="mono">03 / CERTIFICATIONS</p>
              <h2>Certifications</h2>
            </div>
            <p className="mono">CISCO NETWORKING ACADEMY</p>
          </div>
          <DepthCarousel
            items={[
              {
                image: "/certificates/html-essentials.webp",
                alt: "Cisco Networking Academy HTML Essentials certificate awarded to Renzo Duard Cabaya",
                title: "HTML Essentials",
                date: "Cisco Networking Academy",
              },
              {
                image: "/certificates/javascript-essentials-1.webp",
                alt: "Cisco Networking Academy JavaScript Essentials 1 certificate awarded to Renzo Duard Cabaya",
                title: "JavaScript Essentials 1",
                date: "Cisco Networking Academy",
              },
              {
                image: "/certificates/operating-systems-basics.webp",
                alt: "Cisco Networking Academy Operating Systems Basics certificate awarded to Renzo Duard Cabaya",
                title: "Operating Systems Basics",
                date: "Cisco Networking Academy",
              },
              {
                image: "/certificates/angular.webp",
                alt: "SoloLearn Angular course certificate awarded to Renzo Cabaya",
                title: "Angular",
                date: "SoloLearn · Google",
              },
              {
                image: "/certificates/front-end-for-beginners.webp",
                alt: "SoloLearn Front-end for Beginners certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Front-end for Beginners",
                date: "SoloLearn",
              },
              {
                image: "/certificates/introduction-to-html.webp",
                alt: "SoloLearn Introduction to HTML certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Introduction to HTML",
                date: "SoloLearn",
              },
              {
                image: "/certificates/introduction-to-css.webp",
                alt: "SoloLearn Introduction to CSS certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Introduction to CSS",
                date: "SoloLearn",
              },
              {
                image: "/certificates/introduction-to-javascript.webp",
                alt: "SoloLearn Introduction to JavaScript certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Introduction to JavaScript",
                date: "SoloLearn",
              },
              {
                image: "/certificates/javascript-intermediate.webp",
                alt: "SoloLearn JavaScript Intermediate certificate awarded to Renzo Duard Paredes Cabaya",
                title: "JavaScript Intermediate",
                date: "SoloLearn",
              },
              {
                image: "/certificates/introduction-to-sql.webp",
                alt: "SoloLearn Introduction to SQL certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Introduction to SQL",
                date: "SoloLearn",
              },
              {
                image: "/certificates/web-development.webp",
                alt: "SoloLearn Web Development certificate awarded to Renzo Duard Paredes Cabaya",
                title: "Web Development",
                date: "SoloLearn",
              },
              {
                image: "/certificates/web-development-webinar.webp",
                alt: "Certificate of participation awarded to Renzo Duard P Cabaya for a web development webinar",
                title: "Web Development Webinar",
                date: "Certificate of Participation",
              },
              {
                image: "/certificates/tesda-installing-configuring-computer-systems.webp",
                alt: "TESDA Online Program Certificate of Completion for Installing and Configuring Computer Systems awarded to Renzo Duard Paredes Cabaya on September 22, 2026",
                title: "Installing and Configuring Computer Systems",
                date: "TESDA · September 22, 2026",
              },
            ]}
          />
        </section>
        <section id="contact" className="contact">
          <div className="cg">
            <div>
              <p className="mono rv">04 / CONTACT</p>
              <h2 className="rv">Let’s connect.</h2>
              <p className="lead rv">
                Open to internships and conversations with other developers.
              </p>
            </div>
            <div className="rv">
              <a className="c" href="mailto:rens.gitlab@gmail.com">
                rens.gitlab@gmail.com<span>↗</span>
              </a>
              <a
                className="c"
                href="https://github.com/vinn-devv"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub<span>↗</span>
              </a>
              <a
                className="c"
                href="https://www.linkedin.com/in/renzo-dev/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn<span>↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="mono">
        <span>© 2026 Renzo</span>
        <span>Built with React, TypeScript and CSS</span>
      </footer>
    </>
  );
}
