import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import '../styles/news.css';

export default function App({ Component, pageProps }) {
  const { pathname } = useRouter();
  return (
    <>
      <Head>
        <title>Сводка — новостной портал</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/mark.svg" />
      </Head>
      <header className="top">
        <div className="wrap">
          <Link href="/" className="brand" aria-label="Сводка — главная">
            <img src="/mark.svg" width="38" height="38" alt="" />Сводка
          </Link>
          <nav aria-label="Основное меню">
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>Новости</Link>
            <Link href="/queries" aria-current={pathname === '/queries' ? 'page' : undefined}>Запросы</Link>
          </nav>
        </div>
      </header>
      <Component {...pageProps} />
      <footer className="wrap">
        <span>Сводка · Учебный новостной портал</span>
        <span>Next.js / Sequelize / SQLite</span>
      </footer>
    </>
  );
}
