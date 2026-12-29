import SiteChrome from '../site-chrome';
import { villas } from '../villas/villas';
import Booking from './booking';
import { bookingWindow } from './dates';

export const metadata = { title: 'Book your stay | SOL MARE' };

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ villa?: string }>;
}) {
  const { villa } = await searchParams;
  const preferred = villas.find((item) => item.id === villa);
  return (
    <SiteChrome lightHeader bookingHref={null}>
      <Booking key={preferred?.id ?? 'all'} preferred={preferred} initialWindow={bookingWindow()} />
    </SiteChrome>
  );
}
