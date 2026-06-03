import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "../../firebase";

const CartLoader = () => {
  const dispatch = useDispatch();
useEffect(() => {
  const finalUserId = auth.currentUser?.uid; 
  if (!finalUserId) return;

  const cartCollection = collection(db, "cart");

  const q = query(cartCollection, where("userId", "==", finalUserId));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const cartData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    
  
    dispatch({ type: "SET_CART_ITEMS", payload: cartData });
  });

  return () => unsubscribe();
}, [dispatch]);

  return null; 
};

export default CartLoader;

