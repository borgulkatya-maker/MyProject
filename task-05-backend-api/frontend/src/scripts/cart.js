import {
  getProducts,
  getCart,
  updateCartItem,
  deleteCartItem
} from './api/index.js';


const renderCart = async () => {
  const cartItemsContainer =
    document.getElementById('cart-items');

  const cartTotal =
    document.getElementById('cart-total');

  const cartItemsCount =
    document.getElementById('cart-items-count');


  if (!cartItemsContainer) {
    return;
  }


  try {
    const [
      productsData,
      cartData
    ] = await Promise.all([
      getProducts(),
      getCart()
    ]);


    const products =
      productsData.products;

    const cart =
      cartData.cart;


    cartItemsContainer.replaceChildren();


    if (cart.length === 0) {
      const emptyMessage =
        document.createElement('p');

      emptyMessage.className =
        'cart__empty';

      emptyMessage.textContent =
        'Корзина пока пуста';


      cartItemsContainer.appendChild(
        emptyMessage
      );


      if (cartTotal) {
        cartTotal.textContent =
          '0 ₽';
      }


      if (cartItemsCount) {
        cartItemsCount.textContent =
          '0';
      }


      return;
    }


    let totalPrice = 0;
    let totalCount = 0;


    for (const cartItem of cart) {
      const product =
        products.find(
          (item) =>
            item.id === cartItem.productId
        );


      if (!product) {
        continue;
      }


      totalPrice +=
        product.price *
        cartItem.quantity;

      totalCount +=
        cartItem.quantity;


      const item =
        document.createElement('article');

      item.className =
        'cart-item';


      const image =
        document.createElement('img');

      image.className =
        'cart-item__image';

      image.src =
        product.image;

      image.alt =
        product.title;


      const info =
        document.createElement('div');

      info.className =
        'cart-item__info';


      const title =
        document.createElement('h2');

      title.className =
        'cart-item__title';

      title.textContent =
        product.title;


      const price =
        document.createElement('p');

      price.className =
        'cart-item__price';

      price.textContent =
        `${product.price} ₽`;


      const quantityControls =
        document.createElement('div');

      quantityControls.className =
        'cart-item__quantity';


      const minusButton =
        document.createElement('button');

      minusButton.type =
        'button';

      minusButton.textContent =
        '−';


      const quantity =
        document.createElement('span');

      quantity.textContent =
        cartItem.quantity;


      const plusButton =
        document.createElement('button');

      plusButton.type =
        'button';

      plusButton.textContent =
        '+';


      const removeButton =
        document.createElement('button');

      removeButton.type =
        'button';

      removeButton.className =
        'cart-item__remove';

      removeButton.textContent =
        'Удалить';


      minusButton.addEventListener(
        'click',
        async () => {
          try {
            if (
              cartItem.quantity <= 1
            ) {
              await deleteCartItem(
                cartItem.productId
              );
            } else {
              await updateCartItem(
                cartItem.productId,
                cartItem.quantity - 1
              );
            }

            await renderCart();

          } catch (error) {
            console.error(
              'Не удалось изменить количество:',
              error
            );

            alert(
              'Не удалось изменить количество товара'
            );
          }
        }
      );


      plusButton.addEventListener(
        'click',
        async () => {
          try {
            await updateCartItem(
              cartItem.productId,
              cartItem.quantity + 1
            );

            await renderCart();

          } catch (error) {
            console.error(
              'Не удалось изменить количество:',
              error
            );

            alert(
              'Не удалось изменить количество товара'
            );
          }
        }
      );


      removeButton.addEventListener(
        'click',
        async () => {
          try {
            await deleteCartItem(
              cartItem.productId
            );

            await renderCart();

          } catch (error) {
            console.error(
              'Не удалось удалить товар:',
              error
            );

            alert(
              'Не удалось удалить товар из корзины'
            );
          }
        }
      );


      quantityControls.append(
        minusButton,
        quantity,
        plusButton
      );


      info.append(
        title,
        price,
        quantityControls,
        removeButton
      );


      item.append(
        image,
        info
      );


      cartItemsContainer.appendChild(
        item
      );
    }


    if (cartTotal) {
      cartTotal.textContent =
        `${totalPrice} ₽`;
    }


    if (cartItemsCount) {
      cartItemsCount.textContent =
        totalCount;
    }

  } catch (error) {
    console.error(
      'Не удалось загрузить корзину:',
      error
    );

    cartItemsContainer.innerHTML =
      '<p class="cart__empty">Не удалось загрузить корзину</p>';
  }
};


document.addEventListener(
  'DOMContentLoaded',
  renderCart
);