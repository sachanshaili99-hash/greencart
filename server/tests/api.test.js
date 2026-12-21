import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import mongoose from 'mongoose';

// Ensure safe test env vars before importing app (never touches server/.env)
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
process.env.SELLER_EMAIL = 'seller-test@greencart.local';
process.env.SELLER_PASSWORD = 'TestSellerPassword!123';
process.env.CLIENT_URL = 'http://localhost:5173';
delete process.env.STRIPE_SECRET_KEY;
delete process.env.STRIPE_WEBHOOK_SECRET;
delete process.env.CLOUDINARY_CLOUD_NAME;
delete process.env.CLOUDINARY_API_KEY;
delete process.env.CLOUDINARY_API_SECRET;

const { default: app } = await import('../server.js');
const { default: User } = await import('../models/User.js');
const { default: Product } = await import('../models/Product.js');
const { default: Address } = await import('../models/Address.js');
const { default: Order } = await import('../models/Order.js');
const { default: Subscriber } = await import('../models/Subscriber.js');

let server;
let baseUrl;

const request = async (path, options = {}) => {
    const res = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    });
    const text = await res.text();
    let json = null;
    try {
        json = JSON.parse(text);
    } catch {
        json = null;
    }
    return { status: res.status, headers: res.headers, text, json };
};

test.before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
    await new Promise((resolve) => server.close(resolve));
});

test('GET / returns API is working with security headers', async () => {
    const res = await request('/');
    assert.equal(res.status, 200);
    assert.equal(res.text, 'API is working');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('GET /api/health reports database state accurately', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, mongoose.connection.readyState === 1 ? 200 : 503);
    assert.equal(res.json.status, 'ok');
});

test('Unknown route returns 404 JSON', async () => {
    const res = await request('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.json.success, false);
});

test('Protected routes reject unauthenticated requests with 401', async () => {
    const checks = [
        ['GET', '/api/user/is-auth'],
        ['GET', '/api/seller/is-auth'],
        ['POST', '/api/cart/update'],
        ['GET', '/api/address/get'],
        ['POST', '/api/address/add'],
        ['POST', '/api/order/cod'],
        ['POST', '/api/order/stripe'],
        ['GET', '/api/order/user'],
        ['GET', '/api/order/seller'],
        ['POST', '/api/product/stock'],
    ];

    for (const [method, route] of checks) {
        const res = await request(route, { method });
        assert.equal(res.status, 401, `${method} ${route} should return 401`);
        assert.equal(res.json.success, false);
    }
});

test('Seller auth flow issues HttpOnly cookie and grants seller access', async () => {
    const badRes = await request('/api/seller/login', {
        method: 'POST',
        body: JSON.stringify({
            email: process.env.SELLER_EMAIL,
            password: 'wrong-password',
        }),
    });
    assert.equal(badRes.status, 401);

    const loginRes = await request('/api/seller/login', {
        method: 'POST',
        body: JSON.stringify({
            email: process.env.SELLER_EMAIL,
            password: process.env.SELLER_PASSWORD,
        }),
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.json.success, true);

    const cookie = loginRes.headers.get('set-cookie');
    assert.ok(cookie && cookie.includes('sellerToken=') && cookie.toLowerCase().includes('httponly'));

    const sellerCookie = cookie.split(';')[0];
    const authRes = await request('/api/seller/is-auth', {
        headers: { Cookie: sellerCookie },
    });
    assert.equal(authRes.status, 200);
    assert.equal(authRes.json.success, true);

    // Cloudinary not configured -> graceful 503 instead of crash
    const addRes = await fetch(`${baseUrl}/api/product/add`, {
        method: 'POST',
        headers: { Cookie: sellerCookie },
    });
    assert.equal(addRes.status, 503);

    const logoutRes = await request('/api/seller/logout', { method: 'POST' });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.json.success, true);
});

test('User registration/login validation rejects invalid payloads', async () => {
    const badReg = await request('/api/user/register', {
        method: 'POST',
        body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
    });
    assert.equal(badReg.status, 400);

    const badEmail = await request('/api/user/register', {
        method: 'POST',
        body: JSON.stringify({ name: 'Alice', email: 'not-an-email', password: 'password123' }),
    });
    assert.equal(badEmail.status, 400);

    const badPass = await request('/api/user/register', {
        method: 'POST',
        body: JSON.stringify({ name: 'Alice', email: 'alice@example.com', password: '123' }),
    });
    assert.equal(badPass.status, 400);
});

test('Newsletter rejects invalid email', async () => {
    const res = await request('/api/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email: 'bad-email' }),
    });
    assert.equal(res.status, 400);
});

test('GET /api/product/:id rejects malformed ObjectId with 400', async () => {
    const res = await request('/api/product/not-a-valid-id');
    assert.equal(res.status, 400);
    assert.equal(res.json.success, false);
});

test('POST /api/order/webhook fails gracefully with 503 when Stripe webhook secret is absent', async () => {
    const res = await request('/api/order/webhook', {
        method: 'POST',
        body: JSON.stringify({ type: 'checkout.session.completed' }),
    });
    assert.equal(res.status, 503);
});

test('User registration, cart, address, COD order, and newsletter work end-to-end (when DB connected or mocked)', async () => {
    // Lightweight in-memory stubbing of Mongoose methods so this test verifies full controller
    // contracts, JWT cookies, server-side pricing + 2% tax calculation, and validation offline.
    const users = new Map();
    const products = new Map();
    const addresses = new Map();
    const orders = [];
    const subscribers = new Set();

    const prodId = new mongoose.Types.ObjectId();
    const prodDoc = {
        _id: prodId,
        name: 'Organic Apple',
        category: 'Fruits',
        price: 120,
        offerPrice: 100,
        image: ['apple_image.png'],
        description: ['Crisp and juicy'],
        inStock: true,
    };
    products.set(String(prodId), prodDoc);

    const orig = {
        userFindOne: User.findOne,
        userCreate: User.create,
        userFindById: User.findById,
        userFindByIdAndUpdate: User.findByIdAndUpdate,
        prodFind: Product.find,
        prodFindById: Product.findById,
        prodFindByIdAndUpdate: Product.findByIdAndUpdate,
        addrCreate: Address.create,
        addrFind: Address.find,
        addrFindOne: Address.findOne,
        orderCreate: Order.create,
        orderFind: Order.find,
        subFindOne: Subscriber.findOne,
        subCreate: Subscriber.create,
    };

    try {
        User.findOne = (q) => {
            const found = Array.from(users.values()).find((u) => u.email === q.email) || null;
            return {
                select: async () => found,
                then: (resolve) => Promise.resolve(found).then(resolve),
            };
        };
        User.create = async (data) => {
            const doc = { _id: new mongoose.Types.ObjectId(), cartItems: {}, ...data };
            users.set(String(doc._id), doc);
            return doc;
        };
        User.findById = async (id) => users.get(String(id)) || null;
        User.findByIdAndUpdate = async (id, update) => {
            const u = users.get(String(id));
            if (u) Object.assign(u, update);
            return u;
        };

        Product.find = (filter) => {
            let list = Array.from(products.values());
            if (filter?._id?.$in) {
                const allowed = new Set(filter._id.$in.map(String));
                list = list.filter((p) => allowed.has(String(p._id)));
            }
            return {
                select: async () => list,
                sort: async () => list,
                then: (resolve) => Promise.resolve(list).then(resolve),
            };
        };
        Product.findById = async (id) => products.get(String(id)) || null;
        Product.findByIdAndUpdate = async (id, update) => {
            const p = products.get(String(id));
            if (!p) return null;
            Object.assign(p, update);
            return p;
        };

        Address.create = async (data) => {
            const doc = { _id: new mongoose.Types.ObjectId(), ...data };
            addresses.set(String(doc._id), doc);
            return doc;
        };
        Address.find = (q) => ({
            sort: async () => Array.from(addresses.values()).filter((a) => String(a.userId) === String(q.userId)),
        });
        Address.findOne = async (q) =>
            Array.from(addresses.values()).find(
                (a) => String(a._id) === String(q._id) && String(a.userId) === String(q.userId)
            ) || null;

        Order.create = async (data) => {
            const doc = { _id: new mongoose.Types.ObjectId(), createdAt: new Date(), ...data };
            orders.push(doc);
            return doc;
        };
        Order.find = (q) => ({
            populate: () => ({
                sort: async () =>
                    orders
                        .filter((o) => (!q.userId || String(o.userId) === String(q.userId)))
                        .map((o) => ({
                            ...o,
                            address: addresses.get(String(o.address)),
                            items: o.items.map((it) => ({
                                ...it,
                                product: products.get(String(it.product)),
                            })),
                        })),
            }),
        });

        Subscriber.findOne = async (q) => (subscribers.has(q.email) ? { email: q.email } : null);
        Subscriber.create = async (q) => {
            subscribers.add(q.email);
            return q;
        };

        // 1. Register user
        const regRes = await request('/api/user/register', {
            method: 'POST',
            body: JSON.stringify({
                name: 'Test User',
                email: 'testuser@example.com',
                password: 'password123',
            }),
        });
        assert.equal(regRes.status, 201);
        assert.equal(regRes.json.success, true);
        assert.equal(regRes.json.user.password, undefined);
        const userCookie = regRes.headers.get('set-cookie').split(';')[0];

        // 2. Duplicate registration returns 409
        const dupRes = await request('/api/user/register', {
            method: 'POST',
            body: JSON.stringify({
                name: 'Test User',
                email: 'testuser@example.com',
                password: 'password123',
            }),
        });
        assert.equal(dupRes.status, 409);

        // 3. Login user
        const loginRes = await request('/api/user/login', {
            method: 'POST',
            body: JSON.stringify({ email: 'testuser@example.com', password: 'password123' }),
        });
        assert.equal(loginRes.status, 200);

        // 4. List products
        const listRes = await request('/api/product/list');
        assert.equal(listRes.status, 200);
        assert.equal(listRes.json.products.length, 1);

        // 5. Update cart (drops unknown IDs, keeps valid product ID)
        const cartRes = await request('/api/cart/update', {
            method: 'POST',
            headers: { Cookie: userCookie },
            body: JSON.stringify({
                cartItems: { [String(prodId)]: 2, 'bad-id': 5 },
            }),
        });
        assert.equal(cartRes.status, 200);
        assert.deepEqual(cartRes.json.cartItems, { [String(prodId)]: 2 });

        // 6. Add & list address
        const addrRes = await request('/api/address/add', {
            method: 'POST',
            headers: { Cookie: userCookie },
            body: JSON.stringify({
                address: {
                    firstName: 'Test',
                    lastName: 'User',
                    email: 'testuser@example.com',
                    street: '123 Green St',
                    city: 'Garden City',
                    state: 'CA',
                    zipcode: '90001',
                    country: 'US',
                    phone: '5551234567',
                },
            }),
        });
        assert.equal(addrRes.status, 201);
        const addrId = addrRes.json.address._id;

        const getAddrRes = await request('/api/address/get', {
            headers: { Cookie: userCookie },
        });
        assert.equal(getAddrRes.status, 200);
        assert.equal(getAddrRes.json.addresses.length, 1);

        // 7. Place COD order (server computes 2 * 100 + 2% tax = 204)
        const orderRes = await request('/api/order/cod', {
            method: 'POST',
            headers: { Cookie: userCookie },
            body: JSON.stringify({
                items: [{ product: String(prodId), quantity: 2 }],
                address: addrId,
            }),
        });
        assert.equal(orderRes.status, 201);
        assert.equal(orderRes.json.order.amount, 204);
        assert.equal(orderRes.json.order.paymentType, 'COD');

        // 8. Cart was cleared after order
        const isAuthRes = await request('/api/user/is-auth', {
            headers: { Cookie: userCookie },
        });
        assert.deepEqual(isAuthRes.json.user.cartItems, {});

        // 9. User orders list returns populated order
        const myOrdersRes = await request('/api/order/user', {
            headers: { Cookie: userCookie },
        });
        assert.equal(myOrdersRes.status, 200);
        assert.equal(myOrdersRes.json.orders.length, 1);
        assert.equal(myOrdersRes.json.orders[0].items[0].product.name, 'Organic Apple');

        // 10. Stripe returns clean 503 when key missing
        const stripeRes = await request('/api/order/stripe', {
            method: 'POST',
            headers: { Cookie: userCookie },
            body: JSON.stringify({
                items: [{ product: String(prodId), quantity: 1 }],
                address: addrId,
            }),
        });
        assert.equal(stripeRes.status, 503);

        // 11. Seller orders list works with seller cookie
        const sLogin = await request('/api/seller/login', {
            method: 'POST',
            body: JSON.stringify({
                email: process.env.SELLER_EMAIL,
                password: process.env.SELLER_PASSWORD,
            }),
        });
        const sCookie = sLogin.headers.get('set-cookie').split(';')[0];
        const sellerOrdersRes = await request('/api/order/seller', {
            headers: { Cookie: sCookie },
        });
        assert.equal(sellerOrdersRes.status, 200);
        assert.equal(sellerOrdersRes.json.orders.length, 1);

        // 12. Seller stock toggle works
        const stockRes = await request('/api/product/stock', {
            method: 'POST',
            headers: { Cookie: sCookie },
            body: JSON.stringify({ id: String(prodId), inStock: false }),
        });
        assert.equal(stockRes.status, 200);
        assert.equal(stockRes.json.product.inStock, false);

        // 13. Newsletter subscribe + duplicate check
        const sub1 = await request('/api/newsletter/subscribe', {
            method: 'POST',
            body: JSON.stringify({ email: 'fan@example.com' }),
        });
        assert.equal(sub1.status, 201);
        const sub2 = await request('/api/newsletter/subscribe', {
            method: 'POST',
            body: JSON.stringify({ email: 'fan@example.com' }),
        });
        assert.equal(sub2.status, 200);
    } finally {
        User.findOne = orig.userFindOne;
        User.create = orig.userCreate;
        User.findById = orig.userFindById;
        User.findByIdAndUpdate = orig.userFindByIdAndUpdate;
        Product.find = orig.prodFind;
        Product.findById = orig.prodFindById;
        Product.findByIdAndUpdate = orig.prodFindByIdAndUpdate;
        Address.create = orig.addrCreate;
        Address.find = orig.addrFind;
        Address.findOne = orig.addrFindOne;
        Order.create = orig.orderCreate;
        Order.find = orig.orderFind;
        Subscriber.findOne = orig.subFindOne;
        Subscriber.create = orig.subCreate;
    }
});

test('Forgot/reset password validates input, handles missing SMTP safely, and enforces single-use expiring hashed tokens', async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    // 1. Rejects invalid email
    const badEmail = await request('/api/user/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(badEmail.status, 400);

    // 2. Fails gracefully with 503 when SMTP/email API is not configured
    const noSmtp = await request('/api/user/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: 'nobody@example.com' }),
    });
    assert.equal(noSmtp.status, 503);
    assert.equal(noSmtp.json.success, false);

    // 2b. Accepts Resend HTTPS API config without SMTP vars (generic response for unknown email)
    process.env.RESEND_API_KEY = 're_test_placeholder';
    process.env.EMAIL_FROM = 'GreenCart <no-reply@example.com>';
    const origFindOneForResend = User.findOne;
    try {
        User.findOne = () => Promise.resolve(null);
        const resendRes = await request('/api/user/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email: 'unknown-resend@example.com' }),
        });
        assert.equal(resendRes.status, 200);
        assert.equal(resendRes.json.success, true);
    } finally {
        User.findOne = origFindOneForResend;
        delete process.env.RESEND_API_KEY;
        delete process.env.EMAIL_FROM;
    }

    // 3. Rejects short password / missing token
    const badReset = await request('/api/user/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: 'abc', password: '123' }),
    });
    assert.equal(badReset.status, 400);

    // 4. Generic response when SMTP is configured and email does not exist
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'user@example.com';
    process.env.SMTP_PASS = 'pass';

    const origFindOne = User.findOne;
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    const storedUser = {
        email: 'resetme@example.com',
        password: 'old-hashed-password',
        resetPasswordToken: hashedToken,
        resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000),
        saved: false,
        async save() {
            this.saved = true;
        },
    };

    try {
        User.findOne = (q) => {
            if (q.email) {
                return Promise.resolve(null);
            }
            const match =
                q.resetPasswordToken === storedUser.resetPasswordToken &&
                storedUser.resetPasswordExpires instanceof Date &&
                storedUser.resetPasswordExpires > q.resetPasswordExpires.$gt
                    ? storedUser
                    : null;
            return {
                select: async () => match,
            };
        };

        const unknownRes = await request('/api/user/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email: 'unknown@example.com' }),
        });
        assert.equal(unknownRes.status, 200);
        assert.equal(unknownRes.json.success, true);

        // 5. Rejects invalid token
        const invalidTokRes = await request('/api/user/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token: 'wrong-token', password: 'newpassword123' }),
        });
        assert.equal(invalidTokRes.status, 400);

        // 6. Rejects expired token
        storedUser.resetPasswordExpires = new Date(Date.now() - 1000);
        const expiredRes = await request('/api/user/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token: rawToken, password: 'newpassword123' }),
        });
        assert.equal(expiredRes.status, 400);

        // 7. Accepts valid token, updates password hash, and clears token (single-use)
        storedUser.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
        const okRes = await request('/api/user/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token: rawToken, password: 'newpassword123' }),
        });
        assert.equal(okRes.status, 200);
        assert.equal(okRes.json.success, true);
        assert.equal(storedUser.saved, true);
        assert.notEqual(storedUser.password, 'old-hashed-password');
        assert.notEqual(storedUser.password, 'newpassword123');
        assert.equal(storedUser.resetPasswordToken, undefined);
        assert.equal(storedUser.resetPasswordExpires, undefined);

        // 8. Reusing the same token fails
        const reuseRes = await request('/api/user/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token: rawToken, password: 'anotherpassword123' }),
        });
        assert.equal(reuseRes.status, 400);
    } finally {
        User.findOne = origFindOne;
        delete process.env.SMTP_HOST;
        delete process.env.SMTP_PORT;
        delete process.env.SMTP_USER;
        delete process.env.SMTP_PASS;
    }
});
