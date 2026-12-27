import { about, publicUrl } from '@/server/site'
import { Free } from '@/site/Free'
import { Hero } from '@/site/Hero'
import { Icons } from '@/site/Icons'
import { Pro } from '@/site/Pro'

// For search engines.
const facts = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: 'Glass',
  description: about,
  url: publicUrl,
  codeRepository: 'https://github.com/soyuzpaul2005-droid/glass',
  programmingLanguage: 'TypeScript',
  runtimePlatform: 'React',
  license: 'https://opensource.org/license/mit',
  author: [
    { '@type': 'Person', name: 'Souradeep', url: 'https://github.com/pradhan-not-found' },
    { '@type': 'Person', name: 'Soyuz', url: 'https://github.com/soyuzpaul2005-droid' },
  ],
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(facts).replace(/</g, '\\u003c') }} />
      <Hero />
      <Free />
      <Pro />
      <Icons />
    </>
  )
}
