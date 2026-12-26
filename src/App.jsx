import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";

import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Check,
  Clock3,
  Dumbbell,
  Camera,
  MapPin,
  Menu,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  X,
  Zap,
} from "lucide-react";

import { motion } from "framer-motion";
import GymEnvironment from "./components/GymEnvironment";
import "./App.css";

const programs = [
  {
    number: "01",
    name: "Strength Training",
    category: "BUILD POWER",
    description:
      "Structured strength sessions designed around progressive training and expert coaching.",
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85",
    icon: Dumbbell,
  },
  {
    number: "02",
    name: "Functional Fitness",
    category: "MOVE BETTER",
    description:
      "Develop coordination, mobility and practical strength through purposeful movement.",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=85",
    icon: Activity,
  },
  {
    number: "03",
    name: "Personal Coaching",
    category: "TRAIN SMARTER",
    description:
      "Focused coaching with a training approach built around your individual goals.",
    image:
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=85",
    icon: Target,
  },
];

const trainers = [
  {
    name: "ALEX MORGAN",
    role: "HEAD STRENGTH COACH",
    image:
      "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=85",
  },
  {
    name: "JORDAN LEE",
    role: "FUNCTIONAL FITNESS COACH",
    image:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=800&q=85",
  },
  {
    name: "TAYLOR REED",
    role: "PERSONAL TRAINER",
    image:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=85",
  },
];

const plans = [
  {
    name: "ESSENTIAL",
    price: "1,499",
    description: "A strong start to your fitness journey.",
    features: [
      "Gym floor access",
      "Standard equipment access",
      "Locker facilities",
      "Fitness orientation",
    ],
  },
  {
    name: "ELITE",
    price: "2,499",
    description: "A more complete training experience.",
    featured: true,
    features: [
      "Everything in Essential",
      "Group training sessions",
      "Monthly progress review",
      "Priority class booking",
      "Recovery area access",
    ],
  },
  {
    name: "SIGNATURE",
    price: "3,999",
    description: "A premium, personalised club experience.",
    features: [
      "Everything in Elite",
      "Personal coaching session",
      "Individual training guidance",
      "Guest access privileges",
      "Priority support",
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0 },
};

function SectionTitle({ eyebrow, title, description, align = "left" }) {
  return (
    <motion.div
      className={`section-title ${align === "center" ? "center" : ""}`}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7 }}
    >
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </motion.div>
  );
}

/* CINEMATIC CAMERA EXPERIENCE */
function CinematicCamera() {
  const introProgress = useRef(0);
  const introFinished = useRef(false);
  const { camera } = useThree();
  const [controlsEnabled, setControlsEnabled] = useState(false);

  const startPosition = useRef(new Vector3(0, 9, 27));
  const finalPosition = useRef(new Vector3(0, 7, 18));

  useFrame((_, delta) => {
    if (introProgress.current >= 1) return;

    introProgress.current = Math.min(introProgress.current + delta / 2.8, 1);

    // Ease out smoothly so the gym scene settles into its viewing position.
    const eased = 1 - Math.pow(1 - introProgress.current, 3);

    camera.position.lerpVectors(
      startPosition.current,
      finalPosition.current,
      eased
    );

    if (introProgress.current >= 1 && !introFinished.current) {
      introFinished.current = true;
      setControlsEnabled(true);
    }
  });

  return (
    <OrbitControls
      makeDefault
      enabled={controlsEnabled}
      target={[0, 1.8, 0]}
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      enableZoom
      minDistance={10}
      maxDistance={25}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2}
      autoRotate
      autoRotateSpeed={0.32}
    />
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navItems = [
    ["HOME", "#home"],
    ["ABOUT", "#about"],
    ["PROGRAMS", "#programs"],
    ["TRAINERS", "#trainers"],
    ["MEMBERSHIP", "#membership"],
  ];

  return (
    <main>
      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#home" className="brand" onClick={closeMenu}>
          <span className="brand-mark">E</span>
          <span>
            <strong>ELITE</strong>
            <small>FITNESS CLUB</small>
          </span>
        </a>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          {navItems.map(([label, href]) => (
            <a href={href} key={label} onClick={closeMenu}>
              {label}
            </a>
          ))}

          <a className="mobile-join" href="#membership" onClick={closeMenu}>
            JOIN THE CLUB <ArrowUpRight size={15} />
          </a>
        </nav>

        <a className="nav-cta" href="#membership">
          JOIN THE CLUB <ArrowUpRight size={16} />
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-copy">
          <motion.div
            className="hero-tag"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="tag-line" />
            PREMIUM FITNESS EXPERIENCE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15 }}
          >
            YOUR
            <br />
            <span>STRENGTH.</span>
            <br />
            YOUR LEGACY.
          </motion.h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
          >
            More than a gym. A space built for discipline, progress and a
            stronger version of yourself.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <a href="#membership" className="gold-button">
              EXPLORE MEMBERSHIP <ArrowUpRight size={17} />
            </a>

            <a href="#about" className="text-button">
              DISCOVER ELITE <ArrowDown size={16} />
            </a>
          </motion.div>

          <div className="hero-bottom-note">
            <span className="live-dot" />
            DESIGNED FOR THOSE WHO DEMAND MORE
          </div>
        </div>

        {/* 3D GYM ENVIRONMENT */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1 }}
        >
          <div className="visual-label">
            <span>01 / THE ENVIRONMENT</span>
            <span>EXPLORE THE SPACE</span>
          </div>

          <Canvas
            camera={{
              position: [0, 7, 18],
              fov: 43,
              near: 0.1,
              far: 100,
            }}
            shadows
            dpr={[1, 1.5]}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance",
            }}
          >
            <GymEnvironment />

            <Environment preset="city" intensity={0.35} />

            <CinematicCamera />
          </Canvas>

          <div className="visual-caption">
            <span>THE ELITE EXPERIENCE</span>
            <span>EST. FOR PROGRESS</span>
          </div>
        </motion.div>

        <div className="hero-side-text">
          DISCIPLINE / PERFORMANCE / PROGRESS
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="trust-strip">
        <div>
          <span className="trust-icon"><ShieldCheck /></span>
          <span>EXPERT-LED TRAINING</span>
        </div>

        <div>
          <span className="trust-icon"><Sparkles /></span>
          <span>PREMIUM ENVIRONMENT</span>
        </div>

        <div>
          <span className="trust-icon"><Target /></span>
          <span>GOAL-DRIVEN PROGRAMS</span>
        </div>

        <div>
          <span className="trust-icon"><Zap /></span>
          <span>BUILT FOR PERFORMANCE</span>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about section-pad" id="about">
        <div className="about-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85"
            alt="Modern premium gym interior"
          />

          <div className="image-stamp">
            <span>THE</span>
            <strong>ELITE</strong>
            <span>STANDARD</span>
          </div>

          <div className="image-index">01 — 04</div>
        </div>

        <div className="about-copy">
          <span className="eyebrow">THE CLUB PHILOSOPHY</span>

          <h2>
            NOT JUST
            <br />
            A WORKOUT.
            <br />
            <span>A WAY OF LIFE.</span>
          </h2>

          <p>
            At ELITE FITNESS CLUB, every detail is designed to make training
            more focused, motivating and rewarding. From the training floor
            to expert guidance, our environment is built around your progress.
          </p>

          <p>
            We believe real progress comes from consistency, the right
            guidance and a community that inspires you to keep moving forward.
          </p>

          <a href="#programs" className="underlined-link">
            EXPLORE OUR APPROACH <ArrowUpRight size={17} />
          </a>

          <div className="about-metrics">
            <div>
              <strong>01</strong>
              <span>ONE FOCUSED MINDSET</span>
            </div>

            <div>
              <strong>24/7</strong>
              <span>COMMITMENT TO PROGRESS</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="programs section-pad" id="programs">
        <div className="programs-heading">
          <SectionTitle
            eyebrow="TRAIN WITH PURPOSE"
            title={
              <>
                FIND YOUR
                <br />
                <span>TRAINING STYLE.</span>
              </>
            }
            description="Every goal deserves a thoughtful approach. Discover a program that moves you forward."
          />

          <a href="#membership" className="circle-link">
            <ArrowUpRight />
          </a>
        </div>

        <div className="program-grid">
          {programs.map((program) => {
            const Icon = program.icon;

            return (
              <motion.article
                className="program-card"
                key={program.number}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
              >
                <div className="program-image">
                  <img src={program.image} alt={program.name} />
                  <span className="program-number">{program.number}</span>
                  <span className="program-icon"><Icon /></span>
                </div>

                <div className="program-info">
                  <span className="eyebrow">{program.category}</span>
                  <h3>{program.name}</h3>
                  <p>{program.description}</p>

                  <a href="#membership" className="card-link">
                    DISCOVER PROGRAM <ArrowUpRight size={16} />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section className="experience">
        <div className="experience-image">
          <img
            src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1800&q=90"
            alt="Premium gym training space"
          />

          <div className="experience-overlay" />

          <div className="experience-content">
            <span className="eyebrow">THE ELITE DIFFERENCE</span>

            <h2>
              BUILT FOR
              <br />
              <span>YOUR NEXT LEVEL.</span>
            </h2>

            <p>
              Purposeful spaces. Quality equipment. Expert guidance.
              Everything in one place to support your training journey.
            </p>

            <a href="#membership" className="gold-button">
              EXPERIENCE ELITE <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="experience-side">
            PERFORMANCE IS A PRACTICE
          </div>
        </div>
      </section>

      {/* TRAINERS */}
      <section className="trainers section-pad" id="trainers">
        <SectionTitle
          eyebrow="THE PEOPLE BEHIND YOUR PROGRESS"
          title={
            <>
              MEET YOUR <span>COACHES.</span>
            </>
          }
          description="Good coaching gives direction. Great coaching helps you build consistency and confidence."
        />

        <div className="trainer-grid">
          {trainers.map((trainer, index) => (
            <motion.article
              className="trainer-card"
              key={trainer.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12 }}
            >
              <div className="trainer-image">
                <img src={trainer.image} alt={trainer.name} />
                <span>0{index + 1}</span>
              </div>

              <div className="trainer-info">
                <div>
                  <h3>{trainer.name}</h3>
                  <p>{trainer.role}</p>
                </div>

                <ArrowUpRight />
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* QUOTE */}
      <section className="quote-section">
        <div className="quote-mark"><Quote /></div>
        <span className="eyebrow">THE ELITE MINDSET</span>

        <h2>
          PROGRESS ISN'T
          <br />
          <span>GIVEN. IT'S BUILT.</span>
        </h2>

        <p>
          Show up with purpose. Train with intention. Let consistency
          create the difference.
        </p>

        <div className="quote-line" />
      </section>

      {/* MEMBERSHIP */}
      <section className="membership section-pad" id="membership">
        <SectionTitle
          eyebrow="YOUR NEXT CHAPTER STARTS HERE"
          title={
            <>
              CHOOSE YOUR <span>MEMBERSHIP.</span>
            </>
          }
          description="Find the membership that matches your training ambitions. Contact the club to confirm current availability and terms."
          align="center"
        />

        <div className="plans-grid">
          {plans.map((plan) => (
            <article
              className={`plan-card ${plan.featured ? "featured" : ""}`}
              key={plan.name}
            >
              {plan.featured && (
                <div className="popular-label">MOST POPULAR</div>
              )}

              <span className="eyebrow">{plan.name} MEMBERSHIP</span>

              <h3>
                <small>₹</small>
                {plan.price}
                <span> / MONTH</span>
              </h3>

              <p>{plan.description}</p>

              <div className="plan-divider" />

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={16} /> {feature}
                  </li>
                ))}
              </ul>

              <a
                href="#contact"
                className={plan.featured ? "gold-button" : "outline-button"}
              >
                ENQUIRE NOW <ArrowUpRight size={16} />
              </a>
            </article>
          ))}
        </div>

        <p className="plan-note">
          Membership prices shown are illustrative. Confirm actual pricing,
          facilities and terms with the club before joining.
        </p>
      </section>

      {/* TESTIMONIAL */}
      <section className="testimonial section-pad">
        <div className="testimonial-top">
          <span className="eyebrow">THE COMMUNITY</span>

          <div className="rating">
            {[1, 2, 3, 4, 5].map((item) => (
              <Star key={item} size={15} fill="currentColor" />
            ))}
          </div>
        </div>

        <h2>
          A SPACE THAT
          <br />
          <span>INSPIRES PROGRESS.</span>
        </h2>

        <p>
          Great training is about more than equipment. It is about a welcoming
          environment, supportive coaching and the motivation to keep improving.
        </p>

        <span className="testimonial-caption">
          THE ELITE CLUB EXPERIENCE
        </span>
      </section>

      {/* CONTACT */}
      <section className="contact section-pad" id="contact">
        <div className="contact-copy">
          <span className="eyebrow">MAKE YOUR MOVE</span>

          <h2>
            READY TO
            <br />
            <span>GET STARTED?</span>
          </h2>

          <p>
            Take the first step. Speak with our team about training options,
            membership details and the club experience.
          </p>

          <a href="mailto:hello@elitefitnessclub.com" className="gold-button">
            CONTACT THE CLUB <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="contact-details">
          <div>
            <span className="contact-icon"><MapPin /></span>
            <div>
              <small>VISIT THE CLUB</small>
              <p>Enter your gym address here</p>
            </div>
          </div>

          <div>
            <span className="contact-icon"><Phone /></span>
            <div>
              <small>CALL OUR TEAM</small>
              <p>+91 XXXXX XXXXX</p>
            </div>
          </div>

          <div>
            <span className="contact-icon"><Clock3 /></span>
            <div>
              <small>CLUB HOURS</small>
              <p>Update with your operating hours</p>
            </div>
          </div>

          <div>
            <span className="contact-icon"><Camera /></span>
            <div>
              <small>FOLLOW THE JOURNEY</small>
              <p>@elitefitnessclub</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="brand footer-brand">
            <span className="brand-mark">E</span>
            <span>
              <strong>ELITE</strong>
              <small>FITNESS CLUB</small>
            </span>
          </a>

          <p>BUILT DIFFERENT. TRAIN ELITE.</p>

          <a href="#home" className="back-top">
            BACK TO TOP <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} ELITE FITNESS CLUB. ALL RIGHTS RESERVED.
          </span>

          <span>DISCIPLINE. PERFORMANCE. PROGRESS.</span>
        </div>
      </footer>
    </main>
  );
}

export default App;