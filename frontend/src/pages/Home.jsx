import { Link } from "react-router-dom";
import CallToAction from "../components/CallToAction.jsx";

const trustPoints = [
  { icon: "check", title: "NGOs are checked first", text: "Only verified organisations can claim a donation." },
  { icon: "clock", title: "Food has a clock", text: "Every food listing carries a use-before time." },
  { icon: "lock", title: "Your address stays private", text: "Shared only after a volunteer accepts the pickup." },
];

function TrustIcon({ name }) {
  if (name === "check") return <svg className="trust-icon-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm3.78 5.65-4.2 4.55a.75.75 0 0 1-1.1.02L4.2 7.95a.75.75 0 1 1 1.1-1.02l1.73 1.87 3.65-3.95a.75.75 0 1 1 1.1 1.02Z" /></svg>;
  if (name === "clock") return <svg className="trust-icon-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm.5 3.5v4.2l2.8 1.7a.5.5 0 0 1-.52.86L7.7 8.4a.5.5 0 0 1-.24-.43V3.5a.5.5 0 0 1 1 0Z" /></svg>;
  return <svg className="trust-icon-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0a4 4 0 0 0-4 4v2H3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-1V4a4 4 0 0 0-4-4ZM5.5 4a2.5 2.5 0 0 1 5 0v2h-5V4Z" /></svg>;
}

const questions = [
  { q: "Who can donate?", a: "Households and individuals aged 18 or older, event hosts, institutions, and food businesses can register as donors. An admin must verify each donor account before it can post a donation." },
  { q: "Do I need an FSSAI licence to donate food?", a: "Requirements depend on your role. Food businesses and organisations distributing surplus food must meet applicable FSSAI registration or licensing rules; donating does not exempt a food business from them. If you are unsure what applies, check with your local food-safety authority. Only offer safe, properly handled food and include its preparation and use-before details." },
  { q: "Who can see my address?", a: "Your pickup address is shared only with the volunteer who accepts your collection." },
  { q: "How are NGOs checked?", a: "NGOs submit their organisation details and registration documents. An administrator reviews the application before the NGO can claim donations." },
  { q: "What if nobody claims my food?", a: "Food listings include a use-before time. Expired listings are taken down so nobody is asked to collect food past its safe window." },
  { q: "Can I volunteer?", a: "Yes. Create an account and choose the volunteer role to help collect donations and deliver them to nearby organisations." },
];

export function ProjectArt({ kind }) {
  if (kind === "kitchen") return (
    <svg className="project-art" viewBox="0 0 480 220" role="img" aria-label="Illustration of a meal pot">
      <rect width="480" height="220" fill="#F6FAF8"/><circle cx="405" cy="36" r="76" fill="#EAF2EF"/>
      <path d="M0 181h480v39H0z" fill="#173B3A"/><path d="M42 177c28-19 53-17 77 0H42Zm304 0c32-22 64-17 91 0h-91Z" fill="#F6FAF8"/>
      <path d="M125 80h200v15H125z" rx="6" fill="#F4C95D"/><path d="M142 95h165v76H142z" rx="16" fill="#F4C95D"/><path d="M157 112h135v10H157z" fill="#FCE9E2"/>
      <path d="M184 52c-18-18 12-22-3-42m61 42c-18-18 12-22-3-42m61 42c-18-18 12-22-3-42" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"/><path d="M112 94h30m165 0h30" stroke="#173B3A" strokeWidth="8" strokeLinecap="round"/><circle cx="236" cy="78" r="11" fill="#C8523E"/>
    </svg>
  );
  if (kind === "school") return (
    <svg className="project-art" viewBox="0 0 480 220" role="img" aria-label="Illustration of a community workshop">
      <rect width="480" height="220" fill="#FCE9E2"/><circle cx="410" cy="28" r="79" fill="#F4D4C9"/>
      <rect x="102" y="35" width="278" height="131" rx="12" fill="#173B3A"/><rect x="115" y="48" width="252" height="104" rx="6" fill="#F6FAF8"/>
      <path d="M147 123h35V78h-35zm53 0h35V64h-35zm53 0h35V93h-35z" fill="#F4C95D"/><path d="m178 74 52 20 60-30" fill="none" stroke="#C8523E" strokeWidth="5"/><path d="m281 60 13 3-8 11" fill="#C8523E"/>
      <path d="M84 220c5-41 19-60 46-60s40 19 45 60m71 0c5-41 19-60 46-60s40 19 45 60" fill="#C8523E"/><circle cx="130" cy="151" r="18" fill="#BC745A"/><circle cx="292" cy="151" r="18" fill="#DFAE42"/><path d="M0 211h480v9H0z" fill="#173B3A"/>
    </svg>
  );
  return (
    <svg className="project-art" viewBox="0 0 480 220" role="img" aria-label="Illustration of clothes ready to share">
      <rect width="480" height="220" fill="#FCE9E2"/><circle cx="394" cy="40" r="82" fill="#F4D4C9"/>
      <path d="M60 52h360" stroke="#173B3A" strokeWidth="8" strokeLinecap="round"/><path d="M104 52v136m275-136v136" stroke="#173B3A" strokeWidth="7"/>
      <path d="M151 67h57l17 22-18 14v69h-55v-69l-18-14z" fill="#F4C95D"/><path d="M262 67h53l20 22-20 14v69h-53v-69l-20-14z" fill="#C8523E"/><path d="M353 67h45l18 19-17 12v63h-47v-63l-17-12z" fill="#F4C95D"/>
      <path d="M160 67c6 17 33 17 39 0m71 0c6 17 32 17 38 0m51 0c5 16 26 16 31 0" fill="none" stroke="#F6FAF8" strokeWidth="5"/>
      <path d="m66 176 39-20 24 20-25 19zm272 5 27-22 31 19-33 18z" fill="#F6FAF8"/><path d="M0 210h480v10H0z" fill="#173B3A"/>
    </svg>
  );
}

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Turn what you can spare<br />into help nearby.</h1>
            <p className="lead">List surplus food or clean clothes. Verified organisations claim what they can use, and local volunteers help carry each donation to its next destination.</p>
            <div className="cta-row">
              <Link className="btn btn-solid" to="/register">Give something</Link>
              <Link className="btn btn-gold" to="/register">Volunteer a few hours</Link>
            </div>
            <a className="text-link" href="#how">See how a donation travels</a>
          </div>
        </div>
      </section>

      <div className="home-after-hero">
      <section className="hero-support-band">
      <div className="wrap hero-support-row">
        <section className="hero-support">
          <div className="trust-strip" aria-label="Donation safeguards">
            <div className="trust-grid">
              {trustPoints.map((point) => <article className="trust-point" key={point.title}><span className="trust-icon"><TrustIcon name={point.icon} /></span><div><h2>{point.title}</h2><p>{point.text}</p></div></article>)}
            </div>
          </div>
        </section>
          <div className="support-message">
            <p className="section-kicker">A network you can trust</p>
            <h2>Good things, handled with care.</h2>
            <p>Verified organisations, clear food timings, and private pickup details help every donation reach the right people.</p>
          </div>
      </div>
      </section>

      <section className="route-section">
        <div className="wrap route-wrap">
          <div className="route-message">
            <p className="section-kicker">From listing to delivery</p>
            <h2>A clear handoff, every step of the way.</h2>
            <p>Follow a donation as a nearby organisation claims it and a volunteer carries it to the community.</p>
          </div>
          <div className="route" aria-label="Example of a donation being handed over">
            <div className="route-stop"><span className="dot"><i className="fa-solid fa-utensils" /></span><div><strong>Donor lists 40 meal packets</strong><span>Wedding hall, ready by 6 pm</span></div></div>
            <div className="route-stop"><span className="dot"><i className="fa-solid fa-hand-holding-heart" /></span><div><strong>An NGO claims them</strong><span>Community kitchen, 3 km away</span></div></div>
            <div className="route-stop"><span className="dot"><i className="fa-solid fa-motorcycle" /></span><div><strong>A volunteer collects</strong><span>Picked up and on the way</span></div></div>
            <p className="route-note">A sample handoff, to show the flow.</p>
          </div>
        </div>
      </section>

      <section id="how" className="how-section">
        <div className="wrap">
          <div className="section-head"><h2>Four steps from your doorstep to theirs</h2><p className="lead">No phone tag. Every handoff is recorded, so donors can see where things went.</p></div>
          <div className="steps">
            <article className="step"><div className="step-n">1</div><h3>Post it</h3><p>Describe the food or clothes, how much, and where to collect. Food gets a use-before time.</p></article>
            <article className="step"><div className="step-n">2</div><h3>Claim it</h3><p>A registered NGO reserves what it can use, so the same items are never promised twice.</p></article>
            <article className="step"><div className="step-n">3</div><h3>Carry it</h3><p>A volunteer nearby accepts the pickup and collects it from the donor.</p></article>
            <article className="step"><div className="step-n">4</div><h3>Land it</h3><p>The volunteer marks it delivered, and the donor can see the job is done.</p></article>
          </div>
        </div>
      </section>

      <section className="donation-types"><div className="wrap pair">
        <article className="panel food"><h2>Food that is still good</h2><p>Cooked meals from events and canteens, packed snacks, extra groceries. Every listing carries a use-before time, and anything unclaimed is taken down automatically instead of being left to spoil.</p><ul><li>Cooked meals</li><li>Packed snacks</li><li>Fruit and vegetables</li><li>Dry groceries</li></ul><p className="panel-action"><Link className="btn btn-gold" to="/register">Donate food</Link></p></article>
        <article className="panel cloth"><h2>Clothes with more life in them</h2><p>Clean and folded is all we ask. Clothes keep well, so volunteers can combine several pickups into one trip and cover more ground.</p><ul><li>Winter wear</li><li>School uniforms</li><li>Blankets and bedding</li><li>Everyday clothes</li></ul><p className="panel-action"><Link className="btn btn-solid" to="/register">Donate clothes</Link></p></article>
      </div></section>

      <section className="roles-section"><div className="wrap"><div className="section-head"><h2>There is a place for you here</h2></div><div className="roles">
        <article className="role"><h3>If you have extra</h3><p>Homes, caterers, hotels and shops can list surplus in a minute and see where it went.</p><Link className="text-link" to="/register">Start a donation</Link></article>
        <article className="role"><h3>If you serve others</h3><p>Shelters, kitchens, children's homes and community groups can claim what they can actually use.</p><Link className="text-link" to="/register/ngo">Register your NGO</Link></article>
        <article className="role"><h3>If you have a free hour</h3><p>Got a bike or a scooter? Pick up a nearby delivery and complete the last mile.</p><Link className="text-link" to="/register">Join as a volunteer</Link></article>
      </div></div></section>

      <section className="projects" id="activity"><div className="wrap"><div className="section-head"><h2>What we are working on</h2><p className="lead">Beyond daily pickups, these projects keep the network growing.</p></div><div className="cards">
        <article className="card"><ProjectArt kind="kitchen" /><div><h3>Community kitchen top-ups</h3><p>Surplus cooked food from events reaches community kitchens the same evening, so dinner stretches further.</p></div></article>
        <article className="card"><ProjectArt kind="school" /><div><h3>Talks in schools and colleges</h3><p>Short sessions on how much food and fabric is thrown away, and easy habits that cut it down.</p></div></article>
        <article className="card"><ProjectArt kind="clothes" /><div><h3>Swap and mend days</h3><p>Neighbourhood days where people bring clothes to swap, repair or hand on to someone else.</p></div></article>
      </div></div></section>

      <section className="faq-section"><div className="wrap faq-layout"><div className="faq-intro"><h2>Questions people ask</h2><p className="lead">Short answers about donating, volunteering and how we keep it safe.</p><Link className="text-link" to="/contact">Still unsure? Get in touch</Link></div><div className="faq-list">
        {questions.map((item) => <details className="faq-item" key={item.q}><summary>{item.q}<span aria-hidden="true" /></summary><p>{item.a}</p></details>)}
      </div></div></section>

      <CallToAction />
      </div>
    </div>
  );
}
