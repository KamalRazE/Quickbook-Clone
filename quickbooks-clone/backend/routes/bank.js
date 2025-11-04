// backend/routes/bank.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const BankTransaction = require('../models/BankTransaction');
const PendingTransaction = require('../models/PendingTransaction');
const { PythonShell } = require('python-shell');

const upload = multer({ dest: 'uploads/' });
const UTILS_PATH = path.join(__dirname, '..', 'utils');

router.post('/import', auth, upload.single('file'), async (req, res) => {
  console.log('Bank import started – user:', req.user.userId);

  if (!req.file) {
    return res.status(400).json({ msg: 'No file uploaded' });
  }

  const filePath = req.file.path;
  const userId = req.user.userId;

  // Helper: respond + cleanup
  const respondAndCleanup = (status, data) => {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(status).json(data);
  };

  try {
    // ────── 1. Read and parse CSV manually (line-by-line) ──────
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const rawLines = fileContent.split('\n').map(line => line.trim()).filter(Boolean);
    console.log(`Read ${rawLines.length} lines from CSV`);

    if (rawLines.length === 0) {
      return respondAndCleanup(400, { msg: 'Empty CSV file' });
    }

    const rows = [];
    let isHeader = true;

    for (const line of rawLines) {
      if (isHeader) {
        isHeader = false;
        console.log('Skipping header row:', line);
        continue;
      }

      const cleaned = line.replace(/"/g, '').trim();
      if (!cleaned) continue;

      const parts = cleaned.split(',').map(p => p.trim());
      if (parts.length < 3) {
        console.log('Skipping malformed line (less than 3 parts):', line);
        continue;
      }

      const dateStr = parts[0];
      const amountStr = parts[parts.length - 1];
      const descriptionParts = parts.slice(1, parts.length - 1);
      const description = descriptionParts.join(', ').trim();

      const amount = parseFloat(amountStr.replace(/[^0-9.-]+/g, '')) || 0;
      const date = new Date(dateStr);

      if (
        isNaN(amount) ||
        isNaN(date.getTime()) ||
        !description ||
        description.length === 0
      ) {
        console.log('Skipping invalid row:', { dateStr, description, amountStr });
        continue;
      }

      console.log(`Parsed: ${dateStr} | ${description} | ${amount}`);

      rows.push({
        userId,
        date,
        description,
        amount: Math.abs(amount),
        type: amount < 0 ? 'debit' : 'credit',
      });
    }

    // ────── 2. Filter valid debit transactions ──────
    const txs = rows.filter(t => t.type === 'debit' && t.amount > 0);
    console.log(`Filtered → ${txs.length} valid debit transactions`);

    if (txs.length === 0) {
      return respondAndCleanup(200, { imported: 0 });
    }

    // ────── 3. Save to BankTransaction ──────
    const savedTxs = await BankTransaction.insertMany(txs);
    console.log(`Saved ${savedTxs.length} BankTransaction documents`);

    // ────── 4. Predict categories via ML (NEW BLOCK) ──────
    const descriptions = txs.map(t => t.description);
    console.log('Running ML classifier for category prediction...');
    const pyOptions = {
      mode: 'text',
      pythonPath: 'python', // or full path: 'C:\\Python311\\python.exe'
      scriptPath: path.join(__dirname, '..', 'utils'),
      args: [JSON.stringify({ action: 'predict', descriptions })],
    };

    PythonShell.run('ml_classifier.py', pyOptions, async (err, result) => {
      // Always cleanup file
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

      let suggestions = new Array(txs.length).fill('Operating');

      if (!err && result && result[0]) {
        try {
          const parsed = JSON.parse(result[0]);
          suggestions = parsed.categories || suggestions;
        } catch (e) {
          console.error('ML JSON parse error:', e);
        }
      } else if (err) {
        console.warn('ML failed, using fallback rules:', err.message);
      }

      console.log('ML suggestions:', suggestions);

      // ────── 5. Save to PendingTransaction ──────
      const pendingPromises = savedTxs.map(async (tx, i) => {
        await PendingTransaction.create({
          userId,
          date: tx.date,
          description: tx.description,
          amount: tx.amount,
          mlSuggestion: suggestions[i],
          mlConfidence: 0.85,
          bankTxId: tx._id,
        });
      });

      await Promise.all(pendingPromises);
      console.log(`Created ${savedTxs.length} pending transactions`);

      res.json({ imported: savedTxs.length, pending: true });
    });

  } catch (e) {
    console.error('Import processing error:', e);
    respondAndCleanup(500, { msg: 'Server error during import' });
  }
});

module.exports = router;