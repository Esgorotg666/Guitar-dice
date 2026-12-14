import '../styles/globals.css';
import '../styles/classroom.css';
import '../styles/theme.css';
import '../styles/genre.css';
import '../styles/locker.css';
import '../styles/diceTray.css';
import '../styles/method.css';
import WelcomeGate from '../components/WelcomeGate';
import TrafficPing from '../components/TrafficPing';
import PiAuth from '../components/PiAuth';
import { Analytics } from '@vercel/analytics/next';

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <PiAuth />
      <TrafficPing />
      <WelcomeGate />
      <Component {...pageProps} />
      <Analytics />
    </>
  );
}
