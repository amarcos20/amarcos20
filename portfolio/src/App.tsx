import Nav from './components/Nav'
import Hero from './components/Hero'
import Projects from './components/Projects'
import News from './components/News'
import Awards from './components/Awards'
import Toolbox from './components/Toolbox'
import Learning from './components/Learning'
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
        <Awards />
        <Toolbox />
        <Learning />
        <CV />
        <Contact />
      </main>
    </>
  )
}
