import { useRef, useState } from 'react';
import { getFeed } from '../lib/news';

export async function getServerSideProps() {
  return { props: await getFeed() };
}

function Label({ article }) {
  return <span className="label" data-category={article.categoryId}>{article.category}</span>;
}

function cover(article) {
  return '/art/' + (article.id <= 6 ? article.id : article.categoryId === 1 ? 6 : article.categoryId || 1) + '.svg';
}

function countLabel(n) {
  const t = n % 10, h = n % 100;
  const word = h >= 11 && h <= 14 ? 'материалов' : t === 1 ? 'материал' : t >= 2 && t <= 4 ? 'материала' : 'материалов';
  return n + ' ' + word;
}

export default function News({ articles, categories }) {
  const [section, setSection] = useState('');
  const [search, setSearch] = useState('');
  const [current, setCurrent] = useState(0);
  const reader = useRef(null);
  const term = search.trim().toLocaleLowerCase('ru');
  const matches = articles.filter((a) =>
    (!section || a.category === section) &&
    [a.title, a.content, a.category].some((value) => value.toLocaleLowerCase('ru').includes(term))
  );
  const selected = matches[current] || matches[0];

  function read(index) {
    setCurrent(index);
    if (!reader.current.open) reader.current.showModal();
    reader.current.scrollTop = 0;
  }

  return (
    <main className="wrap">
      <h1 className="visually-hidden">Новости</h1>
      <div className="tools">
        <div className="filters" role="group" aria-label="Рубрики">
          {['', ...categories].map((item) => (
            <button type="button" key={item} aria-pressed={section === item}
              onClick={() => setSection(item)}>{item || 'Все новости'}</button>
          ))}
        </div>
        <label className="search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="M15 15 22 22" />
          </svg>
          <input type="search" placeholder="Поиск по новостям" aria-label="Поиск по новостям" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <span className="visually-hidden" role="status">{countLabel(matches.length)}</span>
      {matches.length > 0 ? (
        <div className="feed">
          {matches.map((article, index) => (
            <article key={article.id} className={index === 0 ? 'headline' : 'story'}>
              <div className="cover">
                <img src={cover(article)} width="960" height="540" alt="" />
              </div>
              <div className="copy">
                <Label article={article} />
                <h2><button type="button" onClick={() => read(index)}>{article.title}</button></h2>
                <p>{article.content}</p>
                {index === 0 && <span className="read" aria-hidden="true">Читать новость <span>↗</span></span>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Ничего не найдено</h2>
          <p>Попробуйте другое слово или выберите все рубрики.</p>
          <button type="button" onClick={() => { setSection(''); setSearch(''); }}>Сбросить фильтры</button>
        </div>
      )}
      <dialog ref={reader} aria-labelledby="reader-title" onClick={(event) => {
        if (event.target === reader.current) reader.current.close();
      }}>
        {selected && (
          <div className="reader">
            <button className="close" type="button" aria-label="Закрыть" onClick={() => reader.current.close()}>×</button>
            <img src={cover(selected)} alt="" width="960" height="540" />
            <div className="reader-body" aria-live="polite">
              <Label article={selected} />
              <h2 id="reader-title">{selected.title}</h2>
              <p>{selected.content}</p>
              {matches.length > 1 && <div className="pager">
                <button type="button" aria-label="Предыдущая новость" onClick={() => read((current + matches.length - 1) % matches.length)}>←</button>
                <span>{current + 1} / {matches.length}</span>
                <button type="button" aria-label="Следующая новость" onClick={() => read((current + 1) % matches.length)}>→</button>
              </div>}
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
