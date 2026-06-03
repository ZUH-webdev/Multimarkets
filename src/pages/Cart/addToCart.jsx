

// const addToCart = (product) => {
//   const cart = JSON.parse(localStorage.getItem("cart")) || [];

//   cart.push({
//     cartId: Date.now(),  
//     id: product.id,  
//     name: product.title,
//     img: product.images?.[0] || product.image, 
//     price: product.price,
//     size: product.size, 
//     color: product.color,
//     qty: product.qty || 1
//   });

//   localStorage.setItem("cart", JSON.stringify(cart));
// };


import { addToCartAction } from "../../redux/action/CartAction";

export const handleAddToCart = (product, dispatch) => {
  const cartItem = {
    cartId: Date.now(),
    id: product.id,
    name: product.title,
    img: product.images?.[0] || product.image,
    price: product.price,
    size: product.size,
    color: product.color,
    qty: product.qty || 1
  };

 
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.push(cartItem);
  localStorage.setItem("cart", JSON.stringify(cart));


  dispatch(addToCartAction(cartItem)); 
};








