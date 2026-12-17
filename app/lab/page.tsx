"use client";

import { useState } from 'react';
import gsap from 'gsap';

export default function LabPage() {
  const [number1, setNumber1] = useState(20);
  const [number2, setNumber2] = useState(15);
  const [operation, setOperation] = useState<'add' | 'subtract' | 'multiply'>('add');
  const [showAnimation, setShowAnimation] = useState(false);
  const [result, setResult] = useState(0);

  const calculateResult = () => {
    switch (operation) {
      case 'add':
        return number1 + number2;
      case 'subtract':
        return number1 - number2;
      case 'multiply':
        return number1 * number2;
      default:
        return 0;
    }
  };

  const handleAnimate = () => {
    setShowAnimation(true);
    const newResult = calculateResult();
    
    gsap.to('.result-value', {
      scale: 1.5,
      color: '#0ea5e9',
      duration: 0.3,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        setResult(newResult);
        setShowAnimation(false);
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-in">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-800 mb-2">数学实验室</h1>
        <p className="text-surface-600">自由探索数学运算，观察数值变化带来的影响</p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">数值控制</h2>
          
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-600">数值 A</label>
                <span className="font-mono text-primary-600 font-bold">{number1}</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={number1}
                onChange={(e) => setNumber1(Number(e.target.value))}
                className="w-full"
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-600">数值 B</label>
                <span className="font-mono text-accent-600 font-bold">{number2}</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={number2}
                onChange={(e) => setNumber2(Number(e.target.value))}
                className="w-full"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-600 mb-3 block">运算类型</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setOperation('add')}
                  className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                    operation === 'add'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  + 加法
                </button>
                <button
                  onClick={() => setOperation('subtract')}
                  className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                    operation === 'subtract'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  - 减法
                </button>
                <button
                  onClick={() => setOperation('multiply')}
                  className={`flex-1 py-2 rounded-lg font-medium transition-all ${
                    operation === 'multiply'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  × 乘法
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-5">可视化结果</h2>
          
          <div className="space-y-5">
            <div className="flex items-center justify-center gap-4 py-8">
              <div className="text-center">
                <div
                  className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center text-white text-xl font-bold mb-2"
                  style={{
                    transform: showAnimation ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.3s ease',
                  }}
                >
                  {number1}
                </div>
                <span className="text-sm text-gray-500">A</span>
              </div>
              
              <div className="text-2xl font-bold text-gray-400">
                {operation === 'add' ? '+' : operation === 'subtract' ? '-' : '×'}
              </div>
              
              <div className="text-center">
                <div
                  className="w-16 h-16 bg-accent-600 rounded-lg flex items-center justify-center text-white text-xl font-bold mb-2"
                  style={{
                    transform: showAnimation ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.3s ease',
                  }}
                >
                  {number2}
                </div>
                <span className="text-sm text-gray-500">B</span>
              </div>
              
              <div className="text-2xl font-bold text-gray-400">=</div>
              
              <div className="text-center">
                <div className="w-20 h-20 bg-green-600 rounded-lg flex items-center justify-center text-white text-2xl font-bold mb-2 result-value">
                  {result}
                </div>
                <span className="text-sm text-gray-500">结果</span>
              </div>
            </div>
            
            <button
              onClick={handleAnimate}
              disabled={showAnimation}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              执行运算
            </button>
          </div>
        </div>
      </div>
      
      <div className="mt-6 bg-gray-50 rounded-lg p-5">
        <h3 className="text-base font-semibold text-gray-900 mb-3">运算表达式</h3>
        <div className="font-mono text-lg text-gray-700">
          {number1} {operation === 'add' ? '+' : operation === 'subtract' ? '-' : '×'} {number2} = <span className="text-green-600 font-bold">{calculateResult()}</span>
        </div>
      </div>
    </div>
  );
}
