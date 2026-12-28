import { Route } from 'react-router-dom'
import { Layout } from './components/Layout.jsx'
import { PageRoutes } from './components/Motion.jsx'
import { Home } from './pages/Home.jsx'
import { Start } from './pages/Start.jsx'
import { Login, Register } from './pages/Auth.jsx'
import { Modules } from './pages/Modules.jsx'
import { Module } from './pages/Module.jsx'
import { Test } from './pages/Test.jsx'
import { Words } from './pages/Words.jsx'
import { Glossary } from './pages/Glossary.jsx'
import { Grammar, Learn, Resources, Speaking, Writing } from './pages/Reference.jsx'
import { Progress } from './pages/Progress.jsx'
import { Profile } from './pages/Profile.jsx'
import { NotFound } from './pages/NotFound.jsx'
import { Placement } from './pages/Placement.jsx'

export const App = () => (
  <Layout>
    <PageRoutes>
      <Route path="/" element={<Home />} />
      <Route path="/start" element={<Start />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/modules" element={<Modules />} />
      <Route path="/modules/:n" element={<Module />} />
      <Route path="/modules/:n/test" element={<Test />} />
      <Route path="/modules/:n/words" element={<Words />} />
      <Route path="/glossary" element={<Glossary />} />
      <Route path="/grammar/:i?" element={<Grammar />} />
      <Route path="/writing/:i?" element={<Writing />} />
      <Route path="/speaking/:i?" element={<Speaking />} />
      <Route path="/learn/:i?" element={<Learn />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/progress" element={<Progress />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/placement" element={<Placement />} />
      <Route path="*" element={<NotFound />} />
    </PageRoutes>
  </Layout>
)
