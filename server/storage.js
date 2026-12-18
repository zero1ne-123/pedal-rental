const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'rentals.json');

function readRentals() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
    return [];
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw || '[]');
}

function writeRentals(rentals) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(rentals, null, 2), 'utf-8');
}

module.exports = { readRentals, writeRentals };
