function printArticle(article) {
  const category = article.Category ? ` [${article.Category.name}]` : '';
  return `#${article.id} ${article.title}${category}`;
}

async function runQueries({ Category, Article }, print = console.log) {
  print('\n=== 1. Все статьи (findAll + include) ===');
  const allArticles = await Article.findAll({
    include: Category,
    order: [['id', 'ASC']],
  });
  allArticles.forEach((a) => print(printArticle(a)));
  print(`Всего статей: ${allArticles.length}`);

  print('\n=== 2. Статья по id (findByPk) ===');
  const article = await Article.findByPk(1, { include: Category });
  if (article) {
    print(printArticle(article));
    print(`Содержание: ${article.content}`);
  } else {
    print('Статья с id=1 не найдена');
  }

  print('\n=== 3. Статьи категории «Спорт» (where + include) ===');
  const sportArticles = await Article.findAll({
    include: {
      model: Category,
      where: { name: 'Спорт' },
    },
  });
  sportArticles.forEach((a) => print(printArticle(a)));

  print('\n=== 4. Создание новой статьи (create) ===');
  const sport = await Category.findOne({ where: { name: 'Спорт' } });
  const created = await Article.create({
    title: 'Открытие нового стадиона отложено на месяц',
    content: 'Причина — дополнительные работы на трибунах.',
    categoryId: sport.id,
  });
  print(`Создана статья: #${created.id} ${created.title} (categoryId=${created.categoryId})`);

  print('\n=== 5. Все категории (findAll) ===');
  const categories = await Category.findAll({ order: [['id', 'ASC']] });
  categories.forEach((c) => print(`#${c.id} ${c.name}`));
  return { allArticles, article, sportArticles, created, categories };
}

module.exports = runQueries;

if (require.main === module) {
  const store = require('./models');
  runQueries(store)
    .catch((err) => {
      console.error('Ошибка запросов:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await store.sequelize.close();
    });
}
