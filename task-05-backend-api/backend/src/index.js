import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const productsPath = path.join(
  __dirname,
  '../data/products.json'
);

const cartPath = path.join(
  __dirname,
  '../data/cart.json'
);

app.use(cors());
app.use(express.json());


const readJson = async (filePath) => {
  const data = await fs.readFile(
    filePath,
    'utf-8'
  );

  return JSON.parse(data);
};


const writeJson = async (
  filePath,
  data
) => {
  await fs.writeFile(
    filePath,
    JSON.stringify(data, null, 2)
  );
};


/* PRODUCTS */

app.get('/api/products', async (req, res) => {
  try {
    const products =
      await readJson(productsPath);

    res.status(200).json({
      products
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        'Не удалось получить товары'
    });
  }
});


/* CART */

app.get('/api/cart', async (req, res) => {
  try {
    const cart =
      await readJson(cartPath);

    res.status(200).json({
      cart
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        'Не удалось получить корзину'
    });
  }
});


app.post('/api/cart/items', async (req, res) => {
  try {
    const { productId } = req.body;

    if (
      productId === undefined ||
      productId === null
    ) {
      return res.status(400).json({
        message:
          'Не указан productId'
      });
    }

    const products =
      await readJson(productsPath);

    const product =
      products.find(
        (item) =>
          item.id === productId
      );

    if (!product) {
      return res.status(404).json({
        message:
          'Товар не найден'
      });
    }

    const cart =
      await readJson(cartPath);

    const existingItem =
      cart.find(
        (item) =>
          item.productId === productId
      );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        productId,
        quantity: 1
      });
    }

    await writeJson(
      cartPath,
      cart
    );

    const addedItem =
      cart.find(
        (item) =>
          item.productId === productId
      );

    res.status(201).json(
      addedItem
    );

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        'Не удалось добавить товар в корзину'
    });
  }
});


app.patch(
  '/api/cart/items/:productId',
  async (req, res) => {
    try {
      const productId =
        Number(req.params.productId);

      const { quantity } = req.body;

      if (
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          message:
            'Количество должно быть положительным целым числом'
        });
      }

      const cart =
        await readJson(cartPath);

      const item =
        cart.find(
          (cartItem) =>
            cartItem.productId === productId
        );

      if (!item) {
        return res.status(404).json({
          message:
            'Товар не найден в корзине'
        });
      }

      item.quantity = quantity;

      await writeJson(
        cartPath,
        cart
      );

      res.status(200).json(item);

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message:
          'Не удалось изменить количество товара'
      });
    }
  }
);


app.delete(
  '/api/cart/items/:productId',
  async (req, res) => {
    try {
      const productId =
        Number(req.params.productId);

      const cart =
        await readJson(cartPath);

      const updatedCart =
        cart.filter(
          (item) =>
            item.productId !== productId
        );

      if (
        updatedCart.length ===
        cart.length
      ) {
        return res.status(404).json({
          message:
            'Товар не найден в корзине'
        });
      }

      await writeJson(
        cartPath,
        updatedCart
      );

      res.status(204).end();

    } catch (error) {
      console.error(error);

      res.status(500).json({
        message:
          'Не удалось удалить товар из корзины'
      });
    }
  }
);


app.listen(PORT, () => {
  console.log(
    `API запущен: http://localhost:${PORT}`
  );
});