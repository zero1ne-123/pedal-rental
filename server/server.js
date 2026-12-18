require('dotenv').config();
const express = require('express');
const path = require('path');
const bikes = require('./bikes');
const { readRentals, writeRentals } = require('./storage');
const { validateRentalInput, calculateTotalPrice } = require('./rules');

const server = express();
const PORT = process.env.PORT || 3000;

server.use(express.json());

server.use((request, response, next) => {
  console.log(`${request.method} ${request.url}`);
  next();
});

server.get('/', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.get('/bikes', (request, response) => {
  const { type } = request.query;
  if (type) {
    return response.status(200).json(bikes.filter((bike) => bike.type === type));
  }
  return response.status(200).json(bikes);
});

server.get('/bikes/:id', (request, response) => {
  const bikeId = Number(request.params.id);
  const bike = bikes.find((item) => item.id === bikeId);
  if (!bike) {
    return response.status(404).json({ message: 'Велосипед не найден' });
  }
  return response.status(200).json(bike);
});

server.get('/rentals', (request, response) => {
  return response.status(200).json(readRentals());
});

server.post('/rentals', (request, response) => {
  const rentals = readRentals();
  const validationError = validateRentalInput(request.body, bikes, rentals);
  if (validationError) {
    return response.status(validationError.status).json({ message: validationError.message });
  }

  const { customerName, bikeId, hourCount, isWeekend = false, needsHelmet = false } = request.body;
  const bike = bikes.find((item) => item.id === bikeId);
  const nextId = rentals.length > 0 ? Math.max(...rentals.map((r) => r.id)) + 1 : 1;
  const totalPrice = calculateTotalPrice(bike.pricePerHour, hourCount, isWeekend, needsHelmet);

  const newRental = {
    id: nextId,
    customerName: customerName.trim(),
    bikeId: bike.id,
    bikeName: bike.name,
    hourCount,
    isWeekend: Boolean(isWeekend),
    needsHelmet: Boolean(needsHelmet),
    totalPrice
  };

  rentals.push(newRental);
  writeRentals(rentals);

  return response.status(201).json(newRental);
});

server.use((request, response) => {
  response.status(404).json({ message: 'Маршрут не найден' });
});

server.use((err, request, response, next) => {
  console.error('Ошибка сервера:', err);
  response.status(500).json({ message: 'Ошибка сервера' });
});

server.listen(PORT, () => {
  console.log(`Express-сервер запущен: http://localhost:${PORT}`);
});
