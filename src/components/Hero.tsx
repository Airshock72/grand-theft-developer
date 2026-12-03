import { DISCLAIMER, hero, LINKS } from '../content'
import { newTab } from '../links'
import Contacts from './Contacts'

const PHONE = '(max-width: 767px) and (orientation: portrait)'

const desktop = import.meta.glob<string>(['../assets/site/hero/desktop/shard-*.avif', '../assets/site/hero/desktop/logo-*.avif'], { eager: true, import: 'default' })
const mobile = import.meta.glob<string>(['../assets/site/hero/mobile/shard-*.avif', '../assets/site/hero/mobile/logo-*.avif'], { eager: true, import: 'default' })

const SHARDS = Array.from({ length: 10 }, (_, i) => `shard-${String(i + 1).padStart(2, '0')}`)

interface LayerProps {
  name: string
  className: string
}

function Layer({ name, className }: LayerProps) {
  return (
    <picture className={className}>
      <source media={PHONE} srcSet={mobile[`../assets/site/hero/mobile/${name}.avif`]} />
      <img src={desktop[`../assets/site/hero/desktop/${name}.avif`]} alt='' />
    </picture>
  )
}

function Hero() {
  return (
    <section className='hero'>
      <h1 className='sr-only top-0'>{hero.heading}</h1>
      <div className='hero-block'>
        <div className='hero-poster'>
          <div className='hero-art'>
            <div className='hero-frame' />
            {SHARDS.map((name) => <Layer key={name} name={name} className='hero-shard' />)}
          </div>
          <div className='hero-logo'>
            <Layer name='logo-vi' className='hero-vi' />
            <Layer name='logo-gta' className='hero-words' />
          </div>
        </div>
        <div className='hero-row'>
          <p className='hero-tagline'>
            {hero.tagline[0]}
            <br />
            {hero.tagline[1]}
          </p>
          <a href={LINKS.hireMe} className='pill' {...newTab(LINKS.hireMe)}>{hero.button}</a>
          <Contacts />
        </div>
      </div>
      <div className='hero-foot'>
        <p className='hero-disclaimer'>{DISCLAIMER}</p>
      </div>
    </section>
  )
}

export default Hero
