import { motion, useMotionValue, useSpring, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export default function App() {
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 1000], [0, 200]);
  const foregroundY = useTransform(scrollY, [0, 1000], [0, -100]);
  const textY = useTransform(scrollY, [0, 1000], [0, 50]);

  const springConfig = { damping: 25, stiffness: 200 };
  const mouseXSpring = useSpring(mouseX, springConfig);
  const mouseYSpring = useSpring(mouseY, springConfig);

  const radiusTarget = useMotionValue(15);
  useEffect(() => {
    radiusTarget.set(isHovering ? 30 : 15);
  }, [isHovering, radiusTarget]);

  const spotlightRadius = useSpring(radiusTarget, { damping: 30, stiffness: 150 });
  const spotlightMask = useMotionTemplate`radial-gradient(${spotlightRadius}px circle at ${mouseXSpring}px ${mouseYSpring}px, white 0%, rgba(255,255,255,0.8) 30%, rgba(255,255,255,0.2) 60%, transparent 100%)`;

  const playSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      
      // 1. Atmos Rumble
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 2);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 3);

      // 2. Faint Crackle (Noise)
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0, ctx.currentTime);
      noiseGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.2);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 1000;
      
      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      whiteNoise.start();
      whiteNoise.stop(ctx.currentTime + 2);

    } catch (e) {
      // Ignore audio errors
    }
  };

  const handleMouseMove = (e: any) => {
    const { clientX, clientY } = e;
    mouseX.set(clientX);
    mouseY.set(clientY);
  };

  return (
    <div 
      className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/20 selection:text-orange-200 overflow-x-hidden cursor-none"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        setIsHovering(true);
        playSound();
      }}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Custom Cursor Circle */}
      <motion.div
        className="fixed top-0 left-0 w-5 h-5 rounded-full border border-orange-500/50 z-[100] pointer-events-none mix-blend-difference hidden md:block"
        style={{
          x: mouseXSpring,
          y: mouseYSpring,
          translateX: "-50%",
          translateY: "-50%",
          filter: "url(#cursor-distortion)"
        }}
        animate={{
          scale: isHovering ? [1.5, 1.7, 1.5] : 1,
        }}
        transition={{
          scale: {
            repeat: Infinity,
            duration: 2,
            ease: "easeInOut"
          }
        }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 flex items-center justify-between px-8 py-6 md:px-16 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.2, 0, 0, 1] }}
          className="w-12 h-12 border border-white/10 rounded-full flex items-center justify-center text-[10px] uppercase tracking-widest font-display hover:border-orange-500/40 transition-colors"
        >
          BRIMSTONE
        </motion.div>

        <motion.div 
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, delay: 0.5, ease: [0.2, 0, 0, 1] }}
          className="w-12 h-[1px] bg-white/10 origin-right"
        />
      </nav>

      {/* Hero Section */}
      <main className="relative w-full h-[180vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Layer 0: Background Dimming - Minimal to keep image clear */}
          <motion.div 
            className="absolute inset-0 z-10 bg-black/10"
            animate={{ opacity: isHovering ? 1 : 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Dynamic Text Content Overlay - Hidden on hover to let cover remain unchanged */}
          <motion.div 
            style={{ y: textY }}
            animate={{ 
              opacity: isHovering ? 0 : 1,
              scale: isHovering ? 1.05 : 1
            }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none"
          >
            <div className="text-center">
              <motion.h2 
                className="font-display text-5xl md:text-7xl font-extralight uppercase text-white/90 mb-6 flex overflow-hidden px-8"
                style={{ letterSpacing: "0.4em" }}
              >
                {"Vengeance".split("").map((char, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ 
                      opacity: isHovering ? 1 : 0,
                      y: isHovering ? 0 : 40
                    }}
                    transition={{ 
                      duration: 1.4, 
                      delay: isHovering ? 0.3 + index * 0.06 : (index * 0.03),
                      ease: [0.16, 1, 0.3, 1]
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.h2>

              <motion.div 
                className="w-24 h-[1px] bg-orange-500/50 mx-auto mb-10"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ 
                  scaleX: isHovering ? 1 : 0,
                  opacity: isHovering ? 1 : 0
                }}
                transition={{ duration: 1.5, delay: 0.1, ease: [0.2, 0, 0, 1] }}
              />

              <motion.p 
                className="text-[10px] md:text-sm uppercase text-white/60 font-light tracking-[0.8em]"
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: isHovering ? 1 : 0,
                  y: isHovering ? 0 : 10,
                  scale: isHovering ? 1 : 0.95
                }}
                transition={{ 
                  duration: 2.5, 
                  delay: isHovering ? 1 : 0,
                  ease: [0.16, 1, 0.3, 1] 
                }}
              >
                Guilty or Innocent, Judgement Awaits
              </motion.p>
            </div>
          </motion.div>

          {/* Layer 1: Base Image (Ghost Rider) - Natural State */}
          <motion.div
            style={{ y: backgroundY }}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              filter: "brightness(1) contrast(100%)"
            }}
            transition={{ 
              opacity: { duration: 2.5 },
            }}
            className="absolute inset-0 z-0 flex items-center justify-center p-4 md:p-8"
          >
            <img 
              src="/ghoost%20rider.png" 
              alt="Ghost Rider" 
              className="max-w-full max-h-full w-auto h-auto object-contain opacity-40 mix-blend-screen"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* Layer 2: Revealed Image (Ghost) with Fluid Spotlight mask */}
          <motion.div
            style={{ 
              y: foregroundY,
              filter: "url(#fluid-distortion)"
            }}
            className="absolute inset-0 z-10 flex items-center justify-center p-4 md:p-8 pointer-events-none"
          >
            <motion.div
              className="w-full h-full flex items-center justify-center"
              style={{
                maskImage: spotlightMask,
                WebkitMaskImage: spotlightMask,
              }}
            >
              <img 
                src="/ghoost.png" 
                alt="Ghost" 
                className="max-w-full max-h-full w-auto h-auto object-contain drop-shadow-[0_0_30px_rgba(249,115,22,0.3)]"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20"
          >
            <span className="text-[8px] uppercase tracking-[0.4em]">Scroll</span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.div>
          </motion.div>
        </div>

        {/* Scrollable Content Section */}
        <section className="relative z-30 bg-[#050505] min-h-screen py-20 px-8 md:px-24">
          <div className="max-w-4xl mx-auto space-y-20">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="border-l border-orange-500/30 pl-8"
            >
              <motion.h3 
                whileHover={{ 
                  y: -5,
                  textShadow: "0 0 25px rgba(249, 115, 22, 0.6)",
                  color: "#fff"
                }}
                transition={{ 
                  type: "spring", 
                  stiffness: 400, 
                  damping: 10 
                }}
                className="text-3xl md:text-5xl font-display uppercase tracking-widest mb-6 inline-block cursor-default"
              >
                Born of Brimstone
              </motion.h3>
              <p className="text-white/50 text-sm md:text-base leading-relaxed tracking-wide font-light">
                A motorcycle stuntman who sells his soul to save a loved one, finding himself cursed to hunt 
                down those who escape justice. The night calls, and the fire follows.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-16">
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h4 className="text-xs uppercase tracking-[0.3em] text-orange-500/60 font-medium mb-4">Hellfire Chain</h4>
                <p className="text-white/40 text-sm leading-relaxed">
                  A mystical weapon that responds only to his command, burning hotter than any mortal flame.
                </p>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h4 className="text-xs uppercase tracking-[0.3em] text-orange-500/60 font-medium mb-4">The Curse</h4>
                <p className="text-white/40 text-sm leading-relaxed">
                  To be the host of Zarathos is to never know peace, forever riding the line between hunter and monster.
                </p>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-16 border-t border-white/5 text-center relative z-40 bg-black">
        <p className="text-[10px] uppercase tracking-[0.6em] text-white/20">© 2026 Spirit of Vengeance / Brimstone Studios</p>
      </footer>

      {/* Decorative Grid Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:40px_40px] z-[60]" />

      {/* SVG Filters for Fluid Effects */}
      <svg className="absolute w-0 h-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <defs>
          <filter id="fluid-distortion">
            <feTurbulence 
              type="fractalNoise" 
              baseFrequency="0.015" 
              numOctaves="3" 
              result="turbulence"
            >
              <animate 
                attributeName="baseFrequency" 
                values="0.012;0.018;0.012" 
                dur="10s" 
                repeatCount="indefinite" 
              />
            </feTurbulence>
            <feDisplacementMap 
              in="SourceGraphic" 
              in2="turbulence" 
              scale="60" 
              xChannelSelector="R" 
              yChannelSelector="G" 
            />
          </filter>

          <filter id="cursor-distortion">
            <feTurbulence 
              type="turbulence" 
              baseFrequency="0.05" 
              numOctaves="2" 
              result="noise"
            />
            <feDisplacementMap 
              in="SourceGraphic" 
              in2="noise" 
              scale="10" 
              xChannelSelector="R" 
              yChannelSelector="G" 
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
