import { Store } from './store.js';
import { getProducts } from './api/index.js';

document.addEventListener(
  'DOMContentLoaded',
  async () => {
    try {
      const data = await getProducts();

      const store = new Store(
        data.products
      );

      store.init();
    } catch (error) {
      console.error(
        'Не удалось загрузить каталог:',
        error
      );
    }
  }
);