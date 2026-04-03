import { Routes, Route } from 'react-router-dom'

export function App() {
  return (
    <div className="app">
      <header>
        <h1>Migrated Frontend</h1>
        <nav></nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </main>
    </div>
  )
}

function Home() {
  return (
    <div>
      <h2>Welcome</h2>
      <p>Frontend application for the migrated API.</p>
    </div>
  )
}
