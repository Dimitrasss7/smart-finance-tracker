'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { PlusIcon, MoonIcon, SunIcon, TrashIcon } from '@heroicons/react/24/solid';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

const CATEGORIES = {
  expense: ['Еда', 'Транспорт', 'Развлечения', 'Покупки', 'Другое'],
  income: ['Зарплата', 'Фриланс', 'Инвестиции', 'Другое']
};

export default function SmartFinanceTracker() {
  const [darkMode, setDarkMode] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [newTransaction, setNewTransaction] = useState({
    title: '',
    amount: 0,
    type: 'expense' as Transaction['type'],
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const addTransaction = () => {
    if (newTransaction.title && newTransaction.amount > 0) {
      const transaction: Transaction = {
        id: `trans-${Date.now()}`,
        ...newTransaction
      };
      setTransactions([...transactions, transaction]);
      setNewTransaction({
        title: '',
        amount: 0,
        type: 'expense',
        category: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const calculateTotal = (type: Transaction['type']) => {
    return transactions
      .filter(t => t.type === type)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const pieChartData = {
    labels: CATEGORIES.expense,
    datasets: [{
      data: CATEGORIES.expense.map(cat => 
        transactions
          .filter(t => t.type === 'expense' && t.category === cat)
          .reduce((sum, t) => sum + t.amount, 0)
      ),
      backgroundColor: [
        'rgba(255, 99, 132, 0.6)',
        'rgba(54, 162, 235, 0.6)',
        'rgba(255, 206, 86, 0.6)',
        'rgba(75, 192, 192, 0.6)',
        'rgba(153, 102, 255, 0.6)'
      ]
    }]
  };

  const barChartData = {
    labels: ['Доходы', 'Расходы'],
    datasets: [{
      label: 'Финансы',
      data: [calculateTotal('income'), calculateTotal('expense')],
      backgroundColor: [
        'rgba(75, 192, 192, 0.6)',
        'rgba(255, 99, 132, 0.6)'
      ]
    }]
  };

  return (
    <div className={`min-h-screen p-4 transition-all duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
      <motion.div 
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">💰 Smart Finance</h1>
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setDarkMode(!darkMode)} 
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700"
          >
            {darkMode ? <SunIcon className="h-6 w-6 text-yellow-500" /> : <MoonIcon className="h-6 w-6 text-purple-500" />}
          </motion.button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-lg"
          >
            <h2 className="text-xl font-bold mb-4">Добавить транзакцию</h2>
            <div className="grid gap-4">
              <input 
                type="text"
                placeholder="Название"
                value={newTransaction.title}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, title: e.target.value }))}
                className="w-full p-3 bg-white dark:bg-gray-700 rounded-xl"
              />
              <input 
                type="number"
                placeholder="Сумма"
                value={newTransaction.amount}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, amount: Number(e.target.value) }))}
                className="w-full p-3 bg-white dark:bg-gray-700 rounded-xl"
              />
              <select 
                value={newTransaction.type}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, type: e.target.value as Transaction['type'] }))}
                className="w-full p-3 bg-white dark:bg-gray-700 rounded-xl"
              >
                <option value="expense">Расход</option>
                <option value="income">Доход</option>
              </select>
              <select 
                value={newTransaction.category}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, category: e.target.value }))}
                className="w-full p-3 bg-white dark:bg-gray-700 rounded-xl"
              >
                <option value="">Выберите категорию</option>
                {CATEGORIES[newTransaction.type].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input 
                type="date"
                value={newTransaction.date}
                onChange={(e) => setNewTransaction(prev => ({ ...prev, date: e.target.value }))}
                className="w-full p-3 bg-white dark:bg-gray-700 rounded-xl"
              />
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={addTransaction}
                className="w-full p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl flex items-center justify-center"
              >
                <PlusIcon className="h-6 w-6 mr-2" /> Добавить
              </motion.button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold mb-4">Расходы по категориям</h2>
              <Pie data={pieChartData} />
            </div>
            <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold mb-4">Общий баланс</h2>
              <Bar data={barChartData} />
            </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 bg-gray-100 dark:bg-gray-800 p-6 rounded-2xl shadow-lg"
        >
          <h2 className="text-xl font-bold mb-4">История транзакций</h2>
          <AnimatePresence>
            {transactions.map(transaction => (
              <motion.div 
                key={transaction.id}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 50 }}
                className={`
                  flex justify-between items-center p-4 mb-2 rounded-xl
                  ${transaction.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                `}
              >
                <div>
                  <h3 className="font-bold">{transaction.title}</h3>
                  <p className="text-sm">{transaction.category} | {transaction.date}</p>
                </div>
                <div className="flex items-center">
                  <span className="font-bold mr-4">
                    {transaction.type === 'income' ? '+' : '-'} {transaction.amount} ₽
                  </span>
                  <motion.button 
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.8 }}
                    onClick={() => deleteTransaction(transaction.id)}
                  >
                    <TrashIcon className="h-5 w-5 text-red-500" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}