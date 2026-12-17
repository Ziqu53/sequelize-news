const fs = require('node:fs');
const path = require('node:path');
const createStore = require('../models/store');
const seed = require('../seed');
const runQueries = require('../queries');

const quiet = () => {};

async function withStore(storage, operation) {
  const store = createStore(storage);
  try {
    return await operation(store);
  } finally {
    await store.sequelize.close();
  }
}

function toArticle(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content || '',
    category: row.Category?.name || 'Без рубрики',
    categoryId: row.categoryId,
  };
}

// A clean installation previews the same data without creating or replacing a file.
async function getFeed() {
  const file = path.join(process.cwd(), 'database.sqlite');
  const storage = fs.existsSync(file) ? file : ':memory:';
  return withStore(storage, async (store) => {
    if (storage === ':memory:') {
      await seed(store, quiet);
      await runQueries(store, quiet);
    }
    const rows = await store.Article.findAll({
      include: store.Category, order: [['id', 'ASC']],
    });
    const categories = await store.Category.findAll({ order: [['id', 'ASC']] });
    return { articles: rows.map(toArticle), categories: categories.map((row) => row.name) };
  });
}

// The create() exercise only writes to a disposable database here.
async function getExamples() {
  return withStore(':memory:', async (store) => {
    const lines = [];
    await seed(store, (line, value) => lines.push([line, value].filter(Boolean).join(' ')));
    const result = await runQueries(store, (line) => lines.push(line));
    return {
      all: result.allArticles.map(toArticle),
      first: toArticle(result.article),
      sport: result.sportArticles.map(toArticle),
      created: { id: result.created.id, title: result.created.title, categoryId: result.created.categoryId },
      categories: result.categories.map(({ id, name }) => ({ id, name })),
      output: lines.join('\n'),
    };
  });
}

module.exports = { getFeed, getExamples };
