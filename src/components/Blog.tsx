import post1 from '../assets/site/blog/post-1.avif'
import post2 from '../assets/site/blog/post-2.avif'
import post3 from '../assets/site/blog/post-3.avif'
import { blog, LINKS } from '../content'
import SectionHeader from './SectionHeader'

const ART = [post1, post2, post3]

function Blog() {
  return (
    <section className='cards plain-section blog' aria-labelledby='blog-title'>
      <SectionHeader id='blog-title' title={blog.heading} linkText={blog.link} link={LINKS.blog} />
      <ul className='posts'>
        {blog.posts.map(({ title, date }, i) => (
          <li key={title}>
            <a href={LINKS.posts[i]} className='post'>
              <img src={ART[i]} alt='' />
              <span className='post-title'>{title}</span>
              <span className='post-date'>{date}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Blog
