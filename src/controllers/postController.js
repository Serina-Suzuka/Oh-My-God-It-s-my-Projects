const Article = require('../models/articleModel');

exports.create = async (req, res, next) => {
  try {
    const { title, content, cover, category, tags } = req.body;
    const authorId = req.user.id;

    const articleId = await Article.create({
      title,
      content,
      cover: cover || null,
      categoryId: category || null,
      tags: tags || [],
      authorId,
    });

    const article = await Article.findById(articleId);

    res.status(201).json({
      code: 201,
      message: '文章创建成功',
      data: article,
    });
  } catch (error) {
    next(error);
  }
};

exports.getList = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 10, 1), 100);
    const { category, keyword } = req.query;

    const result = await Article.findAll({
      page,
      limit,
      categoryId: category || undefined,
      keyword: keyword || undefined,
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        list: result.data,
        pagination: {
          page: result.page,
          pageSize: result.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / result.limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ code: 404, message: '文章不存在' });
    }

    await Article.incrementViews(id);
    article.views += 1;

    res.json({ code: 200, message: '获取成功', data: article });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ code: 404, message: '文章不存在' });
    }
    if (article.author_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权修改他人文章' });
    }

    const { title, content, cover, category, tags } = req.body;
    const fields = {};
    if (title !== undefined) fields.title = title;
    if (content !== undefined) fields.content = content;
    if (cover !== undefined) fields.cover = cover;
    if (category !== undefined) fields.category_id = category;
    if (tags !== undefined) fields.tags = tags;

    await Article.update(id, fields);
    const updated = await Article.findById(id);

    res.json({ code: 200, message: '更新成功', data: updated });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ code: 404, message: '文章不存在' });
    }
    if (article.author_id !== userId) {
      return res.status(403).json({ code: 403, message: '无权删除他人文章' });
    }

    await Article.delete(id);

    res.json({ code: 200, message: '删除成功' });
  } catch (error) {
    next(error);
  }
};
