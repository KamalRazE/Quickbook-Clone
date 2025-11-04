// frontend/src/pages/BankImport.jsx
import { useState } from 'react';
import { bank } from '../services/api';

export default function BankImport() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await bank.import(formData);
      setMessage(
        `Imported ${res.data.imported} transactions — ready for review in "Pending"`
      );
      setFile(null); // Reset file input
    } catch (err) {
      const errMsg = err.response?.data?.msg || err.message;
      setMessage(`Upload failed: ${errMsg}`);
      console.error('Bank import error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Import Bank CSV</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Accessible File Input */}
        <div>
          <label
            htmlFor="csv-upload"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Bank Statement (CSV)
          </label>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            required
            aria-label="Upload bank statement CSV"
            className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            onChange={(e) => setFile(e.target.files[0])}
          />
          {file && (
            <p className="mt-1 text-xs text-gray-500">Selected: {file.name}</p>
          )}
        </div>  

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!file || loading}
          className={`w-full py-2.5 rounded-md text-white font-medium transition-all duration-200 ${
            loading || !file
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Uploading...
            </span>
          ) : (
            'Upload & Review'
          )}
        </button>
      </form>

      {/* Feedback Message */}
      {message && (
        <div
          className={`mt-4 p-3 rounded-md text-sm font-medium transition-all ${
            message.includes('failed')
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}