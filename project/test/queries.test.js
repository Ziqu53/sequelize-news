const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getExamples } = require('../lib/news');
const createStore = require('../models/store');
const seed = require('../seed');
const runQueries = require('../queries');

test('Пять запросов дают исходные результаты при каждом запуске примера', async () => {
  const result = await getExamples();
  assert.deepEqual(result.all.map(row => row.id), [1, 2, 3, 4, 5]);
  assert.deepEqual(result.first, result.all[0]);
  assert.equal(result.first.title, 'Сборная России выиграла товарищеский матч');
  assert.equal(result.first.content, 'Подробности матча и комментарии тренера.');
  assert.deepEqual(result.sport.map(row => row.id), [1, 5]);
  assert.deepEqual(result.created, {
    id: 6, title: 'Открытие нового стадиона отложено на месяц', categoryId: 1,
  });
  assert.deepEqual(result.categories.map(c => c.name), ['Спорт', 'Технологии', 'Культура', 'Наука']);
  assert.deepEqual(await getExamples(), result);
});

test('Шестая статья относится к спорту через связь Category.hasMany', async () => {
  const store = createStore(':memory:');
  try {
    await seed(store, () => {});
    await runQueries(store, () => {});
    const sport = await store.Category.findByPk(1);
    const articles = await sport.getArticles({ order: [['id', 'ASC']] });
    assert.deepEqual(articles.map(a => a.id), [1, 5, 6]);
    assert.equal(await store.Article.count(), 6);
  } finally {
    await store.sequelize.close();
  }
});
