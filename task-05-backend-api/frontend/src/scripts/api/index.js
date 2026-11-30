const API_URL = 'http://localhost:3000/api';

const request = async (path, { method = 'GET', body } = {}) => {
  const options = { method };

  if (body !== undefined) {
    options.headers = {
      'Content-Type': 'application/json'
    };

    options.body = JSON.stringify(body);
  }

  const response = await fetch(
    `${API_URL}${path}`,
    options
  );

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => null);

    throw new Error(
      error?.message ??
      `Ошибка запроса: ${response.status}`
    );
  }

  if (response.status === 204) {
    return;
  }

  return response.json();
};

export const getProducts = () => {
  return request('/products');
};

export const getCart = () => {
  return request('/cart');
};

export const addCartItem = (productId) => {
  return request('/cart/items', {
    method: 'POST',
    body: {
      productId
    }
  });
};

export const updateCartItem = (
  productId,
  quantity
) => {
  return request(
    `/cart/items/${productId}`,
    {
      method: 'PATCH',
      body: {
        quantity
      }
    }
  );
};

export const deleteCartItem = (productId) => {
  return request(
    `/cart/items/${productId}`,
    {
      method: 'DELETE'
    }
  );
};