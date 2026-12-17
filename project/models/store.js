const { Sequelize } = require('sequelize');

module.exports = function createStore(storage) {
  const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage,
    logging: false,
  });

  const Category = require('./Category')(sequelize);
  const Article = require('./Article')(sequelize);

  Category.hasMany(Article, { foreignKey: 'categoryId' });
  Article.belongsTo(Category, { foreignKey: 'categoryId' });

  async function syncModels(options = {}) {
    await sequelize.sync(options);
  }
  return { sequelize, Category, Article, syncModels };
};
