"use client";

import { ChevronDown, Plus } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Marquee } from "@/components/ui/marquee";
import { profile } from "@/data/profile";
import { useAnchorNavigation } from "@/hooks/use-anchor-navigation";
import { useFinePointer } from "@/hooks/use-fine-pointer";
import { useMousePosition } from "@/hooks/use-mouse-position";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { useSectionProgress } from "@/hooks/use-section-progress";
import { cn } from "@/lib/cn";
import { markPortraitReady, onIntroDone } from "@/lib/intro";
import { EASE } from "@/lib/motion";
import { PORTRAIT, PORTRAIT_FADE_BOTTOM } from "@/lib/portrait-config";
import { HeroName } from "./hero-name";
import { PortraitParticlesLazy } from "./portrait-particles-lazy";
import { ProgressDebug } from "./progress-debug";

const INTRO_SECONDS = 2.6;

/** True once the hero intro may play (after the first-visit preloader lifts; see lib/intro.ts). */
const IntroPlaying = createContext(false);

/** Fades children in once, when the intro starts. (Instant for reduced motion via MotionConfig.) */
function Intro({
  delay,
  className,
  children,
}: {
  delay: number;
  className?: string;
  children: ReactNode;
}) {
  const playing = useContext(IntroPlaying);
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={playing ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Opacity that also switches pointer-events off once a block has faded out. */
function useFade(source: MotionValue<number>, range: [number, number]) {
  const opacity = useTransform(source, range, [1, 0], { clamp: true });
  const pointerEvents = useTransform(opacity, (o) => (o < 0.08 ? "none" : "auto"));
  return { opacity, pointerEvents };
}

/**
 * Home hero. The section is tall and its content is `sticky`: the portrait assembles
 * on load, then crumbles into particles as you scroll and rebuilds when you scroll back.
 * Name and text sit in front of the portrait and drift/fade out as it scatters.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const onAnchorClick = useAnchorNavigation();
  const scroll = useSectionProgress(sectionRef, { untilGone: !reduceMotion });

  // ---- Particle progress: max(intro assembly, scroll scatter), in ONE stable MotionValue.
  const scrollMapped = useTransform(scroll, [0.04, 0.6], [0, 1], { clamp: true });
  const intro = useMotionValue(1); // 1 = scattered, animates to 0 once particles are ready
  const progress = useMotionValue(1);
  const debugOwns = useRef(false);
  const syncProgress = useCallback(() => {
    if (!debugOwns.current) progress.set(Math.max(intro.get(), scrollMapped.get()));
  }, [intro, progress, scrollMapped]);
  useMotionValueEvent(scrollMapped, "change", syncProgress);
  useMotionValueEvent(intro, "change", syncProgress);
  useEffect(() => {
    if (reduceMotion) intro.set(0);
    syncProgress();
  }, [reduceMotion, intro, syncProgress]);

  const introControls = useRef<ReturnType<typeof animate> | null>(null);
  const startIntro = useCallback(() => {
    introControls.current?.stop();
    if (reduceMotion) {
      intro.set(0);
      return;
    }
    introControls.current = animate(intro, 0, {
      duration: INTRO_SECONDS,
      delay: 0.15,
      ease: [0.45, 0, 0.25, 1],
    });
  }, [intro, reduceMotion]);
  useEffect(() => () => introControls.current?.stop(), []);

  // The intro (text + particle assembly) waits for the preloader's curtain, so nothing plays
  // unseen behind it. Without a preloader this fires straight away.
  const [playing, setPlaying] = useState(false);
  const portraitReady = useRef(false);
  useEffect(
    () =>
      onIntroDone(() => {
        setPlaying(true);
        // The plain photo is already on screen: particles take its place assembled, instead of
        // making the face vanish and fly in again.
        if (!portraitReady.current) intro.set(0);
      }),
    [intro],
  );
  const unsubscribeReady = useRef<() => void>(() => {});
  useEffect(() => () => unsubscribeReady.current(), []);
  const onPortraitReady = useCallback(() => {
    portraitReady.current = true;
    markPortraitReady();
    if (intro.get() === 0) return;
    unsubscribeReady.current();
    unsubscribeReady.current = onIntroDone(startIntro);
  }, [intro, startIntro]);

  // ---- Mouse parallax: each layer sits at its own depth.
  const mouse = useMousePosition();
  const sx = useSpring(mouse.x, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(mouse.y, { stiffness: 60, damping: 18, mass: 0.6 });
  const nameShift = {
    x: useTransform(sx, [-1, 1], [16, -16]),
    y: useTransform(sy, [-1, 1], [7, -7]),
  };
  const labelShift = {
    x: useTransform(sx, [-1, 1], [6, -6]),
    y: useTransform(sy, [-1, 1], [4, -4]),
  };
  const portraitShift = {
    x: useTransform(sx, [-1, 1], [-14, 14]),
    y: useTransform(sy, [-1, 1], [-9, 9]),
  };
  // Parallax needs a mouse: touch devices and reduced motion keep every layer still.
  const still = reduceMotion || !finePointer;

  // ---- Scroll: text drifts up at different speeds and fades as the particles scatter.
  const labelsFade = useFade(scroll, [0.03, 0.2]);
  const nameFade = useFade(scroll, [0.12, 0.45]);
  const textFade = useFade(scroll, [0.08, 0.36]);
  const barFade = useFade(scroll, [0.08, 0.3]);
  const nameY = useTransform(scroll, [0, 0.45], [0, -120]);
  const textY = useTransform(scroll, [0, 0.4], [0, -70]);

  const words = profile.name.trim().split(/\s+/);
  const last = words.pop() ?? profile.name;
  const first = words.join(" ");

  return (
    <IntroPlaying value={playing}>
      <section
        ref={sectionRef}
        id="home"
        aria-labelledby="home-heading"
        className={cn("relative", reduceMotion ? "min-h-screen" : "h-[135vh]")}
      >
        {/* overflow-x: clip keeps the oversized particle canvas from widening the page on phones
          (a body-level clip does not stop mobile browsers from growing the layout viewport). */}
        <div
          className={cn(
            "relative h-screen overflow-x-clip",
            !reduceMotion && "sticky top-0",
          )}
        >
          {/* Labels, portrait, name, copy, bottom bar. */}
          <Container
            size="wide"
            className="relative z-10 flex h-full flex-col pt-24 pb-3 md:pt-28"
          >
            {/* Top labels */}
            <motion.div
              style={{ ...labelsFade, ...(still ? {} : labelShift) }}
              className="flex items-start justify-between gap-6 font-mono text-[13px] tracking-[0.22em] uppercase md:text-[13px]"
            >
              <Intro delay={0.9} className="flex items-center gap-2.5">
                <span aria-hidden className="bg-accent size-1.5 rounded-full" />
                <span>{profile.heroRoleLine}</span>
              </Intro>
              <Intro delay={1.0} className="text-muted hidden text-right md:block">
                Based in {profile.location}
              </Intro>
            </motion.div>

            {/* Particle portrait, behind everything. On phones it fills the space between the top label
                and the name; from md it is a free layer and the name overlaps its shoulders. */}
            <motion.div
              style={still ? undefined : portraitShift}
              className="pointer-events-none relative -z-10 mt-3 -mb-[17svh] flex min-h-0 flex-1 justify-center md:absolute md:inset-x-0 md:top-[9svh] md:m-0 md:h-[74svh] lg:h-[78svh]"
            >
              <div
                // Not clamped to the viewport: on phones the photo's empty left side runs off-screen,
                // so the face can be larger.
                className="h-full max-w-none shrink-0"
                style={{
                  aspectRatio: PORTRAIT.aspect,
                  // Centre the face (not the image) above the name.
                  translate: `${(0.5 - PORTRAIT.faceX) * 100}% 0`,
                }}
              >
                <PortraitParticlesLazy
                  alt={`Particle portrait of ${profile.name}`}
                  src={PORTRAIT.src}
                  progress={progress}
                  fadeBottom={PORTRAIT_FADE_BOTTOM}
                  onReady={onPortraitReady}
                />
              </div>
            </motion.div>

            {/* Left vertical list (desktop) */}
            <motion.div
              style={{ ...labelsFade, ...(still ? {} : labelShift) }}
              className="relative hidden flex-1 md:block"
            >
              <Intro delay={1.1} className="absolute top-[22%] left-0 space-y-8">
                <p className="text-muted font-mono text-[13px] tracking-[0.22em] uppercase">
                  <span className="text-accent">01</span>
                  <span aria-hidden className="mx-2 opacity-50">
                    /
                  </span>
                  Presence
                </p>
                <div className="space-y-4">
                  <Plus aria-hidden className="text-accent size-5" />
                  <ul className="text-muted space-y-1.5 font-mono text-[13px] tracking-[0.22em] uppercase">
                    {profile.focusAreas.map((area) => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                </div>
              </Intro>
            </motion.div>

            {/* Name + copy, centred at the bottom; the name overlaps the portrait's shoulders. */}
            <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
              <motion.div
                style={{ ...nameFade, ...(still ? {} : { y: nameY }) }}
                className="w-full"
              >
                <motion.div style={still ? undefined : nameShift} className="w-full">
                  <Intro delay={0.7}>
                    <p className="text-foreground mb-3 font-mono text-[13px] tracking-[0.22em] uppercase [text-shadow:0_0_6px_var(--background),0_0_12px_var(--background),0_0_20px_var(--background)] md:mb-4">
                      {profile.heroCaption}
                    </p>
                  </Intro>
                  <HeroName
                    id="home-heading"
                    play={playing}
                    first={first}
                    last={last}
                    delay={0.35}
                    className="text-[clamp(3rem,min(13vw,17svh),9.5rem)]"
                  />
                </motion.div>
              </motion.div>

              <motion.div
                style={{ ...textFade, ...(still ? {} : { y: textY }) }}
                className="mt-5 flex flex-col items-center gap-6 md:mt-7"
              >
                <Intro delay={1.2} className="[@media(max-height:700px)]:hidden">
                  <p className="text-muted max-w-xl text-sm leading-relaxed text-pretty md:text-base">
                    {profile.heroDescription}
                  </p>
                </Intro>
                <Intro
                  delay={1.35}
                  className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4"
                >
                  <Button
                    href="/#projects"
                    variant="secondary"
                    size="lg"
                    arrow="down"
                    magnetic
                    onClick={(e) => onAnchorClick(e, "projects")}
                  >
                    Explore my work
                  </Button>
                  <Button
                    href="/#contact"
                    variant="link"
                    arrow="up-right"
                    onClick={(e) => onAnchorClick(e, "contact")}
                    className="relative text-xs before:absolute before:-inset-x-2 before:-inset-y-3.5 before:content-['']"
                  >
                    Start a conversation
                  </Button>
                </Intro>
              </motion.div>
            </div>

            {/* Bottom bar: scroll hint + marquee */}
            <motion.div style={barFade} className="mt-6 md:mt-8">
              <Intro
                delay={1.5}
                className="border-border flex items-center gap-6 border-t pt-3 pr-16 min-[1560px]:pr-0"
              >
                <p className="text-muted hidden shrink-0 items-center gap-2 font-mono text-[13px] tracking-[0.22em] uppercase md:flex">
                  Scroll to discover
                  <ChevronDown
                    aria-hidden
                    className="text-accent size-4 animate-[chevron-bob_1.8s_ease-in-out_infinite]"
                  />
                </p>
                <Marquee items={profile.marquee} className="flex-1" />
              </Intro>
            </motion.div>
          </Container>
        </div>

        <ProgressDebug
          progress={progress}
          onOwnChange={(own) => {
            debugOwns.current = own;
          }}
          onRelease={syncProgress}
        />
      </section>
    </IntroPlaying>
  );
}
