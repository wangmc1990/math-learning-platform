import { topics } from '@/lib/topics';

const mockProgress = [
  { topicId: 'sum-difference', completed: 15, total: 20, lastPractice: '2024-01-15' },
  { topicId: 'multiplication', completed: 10, total: 20, lastPractice: '2024-01-14' },
  { topicId: 'distance', completed: 5, total: 20, lastPractice: '2024-01-13' },
  { topicId: 'area', completed: 8, total: 20, lastPractice: '2024-01-12' },
];

const mockHistory = [
  { id: 1, topicId: 'sum-difference', score: 85, date: '2024-01-15', time: '15:30' },
  { id: 2, topicId: 'multiplication', score: 90, date: '2024-01-14', time: '10:15' },
  { id: 3, topicId: 'sum-difference', score: 75, date: '2024-01-13', time: '14:20' },
  { id: 4, topicId: 'area', score: 80, date: '2024-01-12', time: '09:45' },
];

export default function ProfilePage() {
  const totalCompleted = mockProgress.reduce((sum, p) => sum + p.completed, 0);
  const totalQuestions = mockProgress.reduce((sum, p) => sum + p.total, 0);
  const overallProgress = Math.round((totalCompleted / totalQuestions) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="text-center mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">学习进度</h1>
        <p className="text-gray-500">查看你的学习成果和进步轨迹</p>
      </div>
      
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-4 sm:p-5 text-white mb-5">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold mb-1">{totalCompleted}</div>
            <div className="text-white/80 text-sm">已完成题目</div>
          </div>
          <div>
            <div className="text-2xl font-bold mb-1">{totalQuestions}</div>
            <div className="text-white/80 text-sm">总题数</div>
          </div>
          <div>
            <div className="text-2xl font-bold mb-1">{overallProgress}%</div>
            <div className="text-white/80 text-sm">总体进度</div>
          </div>
        </div>
        
        <div className="mt-5">
          <div className="flex justify-between text-sm text-white/80 mb-2">
            <span>总体学习进度</span>
            <span>{overallProgress}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">各母题进度</h2>
          
          <div className="space-y-4">
            {mockProgress.map((progress) => {
              const topic = topics.find((t) => t.id === progress.topicId);
              const percentage = Math.round((progress.completed / progress.total) * 100);
              
              return (
                <div key={progress.topicId} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-primary-600">{topic?.name.charAt(0)}</span>
                      <span className="font-medium text-gray-700">{topic?.name}</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {progress.completed}/{progress.total}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        percentage >= 80 ? 'bg-green-600' : percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>最近练习: {progress.lastPractice}</span>
                    <span>{percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">练习记录</h2>
          
          <div className="space-y-3">
            {mockHistory.map((record) => {
              const topic = topics.find((t) => t.id === record.topicId);
              
              return (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold text-primary-600">{topic?.name.charAt(0)}</span>
                    <div>
                      <div className="font-medium text-gray-700">{topic?.name}</div>
                      <div className="text-xs text-gray-500">{record.date} {record.time}</div>
                    </div>
                  </div>
                  <div
                    className={`px-2.5 py-1 rounded-md text-sm font-medium ${
                      record.score >= 80 ? 'bg-green-50 text-green-700' : record.score >= 60 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {record.score}分
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="mt-5 bg-white rounded-lg shadow-sm border border-gray-100 p-4 sm:p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-4">学习建议</h2>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-primary-50 rounded-lg p-4">
            <div className="text-lg font-semibold text-primary-600 mb-1">继续学习</div>
            <p className="text-sm text-gray-600">建议继续练习「和差问题」，已完成75%</p>
          </div>
          
          <div className="bg-amber-50 rounded-lg p-4">
            <div className="text-lg font-semibold text-amber-600 mb-1">薄弱环节</div>
            <p className="text-sm text-gray-600">「行程问题」需要加强练习，仅完成25%</p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-lg font-semibold text-green-600 mb-1">优秀表现</div>
            <p className="text-sm text-gray-600">「倍数问题」得分90分，继续保持！</p>
          </div>
        </div>
      </div>
    </div>
  );
}
