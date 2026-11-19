import { Link } from "react-router-dom";

export default function CallToAction() {
    return (
        <div className="callout">
            <div className="wrap callout-inner">
                <h2>Someone nearby needs what you can spare.</h2>
                <div className="cta-row" style={{ margin: 0 }}>
                    <Link className="btn btn-solid" to="/register">Become a volunteer</Link>
                    <Link className="btn btn-ghost" to="/register">Donate for a cause</Link>
                </div>
            </div>
        </div>
    );
}
