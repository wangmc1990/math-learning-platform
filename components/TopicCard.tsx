import Link from 'next/link';
import { Topic } from '@/lib/topics';

interface TopicCardProps {
  topic: Topic;
}

export function TopicCard({ topic }: TopicCardProps) {
  return (
    <Link
      href={`/topic/${topic.id}`}
      className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 p-5 border border-gray-100 hover:border-primary-200"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-lg font-semibold text-primary-600 group-hover:bg-primary-100 transition-colors">
          {topic.name.charAt(0)}
        </div>
        <div className="flex-1">
          <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
            {topic.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {topic.description}
          </p>
        </div>
        <div className="w-8 h-8 rounded-md bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-400">
            {topic.model.variables.length} 个变量
          </div>
          <div className="flex items-center gap-1.5">
            {topic.grade.map((g) => (
              <span
                key={g}
                className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-medium rounded-md"
              >
                {g}年级
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
