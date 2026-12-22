import Hero from './home/hero';
import Introduction from './home/introduction';
import Experiences from './home/experiences';
import Day from './home/day';
import VillasPreview from './home/villas-preview';
import SiteChrome from './site-chrome';

export default function HomePage() {
  return (
    <SiteChrome>
      <main id="top">
        <Hero />
        <Introduction />
        <Experiences />
        <Day />
        <VillasPreview />
      </main>
    </SiteChrome>
  );
}
