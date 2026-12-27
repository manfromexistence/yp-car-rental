import localFont from 'next/font/local';
import { VitalisTemplate } from '@/components/templates/vitalis/VitalisTemplate';

const geistSans = localFont({
  src: './fonts/geist-latin-wght-normal.woff2',
  variable: '--font-geist-sans',
  display: 'swap',
});
const geistMono = localFont({
  src: './fonts/geist-mono-latin-wght-normal.woff2',
  variable: '--font-geist-mono',
  display: 'swap',
});

export default function HomePage() {
  return (
    <div className={`${geistSans.variable} ${geistMono.variable}`}>
      <VitalisTemplate branded />
    </div>
  );
}
