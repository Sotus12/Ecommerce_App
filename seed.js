const http = require('http');

const products = [
  { name: "Premium Headphones", description: "Noise cancelling over-ear headphones", price: 199.99, stock: 50, imageUrl: "https://via.placeholder.com/200x200?text=Headphones" },
  { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with cherry mx switches", price: 129.99, stock: 30, imageUrl: "https://via.placeholder.com/200x200?text=Keyboard" }
];

products.forEach(p => {
  const data = JSON.stringify(p);
  const options = {
    hostname: 'localhost',
    port: 80,
    path: '/api/products/',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    res.on('data', (d) => process.stdout.write(d));
  });

  req.on('error', (error) => console.error(error));
  req.write(data);
  req.end();
});
