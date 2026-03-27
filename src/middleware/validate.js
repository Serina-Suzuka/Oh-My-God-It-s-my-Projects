const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(req, res, next) {
  const { username, email, password } = req.body;
  const errors = [];

  if (!username || typeof username !== 'string') {
    errors.push('用户名不能为空');
  } else if (username.trim().length < 3 || username.trim().length > 20) {
    errors.push('用户名长度需在 3-20 个字符之间');
  }

  if (!email || typeof email !== 'string') {
    errors.push('邮箱不能为空');
  } else if (!EMAIL_RE.test(email)) {
    errors.push('邮箱格式不正确');
  }

  if (!password || typeof password !== 'string') {
    errors.push('密码不能为空');
  } else if (password.length < 6) {
    errors.push('密码长度不能少于 6 位');
  }

  if (errors.length) {
    return res.status(400).json({ code: 400, message: '参数校验失败', errors });
  }

  req.body.username = username.trim();
  req.body.email = email.trim().toLowerCase();
  next();
}

function validateLogin(req, res, next) {
  const { username, password } = req.body;
  const errors = [];

  if (!username || typeof username !== 'string' || !username.trim()) {
    errors.push('用户名不能为空');
  }

  if (!password || typeof password !== 'string' || !password.length) {
    errors.push('密码不能为空');
  }

  if (errors.length) {
    return res.status(400).json({ code: 400, message: '参数校验失败', errors });
  }

  req.body.username = username.trim();
  next();
}

function validatePost(req, res, next) {
  const { title, content } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || !title.trim()) {
    errors.push('标题不能为空');
  } else if (title.trim().length > 200) {
    errors.push('标题不能超过 200 个字符');
  }

  if (!content || typeof content !== 'string' || !content.trim()) {
    errors.push('内容不能为空');
  }

  if (req.body.tags !== undefined) {
    if (!Array.isArray(req.body.tags)) {
      errors.push('tags 必须为数组');
    }
  }

  if (errors.length) {
    return res.status(400).json({ code: 400, message: '参数校验失败', errors });
  }

  req.body.title = title.trim();
  next();
}

module.exports = { validateRegister, validateLogin, validatePost };
