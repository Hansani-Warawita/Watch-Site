import React, {createContext, useContext, useState, useEffect} from "react";

const CartContext = React.createContext();

export function CartProvider({children}) {

    const [cart, setCart] = useState(() => {
    try {
        const stored = localStorage.getItem("cart");
        const parsed = stored ? JSON.parse(stored) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
});

    //to persist the data to local storage whenever the cart changes
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    //to add items to the cart
    const addItem = (item) => {
        setCart((prev) => {
            const existing = prev.find((p) => p.id === item.id);
            if(existing) {
                return prev.map((p) => 
                p.id === item.id ? {...p, qty:p.qty + 1} : p);
            }
            return [...prev, {...item, qty: 1}];
        });
    };

    // to increase value of item in cart
    const increment = (id) => {
    setCart((prev) =>
        prev.map((p) => (p.id === id ? { ...p, qty: p.qty + 1 } : p))
    );
    };

    //to decrease the value if 0 then remove from cart
    const decrement = (id) => {
        setCart(
            (prev) =>
                prev.map((p) => (p.id === id ? { ...p, qty: p.qty - 1 } : p))
            .filter((p) => p.qty > 0) //remove the items if qty = 0
        );
    };

    //to remove the item immediately
    const removeItem = (id) => {
        setCart((prev) => prev.filter((p) => p.id !== id));
    }

    //to clear the cart
    const clearCart = () => setCart([]);

    //helper function
      const parsePrice = (price) => {
    if (typeof price === "number" && isFinite(price)) return price;
    if (!price) return 0;
    // convert to string and strip currency symbols, spaces, and letters,
    // keep digits, minus and dot. remove commas.
    let s = String(price).trim();
    // remove all characters except digits, dot, minus
    s = s.replace(/[^0-9.\-]/g, "");
    // if multiple dots, keep first dot only
    const parts = s.split(".");
    if (parts.length > 2) {
      const first = parts.shift();
      s = first + "." + parts.join("");
    }
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : 0;
  }; //check the number is right correct for the sum or not

  //totals
  const totalItems = cart.reduce((sum, p) => sum + (p.qty || 0), 0); 
  const totalPrice = cart.reduce(
    (sum, p) => sum + (p.qty || 0) * parsePrice(p.price),
    0
  )


    return(
        <CartContext.Provider value={{
            cart,
            addItem,
            increment,
            decrement,
            removeItem,
            clearCart,
            totalItems,
            totalPrice
        }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext);