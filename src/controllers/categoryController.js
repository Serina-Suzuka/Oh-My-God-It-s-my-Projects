const Category = require('../models/categoryModel');

exports.getList = async (_req, res, next) => {
  try {
    const categories = await Category.findAll();
    res.json({ code: 200, message: '获取成功', data: categories });
  } catch (error) {
    next(error);
  }
};
