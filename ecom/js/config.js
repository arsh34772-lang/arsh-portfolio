/* Payment settings. Leave empty on the concept build.
   On the client's live site put their Razorpay key id here (starts with rzp_live_ or rzp_test_).
   The key SECRET must never live in this file or anywhere in the browser: it belongs on the server,
   in the order-creation endpoint, where the amount is also recalculated. */
window.RAZORPAY_KEY = "";
