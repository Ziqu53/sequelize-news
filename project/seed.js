async function seed({ Category, Article, syncModels }, print = console.log) {
  await syncModels({ force: true });

  const categories = await Category.bulkCreate([
    { name: 'Спорт' },
    { name: 'Технологии' },
    { name: 'Культура' },
    { name: 'Наука' },
  ]);

  const sport = categories.find((c) => c.name === 'Спорт');
  const tech = categories.find((c) => c.name === 'Технологии');
  const culture = categories.find((c) => c.name === 'Культура');
  const science = categories.find((c) => c.name === 'Наука');

  await Article.bulkCreate([
    {
      title: 'Сборная России выиграла товарищеский матч',
      content: 'Подробности матча и комментарии тренера.',
      categoryId: sport.id,
    },
    {
      title: 'Новый флагманский смартфон: обзор',
      content: 'Разбираем характеристики и сравниваем с прошлым поколением.',
      categoryId: tech.id,
    },
    {
      title: 'Открылась выставка современного искусства',
      content: 'Что стоит увидеть в первую очередь.',
      categoryId: culture.id,
    },
    {
      title: 'Учёные обнаружили новый вид глубоководных рыб',
      content: 'Экспедиция работала на глубине более 4000 метров.',
      categoryId: science.id,
    },
    {
      title: 'Итоги чемпионата города по лёгкой атлетике',
      content: 'Победители и новые рекорды соревнований.',
      categoryId: sport.id,
    },
  ]);

  print('Категории:', categories.map((c) => `${c.id} — ${c.name}`).join(', '));
  print('Статьи созданы: 5');
}

module.exports = seed;

if (require.main === module) {
  const store = require('./models');
  seed(store)
    .catch((err) => {
      console.error('Ошибка seed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await store.sequelize.close();
    });
}
