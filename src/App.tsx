import { useState, useEffect } from 'react';
  import { PlusCircle } from 'lucide-react';

  interface Transaction {
    id: number;
    date: string;
    desc: string;
    amount: number;
  }

  export default function App() {
    const [initial] = useState(() => {
      try {
        const saved = JSON.parse(localStorage.getItem('budget-data') || '{}');
        return {
          allowance: typeof saved.allowance === 'number' && Number.isFinite(saved.allowance) ? saved.allowance : 0,
          transactions: Array.isArray(saved.transactions) ? saved.transactions.filter((t: Transaction) => t && typeof t.desc === 'string' && typeof t.date === 'string' && typeof t.id === 'number' && typeof t.amount === 'number' && Number.isFinite(t.amount)) : []
        };
      } catch {
        return { allowance: 0, transactions: [] as Transaction[] };
      }
    });
    const [allowance, setAllowance] = useState<number>(initial.allowance);
    const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);

    useEffect(() => {
      try { localStorage.setItem('budget-data', JSON.stringify({ allowance, transactions })); } catch (error) { console.warn('Unable to save budget data', error); }
    }, [allowance, transactions]);

    const expenses = transactions.reduce((sum, t) => sum + (t.amount <
  0 ? Math.abs(t.amount) : 0), 0);
    const income = transactions.reduce((sum, t) => sum + Math.max(0, t.amount), 0);
    const netBalance = allowance + income - expenses;

    const exportCsv = () => {
      const cell = (value: string) => '"' + (/^[=+@\-\t\r\n]/.test(value) ? "'" + value : value).replace(/"/g, '""') + '"';
      const csv = ['Date,Description,Amount', ...transactions.map(t => [cell(t.date), cell(t.desc), t.amount].join(','))].join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'spendwise-transactions.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const handleAddAllowance = () => {
      const val = prompt('Enter Monthly Allowance:');
      if (val === null || !val.trim()) return;
      const amount = Number(val);
      if (Number.isFinite(amount) && amount >= 0) setAllowance(amount);
      else alert('Enter a valid non-negative allowance.');
    };

    const handleAddTransaction = () => {
      const desc = prompt('Description:');
      const amtStr = prompt('Amount (use negative for expenses, e.g.,-500):');

      if (desc?.trim() && amtStr?.trim()) {
        const amount = Number(amtStr);
        if (Number.isFinite(amount) && amount !== 0) {
          setTransactions(previous => [...previous, {
            id: Date.now(),
            date: new Date().toLocaleDateString('sv-SE'),
            desc: desc.trim(),
            amount
          }]);
        }
      }
    };

    return (
      <div className="min-h-screen p-8 text-notion-text font-serif">
        <header className="mb-12">
          <h1 className="text-4xl text-black font-bold mb-2">SpendWise</h1>
          <p className="text-sm">{new
  Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric'
  })}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 md:gap-12">
          {/* Sidebar */}
          <aside>
            <div className="bg-white p-6 rounded-lg border
  border-notion-border shadow-sm">
              <h2 className="text-sm font-semibold mb-4
  text-black">Budget Summary</h2>
              <div className="space-y-4">
                <div className="flex
  justify-between"><span>Allowance:</span> <span 
  className="text-black">₹{allowance}</span></div>
                <div className="flex
  justify-between"><span>Expenses:</span> <span 
  className="text-expense-red">₹{expenses}</span></div>
                <div className="border-t pt-2 mt-2 flex
  justify-between font-bold"><span>Balance:</span> <span 
  className="text-black">₹{netBalance}</span></div>
              </div>
              <button
                onClick={handleAddAllowance}
                className="mt-6 w-full flex items-center
  justify-center gap-2 p-2 bg-black text-white rounded
  hover:bg-gray-800"
              >
                <PlusCircle size={16} /> Add Allowance
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main>
            <div className="bg-white p-6 rounded-lg border
  border-notion-border shadow-sm">
              <h2 className="text-sm font-semibold mb-6
  text-black">Transactions</h2>
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase border-b
  border-notion-border">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Description</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 && <tr><td colSpan={4} className="py-4">No transactions yet.</td></tr>}
                  {transactions.map(t => (
                    <tr key={t.id} className="border-b
  border-notion-border last:border-0 hover:bg-gray-50">
                      <td className="py-3">{t.date}</td>
                      <td className="py-3">{t.desc}</td>
                      <td className={`py-3 ${t.amount < 0 ?
  'text-expense-red' : 'text-allowance-green'}`}>
                        {t.amount > 0 ? '+' : ''}{t.amount}
                      </td>
                      <td><button type="button" onClick={() => { if (confirm('Delete this transaction?')) setTransactions(previous => previous.filter(item => item.id !== t.id)); }}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button type="button" className="mt-4 mr-4" disabled={!transactions.length} onClick={exportCsv}>Export CSV</button>
              <button
                onClick={handleAddTransaction}
                className="mt-4 flex items-center gap-2 text-sm
  text-notion-text hover:text-black cursor-pointer"
              >
                <PlusCircle size={16} /> Add Transaction
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }