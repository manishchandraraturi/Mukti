import { useEffect, useRef, useState, type JSX } from "react";
import { Link } from "react-router-dom";

import { TopBar } from "../../app/TopBar";
import { STORY_FOOTER_NOTE, STORY_SCENES } from "../../assets/story/scenes";
import { fetchHealth } from "../../lib/api/health";
import "./story.css";
import { useStoryScroll } from "./useStoryScroll";

function formatChapter(index: number): string {
  return `${String(index + 1).padStart(2, "0")} / ${String(STORY_SCENES.length).padStart(2, "0")}`;
}

export function StoryPage(): JSX.Element {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { activeScene, reducedMotion, scrollToScene } = useStoryScroll(rootRef, trackRef);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetchHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) {
        setDemoMode(result.demo_mode);
      }
    });
    return () => controller.abort();
  }, []);

  const currentBackdrop = STORY_SCENES[activeScene]?.backdrop ?? "dark";

  return (
    <div ref={rootRef} className="story-root min-h-screen">
      <div className="story-progress-rail" aria-hidden="true">
        <div className="story-progress-fill" />
      </div>

      <TopBar demoMode={demoMode} />

      <div className="story-chapter-pill" aria-live="polite">
        <span>{formatChapter(activeScene)}</span>
        <span aria-hidden="true">·</span>
        <span>{STORY_SCENES[activeScene]?.label ?? "Story"}</span>
      </div>

      <Link to="/" className="story-skip-link">
        Skip to tool
      </Link>

      <nav aria-label="Story chapters" className="story-scrubber">
        {STORY_SCENES.map((scene) => (
          <button
            key={scene.id}
            type="button"
            className="story-dot-btn"
            aria-label={`Jump to chapter ${scene.id + 1}: ${scene.label}`}
            aria-current={activeScene === scene.id ? "step" : undefined}
            onClick={() => scrollToScene(scene.id)}
          >
            <span className="story-dot-label">{scene.label}</span>
            <span className="story-dot" aria-hidden="true" />
          </button>
        ))}
      </nav>

      <main id="main-content">
        {reducedMotion ? (
          <div className="story-reduced-list">
            {STORY_SCENES.map((scene) => (
              <article
                key={scene.id}
                id={`story-card-${scene.id}`}
                className="story-reduced-card"
              >
                <div className="story-reduced-stage">
                  <div
                    className="story-layer"
                    dangerouslySetInnerHTML={{ __html: scene.back }}
                  />
                  <div
                    className="story-layer"
                    dangerouslySetInnerHTML={{ __html: scene.mid }}
                  />
                  <div
                    className="story-layer"
                    dangerouslySetInnerHTML={{ __html: scene.front }}
                  />
                  <div
                    className="story-layer"
                    dangerouslySetInnerHTML={{ __html: scene.overlay }}
                  />
                </div>
                <div className="story-reduced-caption">
                  <p className="story-kicker">{scene.kicker}</p>
                  <h2 className="story-heading">{scene.heading}</h2>
                  <p className="story-body">{scene.body}</p>
                  {scene.id === STORY_SCENES.length - 1 ? (
                    <div className="story-ctas">
                      <Link
                        to="/"
                        className="inline-flex h-10 items-center justify-center rounded-sm bg-saffron-500 px-5 text-[15px] font-semibold text-ink-on-accent hover:bg-saffron-600"
                      >
                        Open the tool
                      </Link>
                      <Link
                        to="/method"
                        className="inline-flex h-10 items-center justify-center rounded-sm border border-border-strong bg-surface px-5 text-[15px] font-semibold text-ink-900 hover:bg-surface-sunk"
                      >
                        See the method
                      </Link>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div ref={trackRef} className="story-track">
            <div className="story-sticky" data-backdrop={currentBackdrop}>
              <div className="story-stage">
                {STORY_SCENES.map((scene) => (
                  <section
                    key={scene.id}
                    className="story-scene"
                    data-scene={scene.id}
                    data-active={String(scene.id === activeScene)}
                    aria-hidden={scene.id !== activeScene}
                  >
                    <div className="story-camera">
                      <div
                        className="story-layer story-layer-back"
                        dangerouslySetInnerHTML={{ __html: scene.back }}
                      />
                      <div
                        className="story-layer story-layer-mid"
                        dangerouslySetInnerHTML={{ __html: scene.mid }}
                      />
                      <div
                        className="story-layer story-layer-front"
                        dangerouslySetInnerHTML={{ __html: scene.front }}
                      />
                      <div
                        className="story-layer story-layer-overlay"
                        dangerouslySetInnerHTML={{ __html: scene.overlay }}
                      />
                    </div>
                  </section>
                ))}
              </div>

              <div className="story-caption-wrap" aria-live="polite">
                {STORY_SCENES.map((scene) => (
                  <div
                    key={scene.id}
                    className="story-caption"
                    data-active={String(scene.id === activeScene)}
                    aria-hidden={scene.id !== activeScene}
                  >
                    <p className="story-kicker">{scene.kicker}</p>
                    {scene.id === 0 ? (
                      <h1 className="story-heading">{scene.heading}</h1>
                    ) : (
                      <h2 className="story-heading">{scene.heading}</h2>
                    )}
                    <p className="story-body">{scene.body}</p>
                    {scene.id === STORY_SCENES.length - 1 ? (
                      <div className="story-ctas">
                        <Link
                          to="/"
                          className="inline-flex h-10 items-center justify-center rounded-sm bg-saffron-500 px-5 text-[15px] font-semibold text-ink-on-accent hover:bg-saffron-600"
                        >
                          Open the tool
                        </Link>
                        <Link
                          to="/method"
                          className="inline-flex h-10 items-center justify-center rounded-sm border border-border-strong bg-surface px-5 text-[15px] font-semibold text-ink-900 hover:bg-surface-sunk"
                        >
                          See the method
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="story-footer-note">{STORY_FOOTER_NOTE}</footer>
    </div>
  );
}
