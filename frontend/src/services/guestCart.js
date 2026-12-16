const GUEST_CART_KEY = "guestCart";

export const getGuestCart = () => {
    try {
        const cart = localStorage.getItem(GUEST_CART_KEY);
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error("Unable to read guest cart:", error);
        return [];
    }
};

export const saveGuestCart = (items) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const addGuestCartItem = (book, format, quantity = 1) => {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Quantity must be a positive integer.");
    }

    const cart = getGuestCart();
    const bookId = String(book._id);

    const existingItem = cart.find(
        (item) => String(item.book._id) === bookId && item.format === format
    );

    const currentBookQuantity = cart
        .filter((item) => String(item.book._id) === bookId)
        .reduce((total, item) => total + item.quantity, 0);

    if (currentBookQuantity + quantity > book.availableCopies) {
        throw new Error("Requested quantity exceeds available stock.");
    }

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            _id: `${bookId}-${format}`,
            book: {
                _id: bookId,
                title: book.title,
                author: book.author,
                category: book.category,
                availableCopies: book.availableCopies,
                coverImageId: book.coverImageId
            },
            format,
            quantity
        });
    }

    saveGuestCart(cart);
    return cart;
};

export const updateGuestCartItem = (itemId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Quantity must be a positive integer.");
    }

    const cart = getGuestCart();
    const item = cart.find((cartItem) => cartItem._id === itemId);

    if (!item) {
        throw new Error("Cart item not found.");
    }

    const bookId = String(item.book._id);
    const otherItemsQuantity = cart
        .filter(
            (cartItem) =>
                String(cartItem.book._id) === bookId &&
                cartItem._id !== itemId
        )
        .reduce((total, cartItem) => total + cartItem.quantity, 0);

    if (otherItemsQuantity + quantity > item.book.availableCopies) {
        throw new Error("Requested quantity exceeds available stock.");
    }

    item.quantity = quantity;
    saveGuestCart(cart);
    return cart;
};

export const removeGuestCartItem = (itemId) => {
    const cart = getGuestCart().filter((item) => item._id !== itemId);
    saveGuestCart(cart);
    return cart;
};

export const clearGuestCart = () => {
    localStorage.removeItem(GUEST_CART_KEY);
};