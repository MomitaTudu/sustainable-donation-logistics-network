import { Link } from "react-router-dom";
import { ProjectArt } from "./Home.jsx";

const activities = [
  {
    kind: "kitchen",
    category: "Food recovery",
    title: "Community kitchen top-ups",
    description: "Surplus cooked food from events reaches community kitchens the same evening, so dinner stretches further.",
  },
  {
    kind: "school",
    category: "Community learning",
    title: "Talks in schools and colleges",
    description: "Short sessions on how much food and fabric is thrown away, and easy habits that cut it down.",
  },
  {
    kind: "clothes",
    category: "Clothing reuse",
    title: "Swap and mend days",
    description: "Neighbourhood days where people bring clothes to swap, repair or hand on to someone else.",
  },
];

export default function Activity() {
  return (
    <main className="activity-page">
      <section className="activity-intro">
        <div className="wrap">
          <p className="section-kicker">Small actions, lasting impact</p>
          <h1>What we are working on</h1>
          <p className="lead">Beyond daily pickups, these projects help good food go further, make reuse a habit, and bring neighbours together.</p>
          <div className="activity-actions">
            <Link className="btn btn-solid" to="/register">Get involved</Link>
            <a className="text-link" href="#activity-projects">Explore our projects</a>
          </div>
        </div>
      </section>
      <section className="projects activity-projects" id="activity-projects">
        <div className="wrap">
          <div className="activity-section-head">
            <div>
              <p className="section-kicker">Across our community</p>
              <h2>Good things are already taking shape.</h2>
              <p>Each project gives neighbours another way to share resources, learn together, and reduce waste.</p>
            </div>
          </div>
          <div className="cards">
            {activities.map((activity, index) => (
              <article className="card" key={activity.title}>
                <ProjectArt kind={activity.kind} />
                <div className="activity-card-body">
                  <p className="activity-category"><span>{String(index + 1).padStart(2, "0")}</span>{activity.category}</p>
                  <h2>{activity.title}</h2>
                  <p>{activity.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="activity-join">
        <div className="wrap activity-join-inner">
          <div>
            <p className="section-kicker">Be part of it</p>
            <h2>Good work grows when more people join in.</h2>
            <p>Donate useful items, help your organisation receive them, or volunteer to make a local handoff.</p>
          </div>
          <div className="activity-join-links">
            <Link to="/register">Join the network <span aria-hidden="true">→</span></Link>
            <Link to="/register/ngo">Register your NGO <span aria-hidden="true">→</span></Link>
            <Link to="/contact">Talk to our team <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
