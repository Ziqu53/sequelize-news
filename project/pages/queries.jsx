import Head from 'next/head';
import { getExamples } from '../lib/news';

export async function getStaticProps() {
  return { props: await getExamples() };
}

function Block({ n, title, code, children }) {
  return (
    <section className="block">
      <div className="operation">
        <span className="step">0{n}</span>
        <h2>{title}</h2>
        <code>{code}</code>
      </div>
      <div className="answer">{children}</div>
    </section>
  );
}

function Rows({ articles }) {
  return <ul>{articles.map((a) => <li key={a.id}><b>#{a.id}</b><span>{a.title}</span><small>{a.category}</small></li>)}</ul>;
}

export default function Queries({ all, first, sport, created, categories, output }) {
  return (
    <main className="wrap query-page">
      <Head><title>Запросы к базе данных · Сводка</title></Head>
      <div className="intro">
        <div><p className="kicker">Sequelize / SQLite</p><h1>Пять запросов</h1></div>
        <p>Одна рубрика объединяет несколько статей. Первые три запроса читают исходные пять записей. Четвёртый добавляет шестую статью в рубрику «Спорт».</p>
      </div>
      <Block n="1" title="Все статьи" code="Article.findAll({ include: Category })">
        <Rows articles={all} /><p>Всего статей: {all.length}</p>
      </Block>
      <Block n="2" title="Статья по номеру" code="Article.findByPk(1, { include: Category })">
        <Rows articles={[first]} /><p>{first.content}</p>
      </Block>
      <Block n="3" title="Новости спорта" code={"Article.findAll({ include: { model: Category, where: { name: 'Спорт' } } })"}>
        <Rows articles={sport} />
      </Block>
      <Block n="4" title="Новая статья" code="Article.create({ title, content, categoryId })">
        <Rows articles={[{...created, category: 'Спорт'}]} /><p>Создана статья №{created.id} · categoryId = {created.categoryId}</p>
      </Block>
      <Block n="5" title="Все категории" code="Category.findAll()">
        <ul>{categories.map((c) => <li key={c.id}><b>#{c.id}</b><span>{c.name}</span></li>)}</ul>
      </Block>
      <details>
        <summary>Вывод npm start</summary>
        <pre>{output}</pre>
      </details>
      <p className="note">Здесь показан запуск на отдельной учебной базе в памяти. Просмотр страницы не меняет файл database.sqlite.</p>
    </main>
  );
}
