const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send rental confirmation email
const sendRentalConfirmation = async (user, order) => {

    const bookDetails = order.items.map(item =>
        `<li>
            <strong>${item.book.title}</strong><br>
            Format: ${item.format}</br>
            Quantity: ${item.quantity}
        </li>`
    ).join("");

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "Your Book Rental Confirmation",

        html:`
        <h2>Rental Confirmation</h2>

        <p>Hello ${user.name},</p>
        <p>Your book rental has been successfully confirmed.</p>

        <h3>Rental Summary</h3>

        <ul>${bookDetails}</ul>

        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Rental Date:</strong> ${order.orderDate.toDateString()}</p>
        <p><strong>Due Date:</strong> ${order.dueDate.toDateString()}</p>
        <p><strong>Rental Fee:</strong> LKR ${order.rentalFee}</p>
        <p><strong>Deposit:</strong> LKR ${order.deposit}</p>

        <h3>Total Fee: LKR ${order.totalFee}</h3>
        <p>Thank you for using our Library Rental System!</p>
        `
    };

    return transporter.sendMail(mailOptions);
};

module.exports = {
    sendRentalConfirmation
};