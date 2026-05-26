import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import KpiSection from './components/kpi/KpiSection'
import LineChartSection from './components/charts/LineChartSection'
import BarChartSection from './components/charts/BarChartSection'
import PieChartSection from './components/charts/PieChartSection'
import CsvExportSection from './components/CsvExportSection'
import LiveFireSection from './components/LiveFireSection'
import ArticleSection from './components/ArticleSection'
import Footer from './components/Footer'
import './styles/App.css'
import AiChatbox from "./components/AiChatbox";

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('wf-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('wf-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  return (
    <div className="app">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main className="main">
        <div className="container">
          <KpiSection />
          <div className="charts-grid">
            <div className="charts-grid__full">
              <LineChartSection />
            </div>
            <div className="charts-grid__half charts-grid__half--stack">
              <BarChartSection />
              <CsvExportSection />
            </div>
            <div className="charts-grid__half">
              <PieChartSection />
            </div>
            <div className="charts-grid__full">
              <LiveFireSection />
            </div>
            <div className="charts-grid__full">
              <ArticleSection />
              <div> <AiChatbox /></div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
