const Branch = require('../models/Branch');

/**
 * Escape HTML characters for Telegram HTML parse mode
 */
const escapeHtml = (str) => {
  if (!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

/**
 * Format currency amount to UZS string
 */
const formatPrice = (amount) => {
  return Number(amount || 0).toLocaleString('uz-UZ') + " so'm";
};

/**
 * Send raw HTML message via Telegram Bot API
 * Non-blocking, wrapped in try/catch to never disrupt caller execution.
 */
const sendTelegramMessage = async (text, options = {}) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = options.chatId || process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (!token || !chatId) {
    console.warn('[TelegramService] Bot token or chat ID not configured. Skipping message.');
    return { success: false, message: 'Telegram credentials missing' };
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        ...options,
      }),
    });

    const data = await response.json();
    if (!data.ok) {
      console.error('[TelegramService] Telegram API error:', data.description);
      return { success: false, error: data.description };
    }

    return { success: true, data: data.result };
  } catch (error) {
    console.error('[TelegramService] Network error sending Telegram message:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send rich notification when a new order is placed
 */
const sendNewOrderNotification = async (order) => {
  try {
    if (!order) return;

    // Resolve branch name
    let branchName = 'Markaziy filial';
    if (order.branchId) {
      if (typeof order.branchId === 'object' && order.branchId.name) {
        branchName = order.branchId.name;
      } else {
        const branch = await Branch.findById(order.branchId).select('name');
        if (branch) branchName = branch.name;
      }
    }

    // Delivery details
    let deliveryText = '';
    if (order.deliveryMethod === 'delivery') {
      deliveryText = `Kuryer orqali — ${order.address || ''}${order.city ? ', ' + order.city : ''}`;
    } else {
      deliveryText = `Filialdan olib ketish (${branchName})`;
    }

    // Format item list
    const itemsList = (order.items || [])
      .map((item, index) => {
        const itemTotal = formatPrice(item.price * item.quantity);
        return `${index + 1}. <b>${escapeHtml(item.productName)}</b>\n   ▫️ Rangi: ${escapeHtml(item.color)} | O'lchami: ${escapeHtml(item.size)}\n   ▫️ Soni: <b>${item.quantity} dona</b> × ${formatPrice(item.price)} = <b>${itemTotal}</b>`;
      })
      .join('\n\n');

    const message = `🛍️ <b>YANGI BUYURTMA QABUL QILINDI!</b>
━━━━━━━━━━━━━━━━━━━━
📦 <b>Buyurtma raqami:</b> <code>#${escapeHtml(order.orderNumber || order._id)}</code>
👤 <b>Mijoz:</b> <b>${escapeHtml(order.customerName)}</b>
📞 <b>Telefon:</b> <code>${escapeHtml(order.phone)}</code>
🚚 <b>Yetkazib berish:</b> ${escapeHtml(deliveryText)}
💳 <b>To'lov turi:</b> ${escapeHtml(order.paymentMethod ? order.paymentMethod.toUpperCase() : 'CASH')} (${order.paymentStatus === 'paid' ? '✅ To\'langan' : '⏳ Kutilmoqda'})

👕 <b>Buyurtma tarkibi:</b>
${itemsList}

━━━━━━━━━━━━━━━━━━━━
💵 <b>Mahsulotlar:</b> ${formatPrice(order.subtotal)}
🚚 <b>Yetkazib berish:</b> ${formatPrice(order.deliveryPrice)}
${order.discount > 0 ? `🏷️ <b>Chegirma:</b> -${formatPrice(order.discount)}\n` : ''}💰 <b>JAMI SUMMA:</b> <b>${formatPrice(order.totalPrice)}</b>
${order.notes ? `\n📝 <b>Mijoz izohi:</b> <i>${escapeHtml(order.notes)}</i>` : ''}
⏰ <i>${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}</i>`;

    return await sendTelegramMessage(message);
  } catch (err) {
    console.error('[TelegramService] Error in sendNewOrderNotification:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Send status update alert when order status changes
 */
const sendOrderStatusNotification = async (order, previousStatus, newStatus) => {
  try {
    if (!order) return;

    const statusMap = {
      pending: '⏳ Kutilmoqda (Pending)',
      confirmed: '✅ Tasdiqlandi (Confirmed)',
      processing: '⚙️ Tayyorlanmoqda (Processing)',
      shipped: '🚚 Yo\'lga chiqdi (Shipped)',
      delivered: '🎉 Yetkazib berildi (Delivered)',
      cancelled: '❌ Bekor qilindi (Cancelled)',
      returned: '↩️ Qaytarildi (Returned)',
    };

    const prevLabel = statusMap[previousStatus] || previousStatus || 'Noma\'lum';
    const newLabel = statusMap[newStatus] || newStatus || 'Noma\'lum';

    const message = `🔄 <b>BUYURTMA HOLATI O'ZGARDI</b>
━━━━━━━━━━━━━━━━━━━━
📦 <b>Buyurtma:</b> <code>#${escapeHtml(order.orderNumber || order._id)}</code>
👤 <b>Mijoz:</b> <b>${escapeHtml(order.customerName)}</b>
📞 <b>Telefon:</b> <code>${escapeHtml(order.phone)}</code>
📊 <b>Eski holat:</b> ${escapeHtml(prevLabel)}
➡️ <b>Yangi holat:</b> <b>${escapeHtml(newLabel)}</b>
💰 <b>Jami summa:</b> ${formatPrice(order.totalPrice)}
⏰ <i>${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}</i>`;

    return await sendTelegramMessage(message);
  } catch (err) {
    console.error('[TelegramService] Error in sendOrderStatusNotification:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Send low stock alert when available stock falls to or below threshold
 */
const sendLowStockWarning = async ({ branchName, productName, color, size, availableStock, threshold = 3 }) => {
  try {
    const message = `⚠️ <b>KAM QOLGAN TOVAR OGOHLANTIRISHI!</b>
━━━━━━━━━━━━━━━━━━━━
🏢 <b>Filial:</b> <b>${escapeHtml(branchName || 'Noma\'lum filial')}</b>
👕 <b>Mahsulot:</b> <b>${escapeHtml(productName || 'Mahsulot')}</b>
🎨 <b>Rangi:</b> ${escapeHtml(color)} | 📏 <b>O'lchami:</b> ${escapeHtml(size)}
📦 <b>Mavjud qoldiq:</b> <b>${availableStock} dona</b> (Minimal chegara: ${threshold} dona)
━━━━━━━━━━━━━━━━━━━━
🔔 <i>Zudlik bilan ombordan ushbu filialga tovar jo'natish yoki zaxirani to'ldirish tavsiya etiladi.</i>
⏰ <i>${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}</i>`;

    return await sendTelegramMessage(message);
  } catch (err) {
    console.error('[TelegramService] Error in sendLowStockWarning:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Send test confirmation notification
 */
const sendTestNotification = async (adminName = 'Super Admin') => {
  const message = `🧪 <b>STYLESTORE TELEGRAM BOT TEKSHIRUVI</b>
━━━━━━━━━━━━━━━━━━━━
✅ Telegram bot xabarnoma tizimi muvaffaqiyatli ishlamoqda!
👤 <b>Sinovchi:</b> ${escapeHtml(adminName)}
🤖 <b>Bot:</b> @FaxriNovaBot
🆔 <b>Admin Chat ID:</b> <code>${escapeHtml(process.env.TELEGRAM_ADMIN_CHAT_ID)}</code>
⏰ <b>Vaqt:</b> <i>${new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' })}</i>

<i>Barcha yangi buyurtmalar, holat o'zgarishlari va kam qolgan tovarlar bo'yicha xabarlar real vaqt rejimida yuboriladi.</i>`;

  return await sendTelegramMessage(message);
};

module.exports = {
  sendTelegramMessage,
  sendNewOrderNotification,
  sendOrderStatusNotification,
  sendLowStockWarning,
  sendTestNotification,
  escapeHtml,
  formatPrice,
};
