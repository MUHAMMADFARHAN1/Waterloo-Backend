/**
 * @typedef {'busy'|'normal'|'quiet'} StoreStatus
 */

/**
 * @type {HTMLElement[]}
 */
const storeCards = Array.from(document.querySelectorAll('[data-store-id]'));

/**
 * @type {string[]}
 */
const storeIds = storeCards.map((card) => card.getAttribute('data-store-id')).filter(Boolean);

/**
 * Mapping of status codes to readable labels.
 * @type {{busy: string, normal: string, quiet: string}}
 */
const statusText = {
  busy: 'Busy',
  normal: 'Normal',
  quiet: 'Quiet',
};

/**
 * Update the status card for a store.
 * @param {string} storeId
 * @param {StoreStatus} status
 * @param {number} transactionCount
 */
function updateCard(storeId, status, transactionCount) {
  const statusElement = document.getElementById(`status-${storeId}`);
  const updatedElement = document.getElementById(`updated-${storeId}`);
  const badge = document.getElementById(`count-${storeId}`);

  if (!statusElement || !updatedElement || !badge) {
    return;
  }

  statusElement.textContent = statusText[status] || 'Unknown';
  statusElement.className = `status ${status}`;
  updatedElement.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
  badge.textContent = `Transactions: ${transactionCount}`;
  hideError(storeId);
}

/**
 * Display an error message for a specific store or global status.
 * @param {string} message
 * @param {string} [storeId]
 */
function showError(message, storeId) {
  const targetId = storeId ? `error-${storeId}` : 'status-error';
  const errorBanner = document.getElementById(targetId);
  if (errorBanner) {
    errorBanner.textContent = message;
    errorBanner.classList.remove('hidden');
  }
}

/**
 * Hide visible error banners for a specific store or all stores.
 * @param {string} [storeId]
 */
function hideError(storeId) {
  if (storeId) {
    const errorBanner = document.getElementById(`error-${storeId}`);
    if (errorBanner) {
      errorBanner.classList.add('hidden');
      errorBanner.textContent = '';
    }
    return;
  }

  const errorBanners = document.querySelectorAll('.error-banner');
  errorBanners.forEach((banner) => {
    banner.classList.add('hidden');
    banner.textContent = '';
  });
}

/**
 * Connect to the server WebSocket and subscribe to each store.
 * Logs socket lifecycle events and updates the UI when status events arrive.
 */
function connectWebSocket() {
  const socket = io({ transports: ['websocket'], reconnectionDelayMax: 10000 });

  socket.on('connect', () => {
    console.log('Connected to websocket server.');
    storeIds.forEach((storeId) => {
      console.log(`Subscribing to store status for ${storeId}`);
      socket.emit('subscribeToStoreStatus', { storeId });
    });
    hideError();
  });

  socket.on('disconnect', (reason) => {
    console.warn('Disconnected from websocket server:', reason);
    storeIds.forEach((storeId) => {
      showError('WebSocket connection lost. Reconnecting automatically...', storeId);
    });
  });

  socket.on('reconnect_attempt', (attempt) => {
    console.log(`WebSocket reconnect attempt ${attempt}...`);
  });

  socket.on('reconnect_error', (error) => {
    console.error('WebSocket reconnect error:', error);
  });

  socket.on('reconnect', (attempt) => {
    console.log(`Reconnected to websocket server after ${attempt} attempt(s).`);
  });

  socket.on('storeStatusUpdate', ({ storeId, status, transactionCount }) => {
    console.log('Received status update:', { storeId, status, transactionCount });
    updateCard(storeId, status, transactionCount);
  });

  socket.on('storeStatusError', ({ storeId, error }) => {
    console.error('Received API error:', { storeId, error });
    showError(error, storeId);
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connect error:', error);
    storeIds.forEach((storeId) => {
      showError('Unable to connect to the WebSocket server. Waiting to reconnect...', storeId);
    });
  });
}

if (typeof io !== 'undefined') {
  connectWebSocket();
} else {
  showError('WebSocket client library is unavailable.');
}
