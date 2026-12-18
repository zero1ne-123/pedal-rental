require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const bikes = require('./bikes');

const PORT = process.env.PORT || 3000;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

const server = http.createServer((request, response) => {
  const { method, url } = request;

  if (url === '/' && method === 'GET') {
    const htmlPath = path.join(__dirname, 'public', 'index.html');
    fs.readFile(htmlPath, 'utf-8', (err, content) => {
      if (err) {
        sendJson(response, 500, { message: 'Ошибка чтения главной страницы' });
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(content);
    });
    return;
  }

  if (url === '/bikes') {
    if (method === 'GET') {
      sendJson(response, 200, bikes);
    } else {
      sendJson(response, 405, { message: 'Метод не поддерживается' });
    }
    return;
  }

  sendJson(response, 404, { message: 'Маршрут не найден' });
});

server.listen(PORT, () => {
  console.log(`HTTP-сервер запущен: http://localhost:${PORT}`);
});
