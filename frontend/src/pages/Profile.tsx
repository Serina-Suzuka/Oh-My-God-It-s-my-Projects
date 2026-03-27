import { useEffect, useState } from 'react';
import request from '../utils/request';
import type { ApiResponse, User } from '../types';

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request
      .get<unknown, ApiResponse<User>>('/auth/profile')
      .then((res) => setUser(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="loading-text">加载中...</p>;
  if (!user) return <p className="empty-text">无法获取用户信息</p>;

  return (
    <div className="page-profile">
      <h1>个人中心</h1>
      <div className="profile-card">
        <img
          className="avatar"
          src={user.avatar ?? `https://ui-avatars.com/api/?name=${user.username}&background=random`}
          alt={user.username}
        />
        <div className="profile-info">
          <h2>{user.username}</h2>
          <p>{user.email}</p>
          <p>注册时间：{new Date(user.created_at).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}
