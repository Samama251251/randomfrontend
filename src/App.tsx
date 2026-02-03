import { useState } from "react";
import "./App.css";

const API_URL = "https://fyp-sprintss.vercel.app/analyze";

interface AnalysisResult {
  company_name: string;
  symbol: string;
  current_price: number | null;
  recommendation: "BUY" | "HOLD" | "SELL";
  confidence: "HIGH" | "MEDIUM" | "LOW";
  summary: string;
  best_case: { scenario: string; estimated_return_percent: number };
  worst_case: { scenario: string; estimated_loss_percent: number };
  key_factors: string[];
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  disclaimer: string;
}

function recBadgeClass(rec: string) {
  if (rec === "BUY") return "badge badge-large badge-buy";
  if (rec === "SELL") return "badge badge-large badge-sell";
  return "badge badge-large badge-hold";
}

function riskBadgeClass(level: string) {
  if (level === "LOW") return "badge badge-risk-low";
  if (level === "HIGH") return "badge badge-risk-high";
  return "badge badge-risk-medium";
}

function App() {
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    const trimmed = company.trim();
    if (!trimmed) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: trimmed }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.detail || `Request failed with status ${res.status}`
        );
      }

      const data: AnalysisResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span>PSX</span> Stock Advisor
        </h1>
        <p>AI-powered analysis for Pakistan Stock Exchange</p>
      </header>

      <form className="search-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Enter company name or symbol (e.g. HBL, Engro, PSO)"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !company.trim()}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </form>

      {loading && (
        <div className="spinner-wrapper">
          <div className="spinner" />
          <span>Analyzing {company.trim()}...</span>
        </div>
      )}

      {error && <div className="error-card">{error}</div>}

      {result && (
        <div className="result-card">
          <div className="result-top">
            <span className="company-name">{result.company_name}</span>
            <span className="symbol">{result.symbol}</span>
            {result.current_price != null && (
              <span className="price">
                PKR {result.current_price.toLocaleString()}
              </span>
            )}
          </div>

          <div className="badges">
            <span className={recBadgeClass(result.recommendation)}>
              {result.recommendation}
            </span>
            <span className="badge badge-confidence">
              {result.confidence} confidence
            </span>
            <span className={riskBadgeClass(result.risk_level)}>
              {result.risk_level} risk
            </span>
          </div>

          <p className="summary">{result.summary}</p>

          <div className="scenarios">
            <div className="scenario-card best">
              <div className="scenario-label">Best Case</div>
              <div className="scenario-percent">
                +{result.best_case.estimated_return_percent}%
              </div>
              <div className="scenario-text">
                {result.best_case.scenario}
              </div>
            </div>
            <div className="scenario-card worst">
              <div className="scenario-label">Worst Case</div>
              <div className="scenario-percent">
                -{result.worst_case.estimated_loss_percent}%
              </div>
              <div className="scenario-text">
                {result.worst_case.scenario}
              </div>
            </div>
          </div>

          <div className="key-factors">
            <h3>Key Factors</h3>
            <ul>
              {result.key_factors.map((factor, i) => (
                <li key={i}>{factor}</li>
              ))}
            </ul>
          </div>

          <div className="disclaimer">{result.disclaimer}</div>
        </div>
      )}
    </div>
  );
}

export default App;
