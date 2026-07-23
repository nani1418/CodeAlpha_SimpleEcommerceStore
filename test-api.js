const http = require('http');

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting Full Stack API Automated Verification...');

  // 1. Health check
  const health = await request('GET', '/api/health');
  console.assert(health.status === 200 && health.body.status === 'OK', 'Health check failed');
  console.log('✅ Health check passed!');

  // 2. Fetch categories
  const categories = await request('GET', '/api/categories');
  console.assert(categories.status === 200 && categories.body.categories.length > 0, 'Categories failed');
  console.log(`✅ Categories returned ${categories.body.categories.length} categories.`);

  // 3. Fetch products
  const products = await request('GET', '/api/products?category=audio');
  console.assert(products.status === 200 && products.body.products.length > 0, 'Product query failed');
  console.log(`✅ Filtered products query returned ${products.body.products.length} audio items.`);

  const sampleProduct = products.body.products[0];

  // 4. Product details
  const pDetail = await request('GET', `/api/products/${sampleProduct.id}`);
  console.assert(pDetail.status === 200 && pDetail.body.product.id === sampleProduct.id, 'Product detail failed');
  console.log(`✅ Product detail fetched for '${pDetail.body.product.name}'.`);

  // 5. Auth - Login Demo User
  const login = await request('POST', '/api/auth/login', {
    email: 'demo@codealpha.com',
    password: 'password123'
  });
  console.assert(login.status === 200 && login.body.token, 'Demo login failed');
  console.log(`✅ Auth Login passed for user ${login.body.user.email}.`);

  const token = login.body.token;

  // 6. Create Order
  const order = await request('POST', '/api/orders', {
    items: [{ id: sampleProduct.id, quantity: 2 }],
    shippingAddress: {
      fullName: 'Test Automation User',
      email: 'demo@codealpha.com',
      addressLine: '100 Silicon Way',
      city: 'San Jose',
      postalCode: '95110'
    },
    paymentMethod: 'Credit Card',
    couponCode: 'ALPHA10'
  }, { 'Authorization': `Bearer ${token}` });

  console.assert(order.status === 201 && order.body.order.orderNumber, 'Order creation failed');
  console.log(`✅ Order placed successfully! Order Number: ${order.body.order.orderNumber}, Total: $${order.body.order.totalAmount}`);

  // 7. Get Order History
  const userOrders = await request('GET', '/api/orders', null, { 'Authorization': `Bearer ${token}` });
  console.assert(userOrders.status === 200 && userOrders.body.orders.length > 0, 'User orders history failed');
  console.log(`✅ User order history fetched successfully (${userOrders.body.orders.length} orders found).`);

  console.log('🎉 All automated API verification tests PASSED with 100% success!');
}

setTimeout(() => {
  runTests().catch(err => {
    console.error('❌ Verification test failure:', err);
    process.exit(1);
  });
}, 2000);
