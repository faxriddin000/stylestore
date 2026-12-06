const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('🚀 Running STYLESTORE Phase 2 Comprehensive Test Suite...\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, desc) => {
    if (condition) {
      console.log(`  ✅ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${desc}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    const health = await axios.get(`${BASE_URL}/health`);
    assert(health.data.success === true, 'Health check endpoint returns success');

    // 2. Authentication & Roles
    console.log('\n--- Testing Authentication & RBAC ---');
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@stylestore.uz',
      password: 'Admin123!',
    });
    assert(adminLogin.data.success && adminLogin.data.user.role === 'super_admin', 'Admin login successful');
    const adminToken = adminLogin.data.accessToken;

    const branchLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'branch@stylestore.uz',
      password: 'Branch123!',
    });
    assert(branchLogin.data.success && branchLogin.data.user.role === 'branch_admin', 'Branch admin login successful');
    const branchToken = branchLogin.data.accessToken;
    const branchId = branchLogin.data.user.branchId;

    const customerLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'customer@stylestore.uz',
      password: 'Customer123!',
    });
    assert(customerLogin.data.success && customerLogin.data.user.role === 'customer', 'Customer login successful');
    const customerToken = customerLogin.data.accessToken;

    const meRes = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert(meRes.data.user.email === 'customer@stylestore.uz', 'GET /api/auth/me returns authenticated user');

    // 3. Categories API
    console.log('\n--- Testing Categories API ---');
    const categoriesRes = await axios.get(`${BASE_URL}/categories`);
    assert(categoriesRes.data.success && categoriesRes.data.count >= 6, 'GET /api/categories returns 6+ categories');
    const firstCat = categoriesRes.data.data[0];

    const singleCatRes = await axios.get(`${BASE_URL}/categories/${firstCat.slug}`);
    assert(singleCatRes.data.data.name === firstCat.name, 'GET /api/categories/:slug returns category details');

    // 4. Products API
    console.log('\n--- Testing Products API (Search, Filter, Sort, Stock Breakdown) ---');
    const productsRes = await axios.get(`${BASE_URL}/products?limit=5`);
    assert(productsRes.data.success && productsRes.data.data.length <= 5, 'GET /api/products returns paginated products');

    const searchRes = await axios.get(`${BASE_URL}/products?search=polo`);
    assert(searchRes.data.data.length > 0, 'GET /api/products?search=polo finds matching products');

    const sortRes = await axios.get(`${BASE_URL}/products?sort=price_asc`);
    const p1 = sortRes.data.data[0].price;
    const p2 = sortRes.data.data[sortRes.data.data.length - 1].price;
    assert(p1 <= p2, 'GET /api/products?sort=price_asc correctly sorts by price');

    const firstProduct = productsRes.data.data[0];
    const productDetailRes = await axios.get(`${BASE_URL}/products/${firstProduct.slug}`);
    assert(
      productDetailRes.data.data.stockBreakdown !== undefined &&
      Array.isArray(productDetailRes.data.data.stockBreakdown),
      'GET /api/products/:slug includes real-time stock breakdown per branch'
    );

    // 5. Atomic Orders & Stock Reservation Automation
    console.log('\n--- Testing Atomic Orders & Stock Automation ---');
    // Find an inventory item to test with
    const targetProduct = productDetailRes.data.data;
    const variant = targetProduct.variants[0];
    const targetBranchBreakdown = targetProduct.stockBreakdown.find((b) => b.available > 2);
    const testBranchId = targetBranchBreakdown.branch._id || targetBranchBreakdown.branch;

    const initialStock = targetBranchBreakdown.stock;
    const initialReserved = targetBranchBreakdown.reservedStock;
    const initialAvailable = targetBranchBreakdown.available;

    console.log(`  Initial stock state: total=${initialStock}, reserved=${initialReserved}, available=${initialAvailable}`);

    // Place Order for 2 units
    const orderRes = await axios.post(
      `${BASE_URL}/orders`,
      {
        branchId: testBranchId,
        items: [
          {
            productId: targetProduct._id,
            color: variant.color,
            size: variant.size,
            quantity: 2,
            price: 1, // Fake price sent by client - backend MUST ignore and use real price
          },
        ],
        customerName: 'Nilufar Rahimova',
        phone: '+998904444444',
        deliveryMethod: 'pickup',
        paymentMethod: 'cash',
      },
      { headers: { Authorization: `Bearer ${customerToken}` } }
    );

    assert(orderRes.data.success, 'POST /api/orders creates order successfully');
    const createdOrder = orderRes.data.data;
    assert(
      createdOrder.items[0].price !== 1 && createdOrder.items[0].price <= targetProduct.price,
      'Backend uses verified product/discount price instead of fake client price'
    );

    // Check inventory stock reservation
    const postOrderProduct = await axios.get(`${BASE_URL}/products/${targetProduct.slug}`);
    const postOrderBreakdown = postOrderProduct.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === testBranchId.toString() && b.color === variant.color && b.size === variant.size
    );

    assert(
      postOrderBreakdown.reservedStock === initialReserved + 2,
      `reservedStock atomically incremented (+2): before=${initialReserved}, now=${postOrderBreakdown.reservedStock}`
    );
    assert(
      postOrderBreakdown.available === initialAvailable - 2,
      `availableStock correctly decreased (-2): before=${initialAvailable}, now=${postOrderBreakdown.available}`
    );

    // Check InventoryLog for order_reserved
    const logsRes = await axios.get(
      `${BASE_URL}/inventory/logs?productId=${targetProduct._id}&reason=order_reserved`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(logsRes.data.data.length > 0, 'InventoryLog contains order_reserved audit entry');

    // Test Overselling Prevention (Atomic check)
    let oversellFailed = false;
    try {
      await axios.post(
        `${BASE_URL}/orders`,
        {
          branchId: testBranchId,
          items: [
            {
              productId: targetProduct._id,
              color: variant.color,
              size: variant.size,
              quantity: 99999, // Way more than available stock
            },
          ],
        },
        { headers: { Authorization: `Bearer ${customerToken}` } }
      );
    } catch (err) {
      oversellFailed = err.response && err.response.status === 400;
    }
    assert(oversellFailed, 'Oversell attempt atomically rejected with 400 Bad Request');

    // Test Order Status -> Delivered (Atomic stock decrement + payment status: paid)
    const deliverRes = await axios.patch(
      `${BASE_URL}/orders/${createdOrder._id}/status`,
      { status: 'delivered' },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(deliverRes.data.data.orderStatus === 'delivered', 'Order status updated to delivered');
    assert(deliverRes.data.data.paymentStatus === 'paid', 'COD order paymentStatus automatically set to paid on delivery');

    // Verify stock and reservedStock both decremented
    const postDeliverProduct = await axios.get(`${BASE_URL}/products/${targetProduct.slug}`);
    const postDeliverBreakdown = postDeliverProduct.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === testBranchId.toString() && b.color === variant.color && b.size === variant.size
    );
    assert(
      postDeliverBreakdown.stock === initialStock - 2,
      `Delivered: total stock decremented (-2): before=${initialStock}, after=${postDeliverBreakdown.stock}`
    );
    assert(
      postDeliverBreakdown.reservedStock === initialReserved,
      `Delivered: reservedStock cleared back to base (${postDeliverBreakdown.reservedStock})`
    );

    // Test Order Cancellation (Restoring reserved stock)
    // Create another order to cancel
    const cancelOrderRes = await axios.post(
      `${BASE_URL}/orders`,
      {
        branchId: testBranchId,
        items: [
          {
            productId: targetProduct._id,
            color: variant.color,
            size: variant.size,
            quantity: 1,
          },
        ],
        customerName: 'Nilufar Rahimova',
        phone: '+998904444444',
      },
      { headers: { Authorization: `Bearer ${customerToken}` } }
    );
    const orderToCancel = cancelOrderRes.data.data;

    // Cancel order
    const cancelResult = await axios.patch(
      `${BASE_URL}/orders/${orderToCancel._id}/cancel`,
      { reason: 'Customer changed mind' },
      { headers: { Authorization: `Bearer ${customerToken}` } }
    );
    assert(cancelResult.data.data.orderStatus === 'cancelled', 'Order status changed to cancelled');

    const postCancelProduct = await axios.get(`${BASE_URL}/products/${targetProduct.slug}`);
    const postCancelBreakdown = postCancelProduct.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === testBranchId.toString() && b.color === variant.color && b.size === variant.size
    );
    assert(
      postCancelBreakdown.reservedStock === initialReserved,
      'Cancelled order: reservedStock cleanly restored'
    );

    // 6. RBAC on Orders
    console.log('\n--- Testing RBAC on Orders ---');
    const myOrdersRes = await axios.get(`${BASE_URL}/orders/my`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert(myOrdersRes.data.data.length >= 2, 'Customer can view /api/orders/my');

    let customerForbiddenOnAllOrders = false;
    try {
      await axios.get(`${BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    } catch (err) {
      customerForbiddenOnAllOrders = err.response && err.response.status === 403;
    }
    assert(customerForbiddenOnAllOrders, 'Customer is forbidden (403) from accessing admin /api/orders');

    // 7. Inventory APIs
    console.log('\n--- Testing Inventory Management & Logs ---');
    const inventoryMatrix = await axios.get(`${BASE_URL}/inventory`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(inventoryMatrix.data.success && inventoryMatrix.data.count > 0, 'GET /api/inventory returns inventory matrix');

    const stockInRes = await axios.post(
      `${BASE_URL}/inventory/stock-in`,
      {
        branchId: testBranchId,
        productId: targetProduct._id,
        color: variant.color,
        size: variant.size,
        quantity: 10,
        reason: 'restock',
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(stockInRes.data.success, 'POST /api/inventory/stock-in succeeds');
    assert(stockInRes.data.log.reason === 'restock', 'Stock-in logged with reason restock');

    const stockOutRes = await axios.post(
      `${BASE_URL}/inventory/stock-out`,
      {
        branchId: testBranchId,
        productId: targetProduct._id,
        color: variant.color,
        size: variant.size,
        quantity: 3,
        reason: 'damaged',
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert(stockOutRes.data.success, 'POST /api/inventory/stock-out succeeds');
    assert(stockOutRes.data.log.change === -3, 'Stock-out logged with change -3');

    // 8. Branches, Customers, Discounts, Reports
    console.log('\n--- Testing Branches, Customers, Discounts & Reports ---');
    const branchesRes = await axios.get(`${BASE_URL}/branches`);
    assert(branchesRes.data.count === 3, 'GET /api/branches returns 3 branches');

    const customersRes = await axios.get(`${BASE_URL}/customers`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(customersRes.data.success && customersRes.data.count > 0, 'GET /api/customers returns customer list');

    const discountsRes = await axios.get(`${BASE_URL}/discounts`);
    assert(discountsRes.data.count >= 3, 'GET /api/discounts returns active discounts');

    const summaryReport = await axios.get(`${BASE_URL}/reports/summary`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(summaryReport.data.success && summaryReport.data.data.totalOrders > 0, 'GET /api/reports/summary aggregates real data');

    const dailyReport = await axios.get(`${BASE_URL}/reports/daily`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(dailyReport.data.success, 'GET /api/reports/daily works');

    const branchReport = await axios.get(`${BASE_URL}/reports/branches`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(branchReport.data.success, 'GET /api/reports/branches works');

    const productReport = await axios.get(`${BASE_URL}/reports/products`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert(productReport.data.success, 'GET /api/reports/products works');

    // 9. Reviews API
    console.log('\n--- Testing Reviews API ---');
    const reviewRes = await axios.post(
      `${BASE_URL}/reviews`,
      {
        productId: targetProduct._id,
        rating: 5,
        comment: 'Outstanding quality and very fast branch pickup!',
      },
      { headers: { Authorization: `Bearer ${customerToken}` } }
    );
    assert(reviewRes.data.success, 'POST /api/reviews adds review');

    const prodReviews = await axios.get(`${BASE_URL}/reviews/product/${targetProduct._id}`);
    assert(prodReviews.data.count > 0, 'GET /api/reviews/product/:id returns reviews');

    console.log(`\n========================================`);
    console.log(`🏁 TEST SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log(`========================================\n`);

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Test suite crashed with error:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
};

runTests();
