'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/lib/user';

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') || '/profile';
  const { user, loading, login, register, logout } = useUser();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [role, setRole] = useState<'student' | 'parent'>('student');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErr(null);
    setBusy(true);
    const r = mode === 'login' ? await login(username.trim(), password) : await register(username.trim(), password, nickname.trim(), role);
    setBusy(false);
    if (!r.ok) {
      setErr(r.message || '操作失败，请稍后再试');
      return;
    }
    router.replace(next);
  };

  if (loading) {
    return <div className="max-w-md mx-auto px-4 py-16 text-center text-gray-500">加载中…</div>;
  }

  if (user) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-primary-600 text-white text-2xl font-bold flex items-center justify-center">
            {user.nickname.slice(0, 1)}
          </div>
          <h1 className="mt-3 text-lg font-bold text-gray-900">{user.nickname}</h1>
          <p className="text-sm text-gray-500 mt-1">已登录（@{user.username}）</p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/profile"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700"
            >
              查看我的学习进度
            </Link>
            <Link
              href="/subjects"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg bg-primary-50 text-primary-700 font-medium hover:bg-primary-100"
            >
              去做综合学科练习
            </Link>
            <button
              type="button"
              onClick={async () => {
                await logout();
              }}
              className="min-h-[44px] rounded-lg text-sm text-gray-500 hover:text-red-600"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 sm:py-10">
      <div className="text-center mb-5">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">MathLab 账号</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          登录后，学习进度、收藏和错题会存到账号里，手机、平板、电脑自动同步。
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-2 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErr(null);
            }}
            aria-pressed={mode === 'login'}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
              mode === 'login' ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            登录
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErr(null);
            }}
            aria-pressed={mode === 'register'}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
              mode === 'register' ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            注册新账号
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="login-username" className="block text-sm font-medium text-gray-700 mb-1.5">
              用户名
            </label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="3-20 位字母、数字或下划线"
              required
              className="w-full min-h-[48px] rounded-lg border border-gray-200 px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>

          {mode === 'register' && (
            <div>
              <div className="block text-sm font-medium text-gray-700 mb-1.5">注册身份</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  aria-pressed={role === 'student'}
                  className={`min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${
                    role === 'student' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  学生（做题学习）
                </button>
                <button
                  type="button"
                  onClick={() => setRole('parent')}
                  aria-pressed={role === 'parent'}
                  className={`min-h-[44px] rounded-lg border text-sm font-medium transition-colors ${
                    role === 'parent' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  家长（看孩子数据）
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                {role === 'parent'
                  ? '注册后自动开通「家长看板」，用孩子给的 6 位绑定码绑定孩子。'
                  : '学生账号无法打开家长看板；可在「我的」页生成绑定码让家长绑定你。'}
              </p>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="login-nickname" className="block text-sm font-medium text-gray-700 mb-1.5">
                昵称（选填）
              </label>
              <input
                id="login-nickname"
                name="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="比如：小宇 / 妈妈"
                maxLength={16}
                className="w-full min-h-[48px] rounded-lg border border-gray-200 px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>
          )}

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1.5">
              密码
            </label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? '至少 6 位' : '输入密码'}
              required
              minLength={6}
              className="w-full min-h-[48px] rounded-lg border border-gray-200 px-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>

          {err && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5" role="alert">
              {err}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[48px] rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors disabled:opacity-60"
          >
            {busy ? '请稍候…' : mode === 'login' ? '登录' : '注册并登录'}
          </button>
        </form>

        <p className="text-xs text-gray-400 mt-4 leading-relaxed">
          {mode === 'register'
            ? '用户名只能包含字母、数字和下划线（3-20 位）。密码只保存加盐哈希，我们看不到你的密码。'
            : '忘了密码暂时无法自助找回，请找家长在服务器上重置。'}
        </p>
      </div>

      <div className="text-center mt-4">
        <Link href="/" className="text-sm text-primary-600 hover:underline">
          ← 先不登录，回首页
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto px-4 py-16 text-center text-gray-500">加载中…</div>}>
      <LoginInner />
    </Suspense>
  );
}
