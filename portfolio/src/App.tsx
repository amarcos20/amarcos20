import Nav from './components/Nav'
import Hero from './components/Hero'
import Projects from './components/Projects'
import News from './components/News'
import Toolbox from './components/Toolbox'
import CV from './components/CV'
import Contact from './components/Contact'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <News />
        <Toolbox />
        <CV />
        <Contact />
      </main>
    </>
  )
}
