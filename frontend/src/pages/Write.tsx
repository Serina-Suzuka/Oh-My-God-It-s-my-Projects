import { useState, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import request from '../utils/request';
import type { ApiResponse, Article, Category } from '../types';

export default function Write() {
  const navigate = useNavigate();
  const { id: editId } = useParams<{ id?: string }>();
  const isEdit = !!editId;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [cover, setCover] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    request
      .get<unknown, ApiResponse<Category[]>>('/categories')
      .then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!editId) return;
    setLoadingArticle(true);
    request
      .get<unknown, ApiResponse<Article>>(`/posts/${editId}`)
      .then((res) => {
        const a = res.data;
        setTitle(a.title);
        setContent(a.content);
        setCover(a.cover ?? '');
        setCategoryId(a.category_id != null ? String(a.category_id) : '');
        setTags(Array.isArray(a.tags) ? a.tags : []);
      })
      .catch(() => setError('加载文章失败'))
      .finally(() => setLoadingArticle(false));
  }, [editId]);

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    const val = tagInput.trim().replace(/,/g, '');
    if (val && !tags.includes(val)) {
      setTags((prev) => [...prev, val]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('请输入标题');
      return;
    }
    if (!content.trim()) {
      setError('请输入文章内容');
      return;
    }

    setError('');
    setSubmitting(true);

    const payload = {
      title: title.trim(),
      content,
      cover: cover.trim() || undefined,
      category: categoryId ? Number(categoryId) : undefined,
      tags,
    };

    try {
      if (isEdit) {
        await request.put<unknown, ApiResponse<Article>>(`/posts/${editId}`, payload);
        navigate(`/post/${editId}`);
      } else {
        const res = await request.post<unknown, ApiResponse<Article>>('/posts', payload);
        navigate(`/post/${res.data.id}`);
      }
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? (isEdit ? '更新失败' : '发布失败');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingArticle) return <p className="loading-text">加载文章中...</p>;

  return (
    <div className="page-write">
      {/* ---- 顶栏：标题 + 操作 ---- */}
      <div className="write-topbar">
        <h1>{isEdit ? '编辑文章' : '写文章'}</h1>
        <button
          className="write-submit-btn"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (isEdit ? '保存中...' : '发布中...') : isEdit ? '保存修改' : '发布文章'}
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}

      {/* ---- 元信息区 ---- */}
      <div className="write-meta">
        <input
          className="write-title"
          type="text"
          placeholder="输入文章标题..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="write-meta-row">
          {/* 分类下拉 */}
          <select
            className="write-select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">选择分类</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* 标签输入 */}
          <div className="write-tags-input">
            {tags.map((t) => (
              <span key={t} className="write-tag-chip">
                {t}
                <button type="button" onClick={() => removeTag(t)}>
                  &times;
                </button>
              </span>
            ))}
            <input
              type="text"
              placeholder="输入标签后按回车..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
            />
          </div>
        </div>

        {/* 封面 URL */}
        <div className="write-cover-row">
          <input
            type="text"
            placeholder="封面图 URL（可选）"
            value={cover}
            onChange={(e) => setCover(e.target.value)}
          />
          {cover && (
            <div className="write-cover-preview">
              <img
                src={cover}
                alt="封面预览"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
                onLoad={(e) => {
                  (e.target as HTMLImageElement).style.display = 'block';
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* ---- 编辑器：左右分屏 ---- */}
      <div className="write-editor">
        <div className="write-editor-pane">
          <div className="pane-header">
            <span className="pane-label">Markdown</span>
          </div>
          <textarea
            className="write-textarea"
            placeholder="使用 Markdown 书写正文..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>
        <div className="write-preview-pane">
          <div className="pane-header">
            <span className="pane-label">预览</span>
          </div>
          <div className="write-preview markdown-body">
            {content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            ) : (
              <p className="preview-placeholder">预览区域，输入内容后实时显示...</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
