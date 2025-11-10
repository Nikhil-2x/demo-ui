import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import SplitText from "gsap/SplitText";
import Lenis from "lenis";
import LoadingOverlay from "./components/LoadingOverlay";
import DebugInfo from "./components/DebugInfo";
import SoundToggle from "./components/SoundToggle";
import SoundManager from "./hooks/useSoundManager";
import "./index.css";

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);
CustomEase.create("customEase", "M0,0 C0.86,0 0.07,1 1,1");

const soundManager = new SoundManager();

const App = () => {
  const loadingOverlayRef = useRef(null);
  const loadingCounterRef = useRef(null);
  const debugInfoRef = useRef(null);
  const fixedContainerRef = useRef(null);
  const fixedSectionRef = useRef(null);
  const headerRef = useRef(null);
  const contentRef = useRef(null);
  const footerRef = useRef(null);
  const leftColumnRef = useRef(null);
  const rightColumnRef = useRef(null);
  const featuredRef = useRef(null);
  const backgroundContainerRef = useRef(null);

  useEffect(() => {
    let lenis;
    let splitTexts = {};

    // Initialize Lenis
    function initLenis() {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: "vertical",
        gestureDirection: "vertical",
        smooth: true,
        smoothTouch: false,
        touchMultiplier: 2,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }

    // Main init
    function initPage() {
      const loadingOverlay = loadingOverlayRef.current;
      const loadingCounter = loadingCounterRef.current;
      let counter = 0;

      // Animate counter from 00 to 100
      const counterInterval = setInterval(() => {
        counter += Math.random() * 3 + 1;
        if (counter >= 100) {
          counter = 100;
          clearInterval(counterInterval);
          setTimeout(() => {
            // Animate loading text out
            gsap.to(loadingOverlay.querySelector(".loading-counter"), {
              opacity: 0,
              y: -20,
              duration: 0.6,
              ease: "power2.inOut",
            });
            gsap.to(loadingOverlay.childNodes[0], {
              opacity: 0,
              y: -20,
              duration: 0.6,
              ease: "power2.inOut",
              onComplete: () => {
                gsap.to(loadingOverlay, {
                  y: "-100%",
                  duration: 1.2,
                  ease: "power3.inOut",
                  delay: 0.3,
                  onComplete: () => {
                    loadingOverlay.style.display = "none";
                    animateColumns();
                  },
                });
              },
            });
          }, 200);
        }
        loadingCounter.textContent = `[${Math.floor(counter)
          .toString()
          .padStart(2, "0")}]`;
      }, 30);

      // Staggered column animation
      function animateColumns() {
        const artistItems = leftColumnRef.current.querySelectorAll(".artist");
        const categoryItems =
          rightColumnRef.current.querySelectorAll(".category");
        artistItems.forEach((item, index) => {
          setTimeout(() => item.classList.add("loaded"), index * 60);
        });
        categoryItems.forEach((item, index) => {
          setTimeout(() => item.classList.add("loaded"), index * 60 + 200);
        });
      }

      // The rest of the page initialization mirrors original logic
      const fixedContainer = fixedContainerRef.current;
      const fixedSectionElement = fixedSectionRef.current;
      const header = headerRef.current;
      const content = contentRef.current;
      const footer = footerRef.current;
      const leftColumn = leftColumnRef.current;
      const rightColumn = rightColumnRef.current;
      const featured = featuredRef.current;
      const backgrounds =
        backgroundContainerRef.current.querySelectorAll(".background-image");
      const artists = leftColumn.querySelectorAll(".artist");
      const categories = rightColumn.querySelectorAll(".category");
      const featuredContents = featured.querySelectorAll(".featured-content");
      const progressFill = document.getElementById("progress-fill");
      const currentSectionDisplay = document.getElementById("current-section");

      // SplitText setup
      try {
        featuredContents.forEach((content, index) => {
          const h3 = content.querySelector("h3");
          if (h3) {
            splitTexts[`featured-${index}`] = new SplitText(h3, {
              type: "words",
              wordsClass: "split-word",
            });
            splitTexts[`featured-${index}`].words.forEach((word) => {
              const wrapper = document.createElement("div");
              wrapper.className = "word-mask";
              wrapper.style.display = "inline-block";
              wrapper.style.overflow = "hidden";
              word.parentNode.insertBefore(wrapper, word);
              wrapper.appendChild(word);
              if (index !== 0) {
                gsap.set(word, { yPercent: 100, opacity: 0 });
              } else {
                gsap.set(word, { yPercent: 0, opacity: 1 });
              }
            });
          }
        });
      } catch (error) {
        console.error("SplitText error:", error);
      }

      gsap.set(fixedContainer, { height: "100vh" });

      let currentSection = 0;
      let isAnimating = false;
      let isSnapping = false;
      let lastProgress = 0;
      let scrollDirection = 0;
      let sectionPositions = [];
      const fixedSectionTop = fixedSectionElement.offsetTop;
      const fixedSectionHeight = fixedSectionElement.offsetHeight;
      for (let i = 0; i < 10; i++) {
        sectionPositions.push(fixedSectionTop + (fixedSectionHeight * i) / 10);
      }

      function updateProgressNumbers() {
        currentSectionDisplay.textContent = (currentSection + 1)
          .toString()
          .padStart(2, "0");
      }

      function changeSection(newSection) {
        if (newSection === currentSection || isAnimating) return;
        isAnimating = true;
        const isScrollingDown = newSection > currentSection;
        const previousSection = currentSection;
        currentSection = newSection;
        updateProgressNumbers();
        const sectionProgress = currentSection / 9;
        progressFill.style.width = `${sectionProgress * 100}%`;
        debugInfoRef.current.textContent = `Changing to Section: ${newSection} (${
          isScrollingDown ? "Down" : "Up"
        })`;

        featuredContents.forEach((content, i) => {
          if (i !== newSection && i !== previousSection) {
            content.classList.remove("active");
            gsap.set(content, { visibility: "hidden", opacity: 0 });
          }
        });

        if (previousSection !== null) {
          const prevWords = splitTexts[`featured-${previousSection}`]?.words;
          if (prevWords) {
            gsap.to(prevWords, {
              yPercent: isScrollingDown ? -100 : 100,
              opacity: 0,
              duration: 0.64 * 0.6,
              stagger: isScrollingDown ? 0.03 : -0.03,
              ease: "customEase",
              onComplete: () => {
                featuredContents[previousSection].classList.remove("active");
                gsap.set(featuredContents[previousSection], {
                  visibility: "hidden",
                });
              },
            });
          }
        }

        const newWords = splitTexts[`featured-${newSection}`]?.words;
        if (newWords) {
          soundManager.play("textChange", 250);
          featuredContents[newSection].classList.add("active");
          gsap.set(featuredContents[newSection], {
            visibility: "visible",
            opacity: 1,
          });
          gsap.set(newWords, {
            yPercent: isScrollingDown ? 100 : -100,
            opacity: 0,
          });
          gsap.to(newWords, {
            yPercent: 0,
            opacity: 1,
            duration: 0.64,
            stagger: isScrollingDown ? 0.05 : -0.05,
            ease: "customEase",
          });
        }

        const parallaxAmount = 5;
        backgrounds.forEach((bg, i) => {
          bg.classList.remove("previous", "active");
          if (i === newSection) {
            if (isScrollingDown) {
              gsap.set(bg, { opacity: 1, y: 0, clipPath: "inset(100% 0 0 0)" });
              gsap.to(bg, {
                clipPath: "inset(0% 0 0 0)",
                duration: 0.64,
                ease: "customEase",
              });
            } else {
              gsap.set(bg, { opacity: 1, y: 0, clipPath: "inset(0 0 100% 0)" });
              gsap.to(bg, {
                clipPath: "inset(0 0 0% 0)",
                duration: 0.64,
                ease: "customEase",
              });
            }
            bg.classList.add("active");
          } else if (i === previousSection) {
            bg.classList.add("previous");
            gsap.to(bg, {
              y: isScrollingDown ? `${parallaxAmount}%` : `-${parallaxAmount}%`,
              duration: 0.64,
              ease: "customEase",
            });
            gsap.to(bg, {
              opacity: 0,
              delay: 0.64 * 0.5,
              duration: 0.64 * 0.5,
              ease: "customEase",
              onComplete: () => {
                bg.classList.remove("previous");
                gsap.set(bg, { y: 0 });
                isAnimating = false;
              },
            });
          } else {
            gsap.to(bg, {
              opacity: 0,
              duration: 0.64 * 0.3,
              ease: "customEase",
            });
          }
        });

        artists.forEach((artist, i) => {
          if (i === newSection) {
            artist.classList.add("active");
            gsap.to(artist, { opacity: 1, duration: 0.3, ease: "power2.out" });
          } else {
            artist.classList.remove("active");
            gsap.to(artist, {
              opacity: 0.3,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        });

        categories.forEach((category, i) => {
          if (i === newSection) {
            category.classList.add("active");
            gsap.to(category, {
              opacity: 1,
              duration: 0.3,
              ease: "power2.out",
            });
          } else {
            category.classList.remove("active");
            gsap.to(category, {
              opacity: 0.3,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        });
      }

      function snapToSection(targetSection) {
        if (
          targetSection < 0 ||
          targetSection > 9 ||
          targetSection === currentSection ||
          isAnimating
        )
          return;
        isSnapping = true;
        changeSection(targetSection);
        const targetPosition = sectionPositions[targetSection];
        lenis.scrollTo(targetPosition, {
          duration: 0.6,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          lock: true,
          onComplete: () => {
            isSnapping = false;
          },
        });
      }

      function navigateToSection(index) {
        if (index === currentSection || isAnimating || isSnapping) return;
        soundManager.enableAudio();
        soundManager.play("click");
        isSnapping = true;
        const targetPosition = sectionPositions[index];
        changeSection(index);
        lenis.scrollTo(targetPosition, {
          duration: 0.8,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          lock: true,
          onComplete: () => {
            isSnapping = false;
          },
        });
      }

      // Click/hover handlers
      artists.forEach((artist, index) => {
        artist.addEventListener("click", (e) => {
          e.preventDefault();
          navigateToSection(index);
        });
        artist.addEventListener("mouseenter", () => {
          soundManager.enableAudio();
          soundManager.play("hover");
        });
      });

      categories.forEach((category, index) => {
        category.addEventListener("click", (e) => {
          e.preventDefault();
          navigateToSection(index);
        });
        category.addEventListener("mouseenter", () => {
          soundManager.enableAudio();
          soundManager.play("hover");
        });
      });

      document.addEventListener(
        "click",
        () => {
          soundManager.enableAudio();
        },
        { once: true }
      );

      // Main ScrollTrigger
      ScrollTrigger.create({
        trigger: ".fixed-section",
        start: "top top",
        end: "bottom bottom",
        pin: ".fixed-container",
        pinSpacing: true,
        onUpdate: (self) => {
          if (isSnapping) return;
          const progress = self.progress;
          const progressDelta = progress - lastProgress;
          if (Math.abs(progressDelta) > 0.001)
            scrollDirection = progressDelta > 0 ? 1 : -1;
          const targetSection = Math.min(9, Math.floor(progress * 10));
          if (targetSection !== currentSection && !isAnimating) {
            const nextSection =
              currentSection + (targetSection > currentSection ? 1 : -1);
            snapToSection(nextSection);
          }
          lastProgress = progress;
          const sectionProgress = currentSection / 9;
          progressFill.style.width = `${sectionProgress * 100}%`;
          debugInfoRef.current.textContent = `Section: ${currentSection}, Target: ${targetSection}, Progress: ${progress.toFixed(
            3
          )}, Direction: ${scrollDirection}`;
        },
      });

      // Progress bar trigger
      ScrollTrigger.create({
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        onUpdate: () => {
          /* noop - kept for parity */
        },
      });

      // End section unpinning
      ScrollTrigger.create({
        trigger: ".end-section",
        start: "top center",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (self.progress > 0.1) {
            footer.classList.add("blur");
            leftColumn.classList.add("blur");
            rightColumn.classList.add("blur");
            featured.classList.add("blur");
          } else {
            footer.classList.remove("blur");
            leftColumn.classList.remove("blur");
            rightColumn.classList.remove("blur");
            featured.classList.remove("blur");
          }
          if (self.progress > 0.1) {
            const newHeight = Math.max(
              0,
              100 - ((self.progress - 0.1) / 0.9) * 100
            );
            gsap.to(fixedContainer, {
              height: `${newHeight}vh`,
              duration: 0.1,
              ease: "power1.out",
            });
            const moveY = (-(self.progress - 0.1) / 0.9) * 200;
            gsap.to(header, {
              y: moveY * 1.5,
              duration: 0.1,
              ease: "power1.out",
            });
            gsap.to(content, {
              y: `calc(${moveY}px + (-50%))`,
              duration: 0.1,
              ease: "power1.out",
            });
            gsap.to(footer, {
              y: moveY * 0.5,
              duration: 0.1,
              ease: "power1.out",
            });
          } else {
            gsap.to(fixedContainer, {
              height: "100vh",
              duration: 0.1,
              ease: "power1.out",
            });
            gsap.to(header, { y: 0, duration: 0.1, ease: "power1.out" });
            gsap.to(content, { y: "-50%", duration: 0.1, ease: "power1.out" });
            gsap.to(footer, { y: 0, duration: 0.1, ease: "power1.out" });
          }
          debugInfoRef.current.textContent = `End Section - Height: ${
            fixedContainer.style.height
          }, Progress: ${self.progress.toFixed(2)}`;
        },
      });

      document.addEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "h") {
          debugInfoRef.current.style.display =
            debugInfoRef.current.style.display === "none" ? "block" : "none";
        }
      });

      // Initialize progress numbers
      updateProgressNumbers();
      debugInfoRef.current.textContent = `Current Section: 0 (Initial)`;

      // Expose navigate function globally (parity with original)
      window.navigateToSection = navigateToSection;
    }

    // Wait a short time to mimic DOMContentLoaded/font ready
    const readyTimeout = setTimeout(() => {
      document.fonts.ready.then(() => {
        initLenis();
        initPage();
      });
    }, 500);

    return () => {
      clearTimeout(readyTimeout);
      ScrollTrigger.getAll().forEach((t) => t.kill());
      try {
        gsap.ticker.remove();
      } catch {
        // ignore
      }
    };
  }, []);

  return (
    <div className="scroll-container" id="scroll-container">
      <LoadingOverlay
        loadingCounterRef={loadingCounterRef}
        loadingOverlayRef={loadingOverlayRef}
      />
      <DebugInfo debugRef={debugInfoRef} />
      <SoundToggle soundManager={soundManager} />

      <div className="fixed-section" id="fixed-section" ref={fixedSectionRef}>
        <div
          className="fixed-container"
          id="fixed-container"
          ref={fixedContainerRef}
        >
          <div
            className="background-container"
            id="background-container"
            ref={backgroundContainerRef}
          >
            {[...Array(10)].map((_, i) => (
              <img
                key={i}
                src={
                  i < 9
                    ? `https://assets.codepen.io/7558/flame-glow-blur-00${
                        i + 1
                      }.jpg`
                    : `https://assets.codepen.io/7558/flame-glow-blur-0${
                        i + 1
                      }.jpg`
                }
                alt={`Background ${i + 1}`}
                className={`background-image ${i === 0 ? "active" : ""}`}
                id={`background-${i + 1}`}
              />
            ))}
          </div>
          <div className="grid-container">
            <div className="header" ref={headerRef}>
              <div className="header-row">The Creative</div>
              <div className="header-row">Process</div>
            </div>
            <div className="content" ref={contentRef}>
              <div className="left-column" id="left-column" ref={leftColumnRef}>
                {[
                  "Silence",
                  "Meditation",
                  "Intuition",
                  "Authenticity",
                  "Presence",
                  "Listening",
                  "Curiosity",
                  "Patience",
                  "Surrender",
                  "Simplicity",
                ].map((txt, i) => (
                  <div
                    key={i}
                    className={`artist ${i === 0 ? "active" : ""}`}
                    id={`artist-${i}`}
                    data-index={i}
                  >
                    {txt}
                  </div>
                ))}
              </div>
              <div className="featured" id="featured" ref={featuredRef}>
                {[
                  "Creative Elements",
                  "Inner Stillness",
                  "Deep Knowing",
                  "True Expression",
                  "Now Moment",
                  "Deep Attention",
                  "Open Exploration",
                  "Calm Waiting",
                  "Let Go Control",
                  "Pure Essence",
                ].map((txt, i) => (
                  <div
                    key={i}
                    className={`featured-content ${i === 0 ? "active" : ""}`}
                    id={`featured-${i}`}
                    data-index={i}
                  >
                    <h3>{txt}</h3>
                  </div>
                ))}
              </div>
              <div
                className="right-column"
                id="right-column"
                ref={rightColumnRef}
              >
                {[
                  "Reduction",
                  "Essence",
                  "Space",
                  "Resonance",
                  "Truth",
                  "Feeling",
                  "Clarity",
                  "Emptiness",
                  "Awareness",
                  "Minimalism",
                ].map((txt, i) => (
                  <div
                    key={i}
                    className={`category ${i === 0 ? "active" : ""}`}
                    id={`category-${i}`}
                    data-index={i}
                  >
                    {txt}
                  </div>
                ))}
              </div>
            </div>
            <div className="footer" id="footer" ref={footerRef}>
              <div className="header-row">Beyond</div>
              <div className="header-row">Thinking</div>
              <div className="progress-indicator">
                <div className="progress-numbers">
                  <span id="current-section">01</span>
                  <span id="total-sections">10</span>
                </div>
                <div className="progress-fill" id="progress-fill"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="end-section">
        <p className="fin">fin</p>
      </div>
    </div>
  );
};

export default App;
