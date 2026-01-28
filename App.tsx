
import React, { useState, useCallback, useMemo } from 'react';
import type { Transaction } from './types';
import { extractTransactionsFromFile } from './services/service';
import { fileToBase64 } from './utils/fileUtils';
import FileUpload from './components/FileUpload';
import TransactionTable from './components/TransactionTable';
import { ReceiptIcon, IncomeIcon, ExpenseIcon } from './components/icons/Icons';

interface Summary {
  totalTransactions: number;
  totalIncome: number;
  totalExpense: number;
}

const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [csvData, setCsvData] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary>({ totalTransactions: 0, totalIncome: 0, totalExpense: 0 });
  
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  };

  const convertToCSV = (data: Transaction[]): string => {
    if (data.length === 0) return '';
    // Use tab-separated values (.tsv) for better compatibility with direct pasting into spreadsheet software like Google Sheets.
    const headers = ['Date', 'Description', 'Amount', 'Category'];
    const rows = data.map(tx => {
      // Sanitize fields to remove characters that would break the structure (tabs, newlines).
      const date = String(tx.date).replace(/[\t\n\r]/g, ' ');
      const description = String(tx.description).replace(/[\t\n\r]/g, ' ');
      const amount = tx.amount.toFixed(2);
      const category = String(tx.category).replace(/[\t\n\r]/g, ' ');
      return [date, description, amount, category].join('\t');
    });
    return [headers.join('\t'), ...rows].join('\n');
  };

  const handleProcessStatement = useCallback(async () => {
    if (!files.length) {
      setError('Please select one or more files first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTransactions([]);
    setCsvData('');
    setSummary({ totalTransactions: 0, totalIncome: 0, totalExpense: 0 });

    try {
      const transactionPromises = files.map(file => 
        fileToBase64(file).then(base64Data => 
          extractTransactionsFromFile(base64Data, file.type)
        )
      );
      
      const transactionArrays = await Promise.all(transactionPromises);
      const allTransactions = transactionArrays.flat();
      
      if (allTransactions.length === 0) {
        setError("No transactions could be extracted from the provided documents. They might be empty or in an unsupported format.");
      } else {
        // Sort transactions by date
        allTransactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        setTransactions(allTransactions);
        const csv = convertToCSV(allTransactions);
        setCsvData(csv);

        const income = allTransactions.filter(tx => tx.amount > 0).reduce((acc, tx) => acc + tx.amount, 0);
        const expense = allTransactions.filter(tx => tx.amount < 0).reduce((acc, tx) => acc + tx.amount, 0);
        setSummary({
            totalTransactions: allTransactions.length,
            totalIncome: income,
            totalExpense: expense
        });
      }

    } catch (err) {
      console.error(err);
      setError('An error occurred while processing the statements. Please check the files and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [files]);

  const handleFileSelect = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
    setError(null);
    setTransactions([]);
    setCsvData('');
    setSummary({ totalTransactions: 0, totalIncome: 0, totalExpense: 0 });
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
            Ledgerlens
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Instantly extract and categorize transactions from your bank statements with AI.
          </p>
        </header>

        <main className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sm:p-8 space-y-8">
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Upload Statements</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Choose one or more PDF or image files of your bank statements.
              </p>
              <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
            </div>
            
            <div className="pt-2">
              <button
                onClick={handleProcessStatement}
                disabled={!files.length || isLoading}
                className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed dark:focus:ring-offset-gray-800 transition-all duration-300"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Extract'
                )}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 px-4 py-3 rounded-md" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="space-y-8 pt-4">
             <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Transaction Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                   <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg flex flex-col justify-between">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="p-1.5 bg-gray-200 dark:bg-gray-600 rounded-full">
                            <ReceiptIcon className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                        </div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Transactions</p>
                      </div>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-white text-left">{summary.totalTransactions}</p>
                   </div>
                   <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg flex flex-col justify-between">
                       <div className="flex items-center space-x-2 mb-2">
                        <div className="p-1.5 bg-green-100 dark:bg-green-900/50 rounded-full">
                            <IncomeIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                        </div>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Income</p>
                      </div>
                      <p className="text-2xl font-semibold text-green-600 dark:text-green-400 text-left">{formatCurrency(summary.totalIncome)}</p>
                   </div>
                   <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg flex flex-col justify-between">
                       <div className="flex items-center space-x-2 mb-2">
                          <div className="p-1.5 bg-red-100 dark:bg-red-900/50 rounded-full">
                            <ExpenseIcon className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Expense</p>
                       </div>
                      <p className="text-2xl font-semibold text-red-600 dark:text-red-400 text-left">{formatCurrency(summary.totalExpense)}</p>
                   </div>
                </div>
             </div>
             
             {(isLoading || transactions.length > 0) && (
                <div className="!mt-10">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Extracted Transactions</h2>
                    <div className="mt-4">
                        <TransactionTable transactions={transactions} csvData={csvData} isLoading={isLoading} />
                    </div>
                </div>
            )}
          </div>

        </main>
        
        <footer className="text-center mt-8 text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by Google AI. Use for personal and informational purposes only.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
