import { LINKS, missions } from '../content'
import SectionHeader from './SectionHeader'

function Missions() {
  return (
    <section className='cards plain-section missions' aria-labelledby='missions-title'>
      <SectionHeader id='missions-title' title={missions.heading} linkText={missions.link} link={LINKS.certificates} />
      <ul className='mission-list'>
        {missions.list.map(({ place, role, dates, active, objectives }) => (
          <li key={`${place} ${dates}`} className={`mission ${active ? 'is-active' : ''}`}>
            <div className='mission-top'>
              <span className='mission-status'>{active ? missions.active : missions.passed}</span>
              <span>{dates}</span>
            </div>
            <h3>{place}</h3>
            <p className='mission-role'>{role}</p>
            <ul className='mission-goals'>
              {objectives.map((goal) => <li key={goal}>{goal}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Missions
