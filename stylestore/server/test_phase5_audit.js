const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

const runAudit = async () => {
  console.log('===============================================================');
  console.log('🛡️  STYLESTORE PHASE 5: END-TO-END SECURITY & AUTOMATION AUDIT');
  console.log('===============================================================\n');

  let passed = 0;
  let failed = 0;

  const testAssert = (condition, desc) => {
    if (condition) {
      console.log(`  ✅ [PASS] ${desc}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${desc}`);
      failed++;
    }
  };

  try {
    // -------------------------------------------------------------
    // SECTION 1: AUTHENTICATION FOR ALL 4 ROLES
    // -------------------------------------------------------------
    console.log('📌 1. Authenticating All System Roles...');
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@stylestore.uz',
      password: 'Admin123!',
    });
    testAssert(adminLogin.data.success && adminLogin.data.user.role === 'super_admin', 'Super Admin authenticated');
    const adminToken = adminLogin.data.accessToken;

    const branchLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'branch@stylestore.uz',
      password: 'Branch123!',
    });
    testAssert(branchLogin.data.success && branchLogin.data.user.role === 'branch_admin', 'Branch Admin authenticated');
    const branchAdminToken = branchLogin.data.accessToken;
    const branchAdminBranchId = branchLogin.data.user.branchId;

    const warehouseLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'warehouse@stylestore.uz',
      password: 'Warehouse123!',
    });
    testAssert(warehouseLogin.data.success && warehouseLogin.data.user.role === 'warehouse_manager', 'Warehouse Manager authenticated');
    const warehouseToken = warehouseLogin.data.accessToken;

    const customerLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'customer@stylestore.uz',
      password: 'Customer123!',
    });
    testAssert(customerLogin.data.success && customerLogin.data.user.role === 'customer', 'Customer authenticated');
    const customerToken = customerLogin.data.accessToken;
    const customerId = customerLogin.data.user._id;

    // Fetch branches to get Branch A and Branch B
    const branchesRes = await axios.get(`${BASE_URL}/branches`);
    testAssert(branchesRes.data.data.length >= 2, 'At least 2 retail branches active in DB');
    const branches = branchesRes.data.data;
    const branchA = branches.find(b => b._id.toString() === branchAdminBranchId.toString());
    const branchB = branches.find(b => b._id.toString() !== branchAdminBranchId.toString());
    testAssert(branchA && branchB, `Branch A (${branchA?.name}) and Branch B (${branchB?.name}) identified`);

    // -------------------------------------------------------------
    // SECTION 2: ATOMIC STOCK RESERVATION, DELIVERY & RESTORATION
    // -------------------------------------------------------------
    console.log('\n📌 2. Auditing Atomic Stock Lifecycle (Reservation, Delivery & Restoration)...');
    const productsRes = await axios.get(`${BASE_URL}/products?limit=1`);
    const testProduct = productsRes.data.data[0];
    const testVariant = testProduct.variants[0];

    // Get current stock for Branch A
    const prodDetailRes = await axios.get(`${BASE_URL}/products/${testProduct.slug}`);
    let breakdownA = prodDetailRes.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === branchA._id.toString() &&
             b.color === testVariant.color && b.size === testVariant.size
    );

    // If stock is low, stock-in some units first to have a clean baseline
    if (!breakdownA || breakdownA.available < 10) {
      await axios.post(`${BASE_URL}/inventory/stock-in`, {
        branchId: branchA._id,
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 20,
        reason: 'restock',
      }, { headers: { Authorization: `Bearer ${adminToken}` } });

      const reCheck = await axios.get(`${BASE_URL}/products/${testProduct.slug}`);
      breakdownA = reCheck.data.data.stockBreakdown.find(
        (b) => (b.branch._id || b.branch).toString() === branchA._id.toString() &&
               b.color === testVariant.color && b.size === testVariant.size
      );
    }

    const baselineStock = breakdownA.stock;
    const baselineReserved = breakdownA.reservedStock;
    const baselineAvailable = breakdownA.available;
    console.log(`     Baseline at ${branchA.name}: stock=${baselineStock}, reserved=${baselineReserved}, available=${baselineAvailable}`);

    // Test A: Create Order for 3 units
    const orderCreateRes = await axios.post(`${BASE_URL}/orders`, {
      branchId: branchA._id,
      items: [{
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 3,
        price: 1, // Intentional client-side tampering
      }],
      customerName: 'Audit Test Client',
      phone: '+998901112233',
      deliveryMethod: 'pickup',
      paymentMethod: 'cash',
    }, { headers: { Authorization: `Bearer ${customerToken}` } });

    testAssert(orderCreateRes.data.success, 'Order #1 created successfully');
    const order1 = orderCreateRes.data.data;
    testAssert(order1.items[0].price > 1, 'Client price tampering prevented (real server price applied)');

    // Verify stock reserved
    const postOrder1 = await axios.get(`${BASE_URL}/products/${testProduct.slug}`);
    const breakdownAfterO1 = postOrder1.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === branchA._id.toString() &&
             b.color === testVariant.color && b.size === testVariant.size
    );
    testAssert(
      breakdownAfterO1.reservedStock === baselineReserved + 3 &&
      breakdownAfterO1.available === baselineAvailable - 3 &&
      breakdownAfterO1.stock === baselineStock,
      'Order placement: reservedStock +3, available -3, physical stock unchanged'
    );

    // Verify InventoryLog has "order_reserved"
    const reserveLog = await axios.get(`${BASE_URL}/inventory/logs?productId=${testProduct._id}&reason=order_reserved`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    testAssert(reserveLog.data.data.some(l => l.change === 3), 'InventoryLog contains order_reserved audit entry (+3)');

    // Test B: Cancel Order #1 -> Restores Reserved Stock
    const cancelRes = await axios.patch(`${BASE_URL}/orders/${order1._id}/cancel`, {
      reason: 'Audit Cancellation',
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    testAssert(cancelRes.data.data.orderStatus === 'cancelled', 'Order #1 cancelled');

    const postCancel = await axios.get(`${BASE_URL}/products/${testProduct.slug}`);
    const breakdownAfterCancel = postCancel.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === branchA._id.toString() &&
             b.color === testVariant.color && b.size === testVariant.size
    );
    testAssert(
      breakdownAfterCancel.reservedStock === baselineReserved &&
      breakdownAfterCancel.available === baselineAvailable,
      'Order cancellation: reservedStock restored to baseline, available restored'
    );

    // Test C: Place Order #2 for 2 units and transition to DELIVERED
    const order2CreateRes = await axios.post(`${BASE_URL}/orders`, {
      branchId: branchA._id,
      items: [{
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 2,
      }],
      customerName: 'Audit Test Client',
      phone: '+998901112233',
      deliveryMethod: 'pickup',
      paymentMethod: 'cash',
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    const order2 = order2CreateRes.data.data;

    // Super Admin or Branch Admin marks order2 as delivered
    const deliverRes = await axios.patch(`${BASE_URL}/orders/${order2._id}/status`, {
      status: 'delivered',
    }, { headers: { Authorization: `Bearer ${branchAdminToken}` } });
    testAssert(deliverRes.data.data.orderStatus === 'delivered', 'Order #2 transitioned to delivered');
    testAssert(deliverRes.data.data.paymentStatus === 'paid', 'COD order marked as paid automatically on delivery');

    const postDeliver = await axios.get(`${BASE_URL}/products/${testProduct.slug}`);
    const breakdownAfterDeliver = postDeliver.data.data.stockBreakdown.find(
      (b) => (b.branch._id || b.branch).toString() === branchA._id.toString() &&
             b.color === testVariant.color && b.size === testVariant.size
    );
    testAssert(
      breakdownAfterDeliver.stock === baselineStock - 2 &&
      breakdownAfterDeliver.reservedStock === baselineReserved,
      'Order delivery: physical stock deducted (-2), reservedStock cleared'
    );

    // -------------------------------------------------------------
    // SECTION 3: MULTI-BRANCH ISOLATION & RBAC AUDIT
    // -------------------------------------------------------------
    console.log('\n📌 3. Auditing Multi-Branch Isolation & Cross-Branch Authorization Boundaries...');

    // Create an order in Branch B (using super admin or customer)
    const orderBranchBRes = await axios.post(`${BASE_URL}/orders`, {
      branchId: branchB._id,
      items: [{
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 1,
      }],
      customerName: 'Branch B Customer',
      phone: '+998909998877',
      deliveryMethod: 'pickup',
      paymentMethod: 'cash',
    }, { headers: { Authorization: `Bearer ${customerToken}` } });
    const orderB = orderBranchBRes.data.data;

    // Test A: Branch Admin A attempting to access Branch B order
    let branchAdminGetBBlocked = false;
    try {
      await axios.get(`${BASE_URL}/orders/${orderB._id}`, {
        headers: { Authorization: `Bearer ${branchAdminToken}` },
      });
    } catch (err) {
      branchAdminGetBBlocked = err.response && err.response.status === 403;
    }
    testAssert(branchAdminGetBBlocked, 'Branch Admin A blocked (403) from GET /api/orders/:id of Branch B');

    // Test B: Branch Admin A attempting to update status of Branch B order
    let branchAdminUpdateBBlocked = false;
    try {
      await axios.patch(`${BASE_URL}/orders/${orderB._id}/status`, {
        status: 'processing',
      }, { headers: { Authorization: `Bearer ${branchAdminToken}` } });
    } catch (err) {
      branchAdminUpdateBBlocked = err.response && err.response.status === 403;
    }
    testAssert(branchAdminUpdateBBlocked, 'Branch Admin A blocked (403) from updating status of Branch B order');

    // Test C: Branch Admin A attempting to cancel Branch B order
    let branchAdminCancelBBlocked = false;
    try {
      await axios.patch(`${BASE_URL}/orders/${orderB._id}/cancel`, {
        reason: 'Illegal cancel attempt',
      }, { headers: { Authorization: `Bearer ${branchAdminToken}` } });
    } catch (err) {
      branchAdminCancelBBlocked = err.response && err.response.status === 403;
    }
    testAssert(branchAdminCancelBBlocked, 'Branch Admin A blocked (403) from cancelling Branch B order');

    // Test D: Branch Admin A listing orders - should only contain Branch A orders
    const branchAdminOrdersList = await axios.get(`${BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${branchAdminToken}` },
    });
    const containsBranchBOrder = branchAdminOrdersList.data.data.some(
      (o) => (o.branchId._id || o.branchId).toString() === branchB._id.toString()
    );
    testAssert(!containsBranchBOrder, 'Branch Admin A order list contains 0 orders from Branch B');

    // Test E: Branch Admin A attempting Stock-In to Branch B
    let branchAdminStockInBBlocked = false;
    try {
      await axios.post(`${BASE_URL}/inventory/stock-in`, {
        branchId: branchB._id,
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 5,
      }, { headers: { Authorization: `Bearer ${branchAdminToken}` } });
    } catch (err) {
      branchAdminStockInBBlocked = err.response && err.response.status === 403;
    }
    testAssert(branchAdminStockInBBlocked, 'Branch Admin A blocked (403) from POST /api/inventory/stock-in for Branch B');

    // Test F: Branch Admin A attempting Stock-Out from Branch B
    let branchAdminStockOutBBlocked = false;
    try {
      await axios.post(`${BASE_URL}/inventory/stock-out`, {
        branchId: branchB._id,
        productId: testProduct._id,
        color: testVariant.color,
        size: testVariant.size,
        quantity: 1,
      }, { headers: { Authorization: `Bearer ${branchAdminToken}` } });
    } catch (err) {
      branchAdminStockOutBBlocked = err.response && err.response.status === 403;
    }
    testAssert(branchAdminStockOutBBlocked, 'Branch Admin A blocked (403) from POST /api/inventory/stock-out for Branch B');

    // Test G: Super Admin has full unrestricted multi-branch visibility
    const superAdminOrdersList = await axios.get(`${BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    testAssert(superAdminOrdersList.data.success && superAdminOrdersList.data.total > 0, 'Super Admin can view orders across all branches');

    // -------------------------------------------------------------
    // SECTION 4: CUSTOMER PRIVILEGE ESCALATION PREVENTION
    // -------------------------------------------------------------
    console.log('\n📌 4. Auditing Customer RBAC & Privilege Escalation Prevention...');

    // Customer accessing all orders
    let customerOrdersBlocked = false;
    try {
      await axios.get(`${BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    } catch (err) {
      customerOrdersBlocked = err.response && err.response.status === 403;
    }
    testAssert(customerOrdersBlocked, 'Customer blocked (403) from accessing admin GET /api/orders');

    // Customer accessing inventory matrix
    let customerInvBlocked = false;
    try {
      await axios.get(`${BASE_URL}/inventory`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    } catch (err) {
      customerInvBlocked = err.response && err.response.status === 403;
    }
    testAssert(customerInvBlocked, 'Customer blocked (403) from accessing GET /api/inventory');

    // Customer accessing analytics reports
    let customerReportsBlocked = false;
    try {
      await axios.get(`${BASE_URL}/reports/summary`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    } catch (err) {
      customerReportsBlocked = err.response && err.response.status === 403;
    }
    testAssert(customerReportsBlocked, 'Customer blocked (403) from accessing GET /api/reports/*');

    // Customer accessing customer directory
    let customerDirectoryBlocked = false;
    try {
      await axios.get(`${BASE_URL}/customers`, {
        headers: { Authorization: `Bearer ${customerToken}` },
      });
    } catch (err) {
      customerDirectoryBlocked = err.response && err.response.status === 403;
    }
    testAssert(customerDirectoryBlocked, 'Customer blocked (403) from accessing GET /api/customers');

    // Warehouse manager access control
    let warehouseOrdersBlocked = false;
    try {
      await axios.post(`${BASE_URL}/discounts`, {
        title: 'Unauthorized Discount',
        type: 'percentage',
        value: 50,
      }, { headers: { Authorization: `Bearer ${warehouseToken}` } });
    } catch (err) {
      warehouseOrdersBlocked = err.response && err.response.status === 403;
    }
    testAssert(warehouseOrdersBlocked, 'Warehouse Manager blocked (403) from managing discounts or privileged settings');

    console.log(`\n===============================================================`);
    console.log(`🏁 PHASE 5 AUDIT RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log(`===============================================================\n`);

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (error) {
    console.error('Audit crashed unexpectedly:', error.response ? error.response.data : error.message);
    process.exit(1);
  }
};

runAudit();
