import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__left">
          <span className="footer__fire">🔥</span>
          <span className="footer__brand">Wildfire Dashboard</span>
        </div>
        <div className="footer__center">
          <span>Data sourced from </span>
          <a
            href="https://ourworldindata.org/grapher/cumulative-area-burnt-by-wildfires-by-week"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            Our World in Data – Cumulative area burnt by wildfires by week, World
          </a>
          <span> · Stored in </span>
          <a
            href="https://supabase.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer__link"
          >
            Supabase
          </a>
        </div>
        <div className="footer__right">
          © {year} · Built with React + Recharts
        </div>
      </div>
    </footer>
  )
}
