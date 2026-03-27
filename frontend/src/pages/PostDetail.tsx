import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import request from '../utils/request';
import { useAuth } from '../contexts/AuthContext';
import type { ApiResponse, Article } from '../types';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const isOwner = !!(user && article && user.id === article.author_id);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    request
      .get<unknown, ApiResponse<Article>>(`/posts/${id}`)
      .then((res) => setArticle(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('确定要删除这篇文章吗？此操作不可撤销。')) return;
    setDeleting(true);
    try {
      await request.delete(`/posts/${id}`);
      navigate('/', { replace: true });
    } catch {
      alert('删除失败，请重试');
      setDeleting(false);
    }
  };

  if (loading) return <p className="loading-text">加载中...</p>;
  if (!article) return <p className="empty-text">文章不存在</p>;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <article className="page-post-detail">
      {/* ---- 标题 ---- */}
      <h1>{article.title}</h1>

      {/* ---- 作者信息栏 ---- */}
      <div className="detail-header">
        <div className="detail-author">
          <img
            className="detail-avatar"
            src={
              article.author_avatar ??
              `https://ui-avatars.com/api/?name=${article.author_name}&size=40&background=random`
            }
            alt={article.author_name}
          />
          <div className="detail-author-text">
            <span className="detail-author-name">{article.author_name}</span>
            <span className="detail-date">
              发布于 {formatDate(article.created_at)}
              {article.updated_at !== article.created_at &&
                ` · 编辑于 ${formatDate(article.updated_at)}`}
            </span>
          </div>
        </div>
        <div className="detail-stats">
          <span className="detail-views">{article.views} 次阅读</span>
        </div>
      </div>

      {/* ---- 分类 & 标签 ---- */}
      <div className="detail-tags">
        {article.category_name && <span className="tag">{article.category_name}</span>}
        {article.tags?.map((t) => (
          <span key={t} className="tag tag-plain">
            {t}
          </span>
        ))}
      </div>

      {/* ---- 作者操作栏 ---- */}
      {isOwner && (
        <div className="detail-actions">
          <Link to={`/edit/${article.id}`} className="btn btn-edit">
            编辑文章
          </Link>
          <button className="btn btn-delete" onClick={handleDelete} disabled={deleting}>
            {deleting ? '删除中...' : '删除文章'}
          </button>
        </div>
      )}

      {/* ---- 封面 ---- */}
      {article.cover && <img className="detail-cover" src={article.cover} alt={article.title} />}

      {/* ---- Markdown 正文 ---- */}
      <div className="markdown-body">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>

      {/* ---- 底部导航 ---- */}
      <div className="detail-bottom">
        <Link to="/" className="back-link">
          ← 返回首页
        </Link>
      </div>
    </article>
  );
}
