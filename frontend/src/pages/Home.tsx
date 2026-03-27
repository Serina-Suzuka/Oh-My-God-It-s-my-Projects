import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import request from '../utils/request';
import type { ApiResponse, Article, ArticleListResponse, Category } from '../types';

const PAGE_SIZE = 10;
const DEFAULT_COVER = 'https://placehold.co/300x180/e8edf3/5a7aa5?text=No+Cover';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');

  const page = Math.max(Number(searchParams.get('page')) || 1, 1);
  const keyword = searchParams.get('keyword') ?? '';
  const activeCategory = searchParams.get('category') ?? '';

  useEffect(() => {
    request
      .get<unknown, ApiResponse<Category[]>>('/categories')
      .then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setSearchInput(keyword);
  }, [keyword]);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page, pageSize: PAGE_SIZE };
    if (keyword) params.keyword = keyword;
    if (activeCategory) params.category = activeCategory;

    request
      .get<unknown, ApiResponse<ArticleListResponse>>('/posts', { params })
      .then((res) => {
        setArticles(res.data.list);
        setTotal(res.data.pagination.total);
      })
      .finally(() => setLoading(false));
  }, [page, keyword, activeCategory]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const updateParams = useCallback(
    (patch: Record<string, string>) => {
      const next: Record<string, string> = {};
      if (patch.keyword ?? keyword) next.keyword = patch.keyword ?? keyword;
      if (patch.category ?? activeCategory) next.category = patch.category ?? activeCategory;
      next.page = patch.page ?? '1';
      // clean empty values
      Object.keys(next).forEach((k) => {
        if (!next[k] || next[k] === '0') delete next[k];
      });
      setSearchParams(next);
    },
    [keyword, activeCategory, setSearchParams]
  );

  const handleSearch = () => {
    updateParams({ keyword: searchInput.trim(), page: '1' });
  };

  const handleCategoryClick = (catId: string) => {
    updateParams({ category: catId === activeCategory ? '' : catId, page: '1' });
  };

  const goToPage = (p: number) => {
    updateParams({ page: String(p) });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="page-home">
      {/* ---- 搜索栏 ---- */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <input
            type="text"
            placeholder="搜索文章标题或内容..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="search-btn" onClick={handleSearch}>
            搜索
          </button>
        </div>
      </div>

      {/* ---- 分类标签 ---- */}
      {categories.length > 0 && (
        <div className="category-tabs">
          <button
            className={`cat-tab ${activeCategory === '' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('')}
          >
            全部
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`cat-tab ${activeCategory === String(c.id) ? 'active' : ''}`}
              onClick={() => handleCategoryClick(String(c.id))}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* ---- 文章列表 ---- */}
      {loading ? (
        <p className="loading-text">加载中...</p>
      ) : articles.length === 0 ? (
        <div className="empty-text">
          {keyword || activeCategory ? '没有找到匹配的文章，换个条件试试' : '暂无文章'}
        </div>
      ) : (
        <>
          <div className="result-info">
            共 <strong>{total}</strong> 篇文章
          </div>
          <ul className="article-list">
            {articles.map((a) => (
              <li key={a.id} className="article-card-row">
                <Link to={`/post/${a.id}`} className="card-link">
                  <div className="card-cover">
                    <img src={a.cover || DEFAULT_COVER} alt={a.title} />
                  </div>
                  <div className="card-body">
                    <h2 className="card-title">{a.title}</h2>
                    <div className="card-tags">
                      {a.category_name && <span className="tag">{a.category_name}</span>}
                      {a.tags?.map((t) => (
                        <span key={t} className="tag tag-plain">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="card-footer">
                      <div className="card-author">
                        <img
                          className="card-avatar"
                          src={
                            a.author_avatar ??
                            `https://ui-avatars.com/api/?name=${a.author_name}&size=28&background=random`
                          }
                          alt={a.author_name}
                        />
                        <span>{a.author_name}</span>
                      </div>
                      <span className="card-date">{formatDate(a.created_at)}</span>
                      <span className="card-views">{a.views} 阅读</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* ---- 分页 ---- */}
      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            上一页
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (p) => p === 1 || p === totalPages || (p >= page - 2 && p <= page + 2)
            )
            .reduce<(number | 'dot')[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('dot');
              acc.push(p);
              return acc;
            }, [])
            .map((item, idx) =>
              item === 'dot' ? (
                <span key={`dot-${idx}`} className="page-dot">
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  className={`page-num ${item === page ? 'active' : ''}`}
                  onClick={() => goToPage(item)}
                >
                  {item}
                </button>
              )
            )}
          <button disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
