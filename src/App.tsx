import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

type Skill = [string, string, string];
type Theme = "light" | "dark";

const skills: Skill[] = [
  ["HT", "HTML5", "Frontend"],
  ["CS", "CSS3", "Frontend"],
  ["JS", "JavaScript", "Frontend"],
  ["TS", "TypeScript", "Frontend"],
  ["Re", "React", "Frontend"],
  ["Tw", "Tailwind CSS", "Frontend"],
  ["RN", "React Native", "Mobile"],
  ["Ex", "Expo", "Mobile"],
  ["PH", "PHP", "Backend"],
  ["No", "Node.js", "Backend"],
  ["My", "MySQL", "Database"],
  ["Pg", "PostgreSQL", "Database"],
  ["Sq", "SQLite", "Database"],
  ["PS", "PowerShell", "Shell"],
  ["Gi", "Git", "Tools"],
  ["GH", "GitHub", "Tools"],
  ["VS", "VS Code", "Tools"],
  ["As", "Android Studio", "Tools"],
];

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

function SkillItems({ items }: { items: Skill[] }) {
  return (
    <ul>
      {items.map(([short, name, group]) => (
        <li className="lg" key={name}>
          <b>{short}</b>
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
  const activeTransition = useRef<{
    overlay: HTMLDivElement;
    animation: Animation | null;
    baseTheme: Theme;
    overlayTheme: Theme;
    x: number;
    y: number;
    radius: number;
    generation: number;
  } | null>(null);
  const transitionGeneration = useRef(0);

  const animateThemeCircle = (destination: "open" | "closed") => {
    const transition = activeTransition.current;
    if (!transition) return;

    const computedClip = getComputedStyle(transition.overlay).clipPath;
    const radiusMatch = computedClip.match(/circle\(([-\d.]+)px/);
    const currentRadius = Math.max(
      0,
      Math.min(
        transition.radius,
        radiusMatch
          ? Number(radiusMatch[1])
          : destination === "open"
            ? 0
            : transition.radius,
      ),
    );
    const endRadius = destination === "open" ? transition.radius : 0;

    transition.animation?.cancel();
    transition.overlay.style.clipPath =
      `circle(${currentRadius}px at ${transition.x}px ${transition.y}px)`;
    const generation = ++transitionGeneration.current;
    transition.generation = generation;

    const distance = Math.abs(endRadius - currentRadius);
    const duration = Math.max(1, 780 * (distance / transition.radius));
    const animation = transition.overlay.animate(
      [
        {
          clipPath: `circle(${currentRadius}px at ${transition.x}px ${transition.y}px)`,
        },
        {
          clipPath: `circle(${endRadius}px at ${transition.x}px ${transition.y}px)`,
        },
      ],
      {
        duration,
        easing: "cubic-bezier(.65, 0, .35, 1)",
        fill: "forwards",
      },
    );
    transition.animation = animation;

    animation.onfinish = () => {
      if (
        activeTransition.current !== transition ||
        transition.generation !== generation
      ) {
        return;
      }

      if (destination === "open") {
        document.documentElement.dataset.theme = transition.overlayTheme;
        themeRef.current = transition.overlayTheme;
        setTheme(transition.overlayTheme);
      } else {
        themeRef.current = transition.baseTheme;
      }

      transition.overlay.remove();
      activeTransition.current = null;
    };
  };

  const toggleTheme = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const target: Theme = themeRef.current === "dark" ? "light" : "dark";
    themeRef.current = target;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.theme = target;
      setTheme(target);
      return;
    }

    const current = activeTransition.current;
    if (current) {
      animateThemeCircle(target === current.overlayTheme ? "open" : "closed");
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius =
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ) + 2;
    const overlay = document.createElement("div");
    overlay.setAttribute("aria-hidden", "true");
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      pointerEvents: "none",
      background: target === "light" ? "#fff" : "#000",
      clipPath: `circle(0px at ${x}px ${y}px)`,
      willChange: "clip-path",
    });
    document.body.appendChild(overlay);

    activeTransition.current = {
      overlay,
      animation: null,
      baseTheme: theme,
      overlayTheme: target,
      x,
      y,
      radius,
      generation: 0,
    };
    animateThemeCircle("open");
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
          <div className="hero-photo rv">
            <div className="portrait-glow" />
            <img
              className="portrait"
              src="/renzo-portrait.webp"
              width={1590}
              height={1464}
              alt="Portrait of Renzo Cabaya"
              decoding="async"
            />
            <h1>Hi, I’m Renzo Cabaya</h1>
          </div>
          <div className="specialties">
            <div>Web Developer</div>
            <div>UI / UX Designer</div>
            <div>Frontend Developer</div>
          </div>
          <p className="hero-bio">
            An IT student and developer passionate about crafting clean, useful
            digital experiences for web and mobile.
          </p>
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
        <section id="contact" className="contact">
          <div className="cg">
            <div>
              <p className="mono rv">03 / CONTACT</p>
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
